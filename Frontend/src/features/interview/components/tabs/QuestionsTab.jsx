import { useState } from "react";
import { Link } from "react-router";
import { ChevronDown, BookOpen, AlertCircle, RefreshCw } from "lucide-react";
import { rebuildBehavioral } from "../../services/interview.api";
import { errorMessage } from "../../../../services/api";

const QA = ({ q, i }) => {
  const [open, setOpen] = useState(false);
  return (
    <li className={`qa${open ? " is-open" : ""}`}>
      <button className="qa__q" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="qa__n">{i + 1}</span>
        <span className="qa__text">{q.question}</span>
        {q.storyTitle && <span className="pill pill--accent"><BookOpen /> {q.storyTitle}</span>}
        <ChevronDown className="qa__chev" />
      </button>
      {open && (
        <div className="qa__a">
          {q.intention && (
            <p><strong>Why they ask:</strong> {q.intention}</p>
          )}
          <p className="qa__answer">{q.answer}</p>
        </div>
      )}
    </li>
  );
};

const QuestionsTab = ({ report, patch }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const onRebuild = async () => {
    setBusy(true);
    setError("");
    try {
      patch({ behavioralQuestions: await rebuildBehavioral(report._id) });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  const tech = report.technicalQuestions || [];
  const beh = report.behavioralQuestions || [];
  const fromStories = beh.filter((q) => q.storyTitle).length;

  return (
    <div className="grid-2 questions">
      <section className="stack">
        <h2>Technical</h2>
        <ul className="qa-list">{tech.map((q, i) => <QA key={i} q={q} i={i} />)}</ul>
      </section>
      <section className="stack">
        <div className="spread">
          <h2>Behavioral</h2>
          <button className="btn btn--sm" onClick={onRebuild} disabled={busy}>
            <RefreshCw /> {busy ? "Rewriting…" : "Rewrite from my stories"}
          </button>
        </div>
        <p className="small muted">
          {fromStories
            ? `${fromStories} of ${beh.length} answers use a story from your story bank.`
            : <>Answers get better when they're built on your real stories. Add some in the <Link to="/stories">story bank</Link>.</>}
        </p>
        {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
        <ul className="qa-list">{beh.map((q, i) => <QA key={i} q={q} i={i} />)}</ul>
      </section>
    </div>
  );
};
export default QuestionsTab;
