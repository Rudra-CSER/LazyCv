import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Radar, TrendingUp } from "lucide-react";
import { getInsights } from "../services/interview.api";
import { errorMessage } from "../../../services/api";
import { SkeletonList } from "../../../ui/Skeleton";

/** Feature 5: the skills that keep costing points across every report. */
const GapRadar = ({ reportCount }) => {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    getInsights()
      .then((d) => live && setData(d))
      .catch((e) => live && setError(errorMessage(e)));
    return () => { live = false; };
  }, [reportCount]);

  if (error) return <section className="card"><h2>Gap radar</h2><p className="muted small">{error}</p></section>;
  if (!data) return <section className="card"><h2>Gap radar</h2><SkeletonList rows={2} label="Looking across your reports" /></section>;

  if (data.reportCount < 2 || !data.skills.length) {
    return (
      <section className="card radar">
        <div className="radar__head"><Radar /><h2>Gap radar</h2></div>
        <p className="muted small">
          Once you have two or more reports, this shows which missing skill shows up most and how many points learning it would add.
        </p>
      </section>
    );
  }

  const max = Math.max(...data.skills.map((s) => s.totalGain), 1);
  const top = data.topPick;
  return (
    <section className="card radar">
      <div className="radar__head"><Radar /><h2>Gap radar</h2></div>
      <p className="muted small">Across {data.reportCount} reports{data.averageScore !== null ? `, your average match is ${data.averageScore}` : ""}.</p>

      {top && top.totalGain > 0 && (
        <div className="radar__pick">
          <TrendingUp />
          <p>
            Learn <strong>{top.skill}</strong> first. It's missing in {top.count} of {data.reportCount} jobs and would add{" "}
            <strong>{top.totalGain}</strong> points across them.
          </p>
        </div>
      )}

      <ul className="radar__list">
        {data.skills.slice(0, 8).map((s, i) => (
          <li key={s.key} className="enter" style={{ "--i": i }}>
            <div className="spread">
              <span className="radar__skill">{s.skill}</span>
              <span className="tiny">{s.count} {s.count === 1 ? "job" : "jobs"} · +{s.totalGain}</span>
            </div>
            <div className="bar"><span style={{ width: `${Math.max(4, (s.totalGain / max) * 100)}%` }} /></div>
            <div className="radar__reports tiny">
              {s.reports.slice(0, 3).map((r) => (
                <Link key={r.id} to={`/interview/${r.id}`} viewTransition>{r.title}</Link>
              ))}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
};
export default GapRadar;
