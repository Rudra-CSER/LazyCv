import { useState } from "react";
import { Eye, AlertCircle, Lightbulb, FileText } from "lucide-react";
import { getSkim } from "../../services/interview.api";
import { errorMessage } from "../../../../services/api";
import Empty from "../../../../components/Empty";

/** Feature 6: page one as a recruiter skims it in a few seconds. */
const SkimTab = ({ report, openTab }) => {
  const [skim, setSkim] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [focus, setFocus] = useState(null);

  if (!report.tailoredResume) {
    return (
      <Empty icon={FileText} title="Tailor your resume first" action={<button className="btn btn--primary" onClick={() => openTab("resume")}>Go to tailored resume</button>}>
        The skim view renders the same page one that goes into your PDF.
      </Empty>
    );
  }

  const run = async () => {
    setBusy(true);
    setError("");
    try {
      setSkim(await getSkim(report._id));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (!skim) {
    return (
      <Empty
        icon={Eye}
        title="See your resume the way a recruiter skims it"
        action={<button className="btn btn--primary" onClick={run} disabled={busy}>{busy ? "Rendering page one…" : "Run the skim"}</button>}
      >
        Most recruiters decide in a few seconds from the top third of page one. This shows which of the job's keywords and your numbers land there.
        {error && <span className="notice notice--bad" style={{ marginTop: 12 }}><AlertCircle />{error}</span>}
      </Empty>
    );
  }

  const pct = (v, total) => `${(v / total) * 100}%`;
  const found = skim.keywords.filter((k) => k.found);
  const missing = skim.keywords.filter((k) => !k.found);

  return (
    <div className="skim">
      <div className="skim__page" style={{ aspectRatio: `${skim.width} / ${skim.height}` }}>
        <img src={`data:image/jpeg;base64,${skim.image}`} alt="Page one of your tailored resume" />
        <div className="skim__fold" style={{ top: pct(skim.fold, skim.height) }}><span>Top third: what gets read</span></div>
        <div className="skim__shade" style={{ top: pct(skim.fold, skim.height) }} />
        {found.flatMap((k) =>
          k.boxes.map((b, i) => (
            <span
              key={`${k.keyword}-${i}`}
              className={`skim__hit skim__hit--${k.importance}${focus && focus !== k.keyword ? " is-dim" : ""}`}
              style={{ left: pct(b.x, skim.width), top: pct(b.y, skim.height), width: pct(b.w, skim.width), height: pct(b.h, skim.height) }}
            />
          ))
        )}
        {skim.achievements.map((a, i) => (
          <span key={`a-${i}`} className="skim__num" style={{ left: pct(a.box.x, skim.width), top: pct(a.box.y, skim.height), width: pct(a.box.w, skim.width), height: pct(a.box.h, skim.height) }} />
        ))}
      </div>

      <aside className="skim__side stack">
        <div className="card">
          <div className="spread"><h3>Skim score</h3><strong className="skim__score">{skim.score}</strong></div>
          <p className="small muted">How many must-have keywords, and at least one number, a recruiter sees in the top third.</p>
          <button className="btn btn--sm" onClick={run} disabled={busy}>{busy ? "Rendering…" : "Run again"}</button>
        </div>

        {skim.suggestions.length > 0 && (
          <div className="card card--flat">
            <h3 className="row"><Lightbulb size={18} /> What to change</h3>
            <ul className="tips">{skim.suggestions.map((s, i) => <li key={i}>{s}</li>)}</ul>
          </div>
        )}

        <div className="card card--flat">
          <h3>Keywords</h3>
          <ul className="kw-list">
            {found.map((k) => (
              <li key={k.keyword} onMouseEnter={() => setFocus(k.keyword)} onMouseLeave={() => setFocus(null)}>
                <span className={`kw-dot kw-dot--${k.importance}`} />
                <span>{k.keyword}</span>
                <span className={`pill pill--${k.inTopThird ? "ok" : "warn"}`}>{k.inTopThird ? "Top third" : "Lower down"}</span>
              </li>
            ))}
            {missing.map((k) => (
              <li key={k.keyword} className="is-missing">
                <span className={`kw-dot kw-dot--${k.importance}`} />
                <span>{k.keyword}</span>
                <span className="pill pill--bad">Not on page</span>
              </li>
            ))}
          </ul>
          <p className="tiny">Dark green: must-have. Light green: nice-to-have. Yellow: numbers.</p>
        </div>
      </aside>
    </div>
  );
};
export default SkimTab;
