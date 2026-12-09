import { useMemo, useState } from "react";
import { CheckCircle2, CircleDashed, XCircle, Info, AlertCircle } from "lucide-react";
import { savePlanned, rebuildPlan } from "../../services/interview.api";
import { errorMessage } from "../../../../services/api";

const WEIGHT = { must: 3, nice: 1 };
const CREDIT = { met: 1, partial: 0.5, missing: 0 };

/** Same formula as Backend/src/utils/scoring.js, so the preview matches the server. */
function score(reqs, learned) {
  let total = 0;
  let earned = 0;
  for (const r of reqs) {
    const w = WEIGHT[r.importance] ?? 1;
    total += w;
    earned += w * (CREDIT[learned.has(r._id) ? "met" : r.status] ?? 0);
  }
  return total ? Math.round((earned / total) * 100) : 0;
}

const STATUS = {
  met: { label: "Met", Icon: CheckCircle2, tone: "ok" },
  partial: { label: "Partly", Icon: CircleDashed, tone: "warn" },
  missing: { label: "Missing", Icon: XCircle, tone: "bad" },
};

const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

const MatchTab = ({ report, patch, onWhatIf, openTab }) => {
  const reqs = useMemo(() => report.requirements || [], [report.requirements]);
  const [planned, setPlanned] = useState(() => new Set(report.plannedRequirementIds || []));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const current = report.matchScore;
  const whatIf = score(reqs, planned);

  const toggle = (id) => {
    const next = new Set(planned);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSaved(false);
    setPlanned(next);
    onWhatIf(next.size ? score(reqs, next) : null);
  };

  const onRebuild = async () => {
    setBusy(true);
    setError("");
    try {
      const ids = [...planned];
      await savePlanned(report._id, ids);
      const preparationPlan = await rebuildPlan(report._id);
      patch({ plannedRequirementIds: ids, preparationPlan });
      setSaved(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  if (!reqs.length) {
    return (
      <div className="notice"><Info />This report was made before the requirement checklist existed. Make a new report for this job to see the breakdown.</div>
    );
  }

  const groups = ["must", "nice"].map((imp) => ({ imp, items: reqs.filter((r) => (imp === "must" ? r.importance === "must" : r.importance !== "must")) }));
  const gaps = asArray(report.skillGaps);

  return (
    <div className="match">
      <div className="match__main stack">
        <div className="notice">
          <Info />
          <span>
            Must-haves count three times as much as nice-to-haves. A partial match counts half. Tick anything you plan to learn to see where
            your score would land.
          </span>
        </div>

        {groups.map(({ imp, items }) =>
          items.length ? (
            <section key={imp} className="card card--flat">
              <h3>{imp === "must" ? "Must-haves" : "Nice-to-haves"}</h3>
              <ul className="req-list">
                {items.map((r) => {
                  const s = STATUS[r.status] || STATUS.missing;
                  return (
                    <li key={r._id} className={`req req--${s.tone}`}>
                      <s.Icon className="req__icon" aria-label={s.label} />
                      <div className="req__body">
                        <p className="req__text">{r.text}</p>
                        {r.evidence ? (
                          <p className="req__evidence">From your resume: "{r.evidence}"</p>
                        ) : (
                          <p className="req__evidence req__evidence--none">Nothing in your resume shows this yet.</p>
                        )}
                      </div>
                      {r.status !== "met" && (
                        <label className="req__plan">
                          <input type="checkbox" checked={planned.has(r._id)} onChange={() => toggle(r._id)} />
                          <span>I'll learn this</span>
                        </label>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          ) : null
        )}
      </div>

      <aside className="match__side stack">
        <div className="card whatif">
          <h3>What if</h3>
          <div className="whatif__nums">
            <div><span className="tiny">Now</span><strong>{current}</strong></div>
            <span className="whatif__arrow" aria-hidden="true">→</span>
            <div><span className="tiny">After</span><strong className="whatif__after">{whatIf}</strong></div>
          </div>
          <p className="small muted">
            {planned.size ? `${planned.size} skill${planned.size > 1 ? "s" : ""} ticked, +${whatIf - current} points.` : "Tick skills on the left to plan."}
          </p>
          {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
          {saved ? (
            <button className="btn" onClick={() => openTab("plan")}>See the new plan</button>
          ) : (
            <button className="btn btn--primary" disabled={!planned.size || busy} onClick={onRebuild}>
              {busy ? "Rebuilding plan…" : "Rebuild my prep plan"}
            </button>
          )}
        </div>

        {gaps.length > 0 && (
          <div className="card card--flat">
            <h3>Skill gaps</h3>
            <ul className="gap-list">
              {gaps.map((g, i) => (
                <li key={`${g.skill}-${i}`}>
                  <span>{g.skill}</span>
                  <span className={`pill pill--${g.severity === "high" ? "bad" : g.severity === "medium" ? "warn" : ""}`}>{g.severity || "medium"}</span>
                </li>
              ))}
            </ul>
            <button className="btn btn--sm" onClick={() => openTab("proof")}>Plan a project to prove one</button>
          </div>
        )}
      </aside>
    </div>
  );
};
export default MatchTab;
