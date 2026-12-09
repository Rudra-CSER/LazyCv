import { CalendarDays } from "lucide-react";
import Empty from "../../../../components/Empty";

const PlanTab = ({ report, openTab }) => {
  const plan = report.preparationPlan || [];
  const planned = new Set(report.plannedRequirementIds || []);
  const plannedSkills = (report.requirements || []).filter((r) => planned.has(r._id)).map((r) => r.skill);
  if (!plan.length) return <Empty icon={CalendarDays} title="No plan yet">Tick skills in the Match tab, then rebuild the plan.</Empty>;
  return (
    <div className="stack">
      <div className="spread">
        <p className="muted small">
          {plannedSkills.length ? `Built around: ${plannedSkills.join(", ")}.` : "Pick skills to learn in the Match tab to focus this plan."}
        </p>
        <button className="btn btn--sm" onClick={() => openTab("match")}>Change what I'll learn</button>
      </div>
      <ol className="plan">
        {plan.map((d, i) => (
          <li key={i} className="plan__day">
            <div className="plan__label"><span className="tiny">Day</span><strong>{d.day}</strong></div>
            <div className="plan__body">
              <h3>{d.focus}</h3>
              {Array.isArray(d.task) ? (
                <ul>{d.task.map((t, j) => <li key={j}>{t}</li>)}</ul>
              ) : (
                <p>{d.task}</p>
              )}
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
};
export default PlanTab;
