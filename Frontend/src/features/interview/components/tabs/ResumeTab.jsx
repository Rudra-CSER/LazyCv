import { useMemo, useState } from "react";
import { Link2, CheckCircle2, AlertTriangle, UserCheck, Pencil, Trash2, RotateCcw, Check, X, ShieldCheck, Github, RefreshCw, FileText, AlertCircle } from "lucide-react";
import { buildTailoredResume, updateResumeLine } from "../../services/interview.api";
import { errorMessage } from "../../../../services/api";
import { resumeSections, allResumeLines, lineState } from "../../resumeLines";
import Empty from "../../../../components/Empty";
import { useConfirm, useToast } from "../../../../ui/feedback-context";

const STATE = {
  traced: { label: "Traced", tone: "ok", Icon: CheckCircle2 },
  confirmed: { label: "Confirmed by you", tone: "accent", Icon: UserCheck },
  review: { label: "Needs your check", tone: "warn", Icon: AlertTriangle },
  removed: { label: "Removed", tone: "", Icon: Trash2 },
};

const Line = ({ line, compact, onChange, onPractise }) => {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(line.text);
  const [busy, setBusy] = useState(false);
  const state = lineState(line);
  const s = STATE[state];

  const run = async (changes) => {
    setBusy(true);
    try {
      await onChange(line.id, changes);
      setEditing(false);
    } finally {
      setBusy(false);
    }
  };

  return (
    <li className={`line line--${state}${compact ? " line--compact" : ""}`}>
      <div className="line__main">
        {editing ? (
          <div className="stack">
            <textarea className="textarea" rows={compact ? 1 : 3} value={draft} maxLength={400} onChange={(e) => setDraft(e.target.value)} autoFocus />
            <p className="tiny">Saving an edit counts as you vouching for this line.</p>
          </div>
        ) : (
          <p className="line__text">{line.text}</p>
        )}
        <div className="line__meta">
          <span className={`pill pill--${s.tone}`}><s.Icon /> {s.label}</span>
          {line.origin === "edited" && <span className="pill">Edited</span>}
          {line.origin === "practice" && <span className="pill">From practice</span>}
          {line.origin === "proof" && <span className="pill pill--accent"><Github /> Proof project</span>}
          {typeof line.defensibility === "number" && (
            <span className={`pill pill--${line.defensibility >= 70 ? "ok" : line.defensibility >= 45 ? "warn" : "bad"}`}>
              <ShieldCheck /> Holds up {line.defensibility}/100
            </span>
          )}
        </div>
        {!compact && line.sourceLine && (
          <p className="line__source"><Link2 /> <span>{line.sourceLine}</span></p>
        )}
        {state === "review" && line.issue && <p className="line__issue">{line.issue}. It stays out of the PDF until you confirm or edit it.</p>}
      </div>
      <div className="line__actions">
        {editing ? (
          <>
            <button className="btn btn--sm btn--primary" disabled={busy || !draft.trim()} onClick={() => run({ text: draft })}><Check /> Save</button>
            <button className="btn btn--sm btn--ghost" onClick={() => { setEditing(false); setDraft(line.text); }}><X /></button>
          </>
        ) : state === "removed" ? (
          <button className="btn btn--sm btn--ghost" disabled={busy} onClick={() => run({ removed: false })}><RotateCcw /> Restore</button>
        ) : (
          <>
            {state === "review" && (
              <button className="btn btn--sm" disabled={busy} onClick={() => run({ confirmed: true })}><UserCheck /> It's true</button>
            )}
            <button className="btn btn--sm btn--ghost" onClick={() => setEditing(true)} aria-label="Edit line"><Pencil /></button>
            {!compact && <button className="btn btn--sm btn--ghost" onClick={() => onPractise(line.id)} aria-label="Practise defending this line"><ShieldCheck /></button>}
            <button className="btn btn--sm btn--ghost btn--danger" disabled={busy} onClick={() => run({ removed: true })} aria-label="Remove line"><Trash2 /></button>
          </>
        )}
      </div>
    </li>
  );
};

const ResumeTab = ({ report, patch, openTab }) => {
  const confirm = useConfirm();
  const toast = useToast();
  const tr = report.tailoredResume;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [onlyReview, setOnlyReview] = useState(false);

  const counts = useMemo(() => {
    const lines = allResumeLines(tr).map((x) => lineState(x.line));
    return {
      total: lines.length,
      traced: lines.filter((s) => s === "traced").length,
      confirmed: lines.filter((s) => s === "confirmed").length,
      review: lines.filter((s) => s === "review").length,
    };
  }, [tr]);

  const build = async () => {
    if (tr && !(await confirm({ title: "Rebuild the tailored resume?", body: "Your edits and confirmations will be replaced. Proof projects stay.", confirmLabel: "Rebuild" }))) return;
    setBusy(true);
    setError("");
    try {
      const data = await buildTailoredResume(report._id);
      patch({ tailoredResume: data.tailoredResume, tailoredAt: data.tailoredAt });
      toast(tr ? "Tailored resume rebuilt" : "Tailored resume ready");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const onChange = async (lineId, changes) => {
    setError("");
    try {
      const data = await updateResumeLine(report._id, lineId, changes);
      patch({ tailoredResume: data.tailoredResume });
    } catch (e) {
      setError(errorMessage(e));
      throw e;
    }
  };

  if (!tr) {
    return (
      <Empty
        icon={FileText}
        title="Tailor your resume to this job"
        action={<button className="btn btn--primary" onClick={build} disabled={busy}>{busy ? "Tailoring… this takes about a minute" : "Tailor my resume"}</button>}
      >
        Every line will point back to what you actually wrote, so you can see what's traced and what needs your check.
        {error && <span className="notice notice--bad" style={{ marginTop: 12 }}><AlertCircle />{error}</span>}
      </Empty>
    );
  }

  const sections = resumeSections(tr)
    .map((s) => ({ ...s, lines: onlyReview ? s.lines.filter((l) => lineState(l) === "review") : s.lines }))
    .filter((s) => s.lines.length);

  return (
    <div className="resume">
      <div className="resume__summary card card--flat">
        <div className="resume__counts">
          <div><strong>{counts.traced}</strong><span className="tiny">traced to your resume</span></div>
          <div><strong>{counts.confirmed}</strong><span className="tiny">confirmed by you</span></div>
          <div className={counts.review ? "is-warn" : ""}><strong>{counts.review}</strong><span className="tiny">need your check</span></div>
        </div>
        <div className="row">
          <label className="row small">
            <input type="checkbox" checked={onlyReview} onChange={(e) => setOnlyReview(e.target.checked)} /> Only show lines to check
          </label>
          <button className="btn btn--sm" onClick={build} disabled={busy}><RefreshCw /> {busy ? "Rebuilding…" : "Rebuild"}</button>
        </div>
      </div>
      <p className="small muted">
        Only traced and confirmed lines go into the PDF. Click the shield on a bullet to practise defending it.
      </p>
      {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}

      {sections.length === 0 ? (
        <div className="notice notice--ok"><CheckCircle2 />Every line is traced or confirmed. Your PDF is ready.</div>
      ) : (
        sections.map((s) => (
          <section key={s.key} className="resume__section">
            <h3>{s.title}{s.sub && <span className="muted"> · {s.sub}</span>}</h3>
            <ul className={s.compact ? "lines lines--compact" : "lines"}>
              {s.lines.map((l) => (
                <Line key={l.id} line={l} compact={s.compact} onChange={onChange} onPractise={(id) => openTab("defend", { line: id })} />
              ))}
            </ul>
          </section>
        ))
      )}
    </div>
  );
};
export default ResumeTab;
