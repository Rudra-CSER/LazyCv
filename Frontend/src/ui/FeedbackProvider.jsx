import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";
import { ToastContext, ConfirmContext } from "./feedback-context";

const ICONS = { ok: CheckCircle2, bad: AlertCircle, info: Info };
let nextId = 1;

/** Toasts in the corner and a confirm dialog, for the whole app. */
const FeedbackProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);
  const [ask, setAsk] = useState(null);
  const [closing, setClosing] = useState(false);
  const resolver = useRef(null);
  const confirmBtn = useRef(null);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.map((t) => (t.id === id ? { ...t, leaving: true } : t)));
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 200);
  }, []);

  const notify = useCallback(
    (text, tone = "ok") => {
      const id = nextId++;
      setToasts((list) => [...list.slice(-2), { id, text, tone }]);
      setTimeout(() => dismiss(id), tone === "bad" ? 6000 : 3500);
    },
    [dismiss]
  );

  const confirm = useCallback(
    (opts) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setClosing(false);
        setAsk({ confirmLabel: "Confirm", cancelLabel: "Cancel", ...opts });
      }),
    []
  );

  const close = useCallback((answer) => {
    resolver.current?.(answer);
    resolver.current = null;
    setClosing(true);
    setTimeout(() => setAsk(null), 160);
  }, []);

  useEffect(() => {
    if (!ask || closing) return;
    confirmBtn.current?.focus();
    const onKey = (e) => e.key === "Escape" && close(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [ask, closing, close]);

  const toastValue = useMemo(() => ({ notify }), [notify]);

  return (
    <ToastContext.Provider value={toastValue}>
      <ConfirmContext.Provider value={confirm}>
        {children}
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => {
            const Icon = ICONS[t.tone] || Info;
            return (
              <div key={t.id} className={`toast toast--${t.tone}${t.leaving ? " is-leaving" : ""}`} role={t.tone === "bad" ? "alert" : "status"}>
                <Icon aria-hidden="true" />
                <p>{t.text}</p>
                <button type="button" onClick={() => dismiss(t.id)} aria-label="Dismiss"><X size={16} /></button>
              </div>
            );
          })}
        </div>
        {ask && (
          <div className={`dialog${closing ? " is-closing" : ""}`} role="dialog" aria-modal="true" aria-labelledby="dialog-title">
            <div className="dialog__scrim" onClick={() => close(false)} />
            <div className="dialog__panel">
              <h2 id="dialog-title">{ask.title}</h2>
              {ask.body && <p>{ask.body}</p>}
              <div className="dialog__actions">
                <button type="button" className="btn btn--ghost" onClick={() => close(false)}>{ask.cancelLabel}</button>
                <button type="button" ref={confirmBtn} className={`btn ${ask.danger ? "btn--danger-solid" : "btn--primary"}`} onClick={() => close(true)}>
                  {ask.confirmLabel}
                </button>
              </div>
            </div>
          </div>
        )}
      </ConfirmContext.Provider>
    </ToastContext.Provider>
  );
};
export default FeedbackProvider;
