import { useEffect, useState } from "react";
import { Link } from "react-router";
import { FileText, Trash2 } from "lucide-react";
import AppShell from "../../../components/AppShell";
import Empty from "../../../components/Empty";
import Spinner from "../../../components/Spinner";
import NewReportForm from "../components/NewReportForm";
import GapRadar from "../components/GapRadar";
import { useInterview } from "../hooks/useinterview";
import { useAuth } from "../../auth/hooks/use.auth";
import { errorMessage } from "../../../services/api";

const tone = (s) => (s >= 70 ? "ok" : s >= 45 ? "warn" : "bad");
const fmt = (d) => new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });

const Home = () => {
  const { user } = useAuth();
  const { reports, getReports, removeReport } = useInterview();
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    getReports()
      .catch((e) => setError(errorMessage(e)))
      .finally(() => setLoaded(true));
  }, [getReports]);

  const onDelete = async (r) => {
    if (!window.confirm(`Delete the report for "${r.title}"? Its tailored resume and practice go too.`)) return;
    try {
      await removeReport(r._id);
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <AppShell>
      <div className="page-head">
        <h1>Hi{user?.username ? `, ${user.username}` : ""}.</h1>
        <p className="muted">Start a report for a new job, or pick up where you left off.</p>
      </div>

      <div className="dash">
        <NewReportForm />
        <div className="stack">
          <GapRadar reportCount={reports.length} />
          <section className="card">
            <h2>Your reports</h2>
            {error && <p className="notice notice--bad">{error}</p>}
            {!loaded ? (
              <Spinner label="Loading reports" />
            ) : reports.length === 0 ? (
              <Empty icon={FileText} title="No reports yet">Your first report will show up here.</Empty>
            ) : (
              <ul className="report-list">
                {reports.map((r) => (
                  <li key={r._id}>
                    <Link to={`/interview/${r._id}`} className="report-list__item">
                      <span className={`score-chip score-chip--${tone(r.matchScore)}`}>{r.matchScore ?? "–"}</span>
                      <span className="report-list__text">
                        <strong>{r.title || "Untitled role"}</strong>
                        <span className="tiny">{fmt(r.createdAt)}{r.tailoredAt ? " · resume tailored" : ""}</span>
                      </span>
                    </Link>
                    <button className="btn btn--ghost btn--sm" onClick={() => onDelete(r)} aria-label={`Delete ${r.title}`}>
                      <Trash2 />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>
    </AppShell>
  );
};
export default Home;
