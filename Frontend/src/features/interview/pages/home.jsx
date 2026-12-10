import { useEffect, useState } from "react";
import { Link } from "react-router";
import { Trash2, ChevronRight } from "lucide-react";
import Empty from "../../../components/Empty";
import NewReportForm from "../components/NewReportForm";
import GapRadar from "../components/GapRadar";
import { useInterview } from "../hooks/useinterview";
import { StackArt } from "../../../ui/art/Spots";
import { errorMessage } from "../../../services/api";
import { SkeletonList } from "../../../ui/Skeleton";
import { useConfirm, useToast } from "../../../ui/feedback-context";

const tone = (s) => (s >= 70 ? "ok" : s >= 45 ? "warn" : "bad");
const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const Home = () => {
  const { reports, getReports, removeReport } = useInterview();
  const confirm = useConfirm();
  const toast = useToast();
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getReports()
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoaded(true));
  }, [getReports]);

  const onDelete = async (r) => {
    const ok = await confirm({
      title: `Delete "${r.title || "Untitled role"}"?`,
      body: "Its tailored resume, practice and proof projects go too. This can't be undone.",
      confirmLabel: "Delete report",
      danger: true,
    });
    if (!ok) return;
    try {
      await removeReport(r._id);
      toast("Report deleted");
    } catch (e) {
      toast(errorMessage(e), "bad");
    }
  };

  return (
    <div className="page">
      <div className="page-head page-head--art enter">
        <div>
          <h1>Your reports</h1>
          <p className="muted">
            {loaded && reports.length > 0
              ? `${reports.length} ${reports.length === 1 ? "job" : "jobs"} checked so far. Start a new one, or pick up where you left off.`
              : "Paste a job post and your resume to get your first report."}
          </p>
        </div>
        <StackArt className="page-head__art" />
      </div>

      <div className="dash">
        <div className="stack">
          <section className="card reports enter" style={{ "--i": 1 }}>
            <div className="spread">
              <h2>Jobs you checked</h2>
              {loaded && reports.length > 0 && <span className="pill">{reports.length}</span>}
            </div>
            {error && <p className="notice notice--bad">{error}</p>}
            {!loaded ? (
              <SkeletonList rows={3} label="Loading reports" />
            ) : reports.length === 0 ? (
              <Empty art={<StackArt />} title="No reports yet">Paste a job post on the right and your first report will show up here.</Empty>
            ) : (
              <ul className="report-list">
                {reports.map((r, i) => (
                  <li key={r._id} className="enter" style={{ "--i": Math.min(i, 8) }}>
                    <Link to={`/interview/${r._id}`} className="report-list__item" viewTransition>
                      <span className={`score-chip score-chip--${tone(r.matchScore)}`}>{r.matchScore ?? "–"}</span>
                      <span className="report-list__text">
                        <strong>{r.title || "Untitled role"}</strong>
                        <span className="tiny">{fmt(r.createdAt)}{r.tailoredAt ? " · resume tailored" : ""}</span>
                      </span>
                      <ChevronRight className="report-list__go" aria-hidden="true" />
                    </Link>
                    <button className="btn btn--ghost btn--icon btn--sm report-list__del" onClick={() => onDelete(r)} aria-label={`Delete ${r.title || "report"}`}>
                      <Trash2 />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <div className="enter" style={{ "--i": 2 }}>
            <GapRadar reportCount={reports.length} />
          </div>
        </div>
        <div className="dash__new enter" style={{ "--i": 3 }}>
          <NewReportForm />
        </div>
      </div>
    </div>
  );
};
export default Home;
