import { useEffect, useMemo, useRef, useState } from "react";
import { ShieldCheck, Mic, MicOff, Send, AlertCircle, Check, FileText } from "lucide-react";
import { listPractice, startPractice, answerPractice, applyPractice } from "../../services/interview.api";
import { errorMessage } from "../../../../services/api";
import { allResumeLines, lineState } from "../../resumeLines";
import Empty from "../../../../components/Empty";
import Spinner from "../../../../components/Spinner";

const VERDICT = {
  strong: { label: "Holds up", tone: "ok" },
  needs_detail: { label: "Needs more detail", tone: "warn" },
  tone_down: { label: "Tone it down", tone: "bad" },
};

/** Browser speech-to-text where available (Chrome, Edge, Safari). */
function useDictation(onText) {
  const Rec = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
  const recRef = useRef(null);
  const [on, setOn] = useState(false);
  const cb = useRef(onText);
  useEffect(() => {
    cb.current = onText;
  }, [onText]);

  useEffect(() => () => recRef.current && recRef.current.stop(), []);

  const toggle = () => {
    if (!Rec) return;
    if (on) {
      recRef.current && recRef.current.stop();
      return;
    }
    const rec = new Rec();
    rec.lang = navigator.language || "en-US";
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      const text = Array.from(e.results).slice(e.resultIndex).map((r) => r[0].transcript).join(" ");
      cb.current(text);
    };
    rec.onend = () => setOn(false);
    rec.onerror = () => setOn(false);
    recRef.current = rec;
    rec.start();
    setOn(true);
  };
  return { supported: Boolean(Rec), on, toggle };
}

const Session = ({ session, onUpdate, patch }) => {
  const [answer, setAnswer] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const dictation = useDictation((t) => setAnswer((a) => (a ? `${a} ${t}` : t).trim()));
  const endRef = useRef(null);

  useEffect(() => { endRef.current && endRef.current.scrollIntoView({ block: "nearest" }); }, [session.turns.length]);

  const send = async (e) => {
    e.preventDefault();
    if (!answer.trim()) return;
    if (dictation.on) dictation.toggle();
    setBusy(true);
    setError("");
    try {
      onUpdate(await answerPractice(session._id, answer.trim()));
      setAnswer("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const apply = async () => {
    setBusy(true);
    setError("");
    try {
      const data = await applyPractice(session._id);
      onUpdate(data.session);
      patch({ tailoredResume: data.tailoredResume });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const done = session.status === "done";
  const v = VERDICT[session.verdict];

  return (
    <div className="chat card">
      <div className="chat__bullet">
        <span className="tiny">Defending</span>
        <p>{session.bulletText}</p>
      </div>
      <ol className="chat__turns">
        {session.turns.map((t, i) => (
          <li key={i}>
            <div className="bubble bubble--them">{t.question}</div>
            {t.answer && <div className="bubble bubble--me">{t.answer}</div>}
            {t.feedback && <p className="chat__feedback">{t.feedback}</p>}
          </li>
        ))}
        <li ref={endRef} />
      </ol>

      {done ? (
        <div className="verdict">
          <div className="spread">
            <h3>How it held up</h3>
            {v && <span className={`pill pill--${v.tone}`}>{v.label}</span>}
          </div>
          <div className="verdict__score"><strong>{session.score}</strong><span>/100</span></div>
          {session.summary && <p>{session.summary}</p>}
          {session.revisedBullet && (
            <div className="verdict__rewrite">
              <span className="tiny">A version you can back up</span>
              <p>{session.revisedBullet}</p>
              {session.applied ? (
                <span className="pill pill--ok"><Check /> On your resume</span>
              ) : (
                <button className="btn btn--primary btn--sm" disabled={busy} onClick={apply}>Use this on my resume</button>
              )}
            </div>
          )}
        </div>
      ) : (
        <form className="chat__input" onSubmit={send}>
          <textarea
            className="textarea"
            rows={3}
            maxLength={3000}
            placeholder={dictation.on ? "Listening… speak your answer" : "Answer as you would in the interview"}
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={busy}
          />
          <div className="spread">
            {dictation.supported ? (
              <button type="button" className={`btn btn--sm${dictation.on ? " btn--danger" : ""}`} onClick={dictation.toggle} disabled={busy}>
                {dictation.on ? <><MicOff /> Stop</> : <><Mic /> Speak</>}
              </button>
            ) : <span className="tiny">Typing works everywhere. Voice works in Chrome, Edge and Safari.</span>}
            <button className="btn btn--primary btn--sm" disabled={busy || !answer.trim()}>
              {busy ? "Thinking…" : <><Send /> Answer</>}
            </button>
          </div>
        </form>
      )}
      {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
    </div>
  );
};

const DefendTab = ({ report, patch, openTab, params }) => {
  const tr = report.tailoredResume;
  const lines = useMemo(
    () => allResumeLines(tr).filter((x) => !x.compact && lineState(x.line) !== "removed"),
    [tr]
  );
  const [sessions, setSessions] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [starting, setStarting] = useState(null);
  const [error, setError] = useState("");
  const wanted = params.get("line");

  const start = async (lineId) => {
    setStarting(lineId);
    setError("");
    try {
      const s = await startPractice(report._id, lineId);
      setSessions((list) => [s, ...(list || [])]);
      setActiveId(s._id);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setStarting(null);
    }
  };

  useEffect(() => {
    if (!tr) return;
    let live = true;
    listPractice(report._id)
      .then((list) => {
        if (!live) return;
        setSessions(list);
        // Coming from the resume tab with a line picked: reopen or start that one
        if (wanted) {
          openTab("defend");
          const open = list.find((s) => s.bulletId === wanted && s.status === "active");
          if (open) setActiveId(open._id);
          else if (lines.some((x) => x.line.id === wanted)) start(wanted);
        }
      })
      .catch((e) => live && setError(errorMessage(e)));
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report._id, Boolean(tr)]);

  if (!tr) {
    return (
      <Empty icon={FileText} title="Tailor your resume first" action={<button className="btn btn--primary" onClick={() => openTab("resume")}>Go to tailored resume</button>}>
        You practise on the lines of your tailored resume, so build that first.
      </Empty>
    );
  }
  if (!sessions) return <Spinner label="Loading practice" />;

  const active = sessions.find((s) => s._id === activeId);
  const byLine = new Map();
  for (const s of sessions) if (!byLine.has(s.bulletId)) byLine.set(s.bulletId, s);
  const update = (s) => setSessions((list) => list.map((x) => (x._id === s._id ? s : x)));

  return (
    <div className="defend">
      <aside className="defend__pick stack">
        <div>
          <h3>Pick a line to defend</h3>
          <p className="small muted">You'll get up to three questions on it, the way an interviewer would dig in.</p>
        </div>
        {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
        <ul className="pick-list">
          {lines.map(({ line, section }) => {
            const last = byLine.get(line.id);
            return (
              <li key={line.id}>
                <button
                  className={`pick${active && active.bulletId === line.id ? " is-active" : ""}`}
                  disabled={Boolean(starting)}
                  onClick={() => (last && last.status === "active" ? setActiveId(last._id) : start(line.id))}
                >
                  <span className="tiny">{section}</span>
                  <span className="pick__text">{line.text}</span>
                  {typeof line.defensibility === "number" ? (
                    <span className={`pill pill--${line.defensibility >= 70 ? "ok" : line.defensibility >= 45 ? "warn" : "bad"}`}><ShieldCheck /> {line.defensibility}</span>
                  ) : starting === line.id ? <span className="tiny">Starting…</span> : null}
                </button>
              </li>
            );
          })}
        </ul>
      </aside>
      <div className="defend__chat">
        {active ? (
          <Session key={active._id} session={active} onUpdate={update} patch={patch} />
        ) : (
          <Empty icon={ShieldCheck} title="Choose a line on the left">
            Start with the line you'd least like to be asked about.
          </Empty>
        )}
      </div>
    </div>
  );
};
export default DefendTab;
