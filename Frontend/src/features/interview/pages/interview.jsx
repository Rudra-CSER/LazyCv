import { useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router";
import { ArrowLeft, Download, AlertCircle } from "lucide-react";
import AppShell from "../../../components/AppShell";
import Spinner from "../../../components/Spinner";
import ScoreRing from "../../../components/ScoreRing";
import { useInterview } from "../hooks/useinterview";
import { errorMessage } from "../../../services/api";
import MatchTab from "../components/tabs/MatchTab";
import QuestionsTab from "../components/tabs/QuestionsTab";
import PlanTab from "../components/tabs/PlanTab";
import ResumeTab from "../components/tabs/ResumeTab";
import DefendTab from "../components/tabs/DefendTab";
import ProofTab from "../components/tabs/ProofTab";
import SkimTab from "../components/tabs/SkimTab";

const TABS = [
  { id: "match", label: "Match", Component: MatchTab },
  { id: "questions", label: "Questions", Component: QuestionsTab },
  { id: "plan", label: "Prep plan", Component: PlanTab },
  { id: "resume", label: "Tailored resume", Component: ResumeTab },
  { id: "defend", label: "Defend your CV", Component: DefendTab },
  { id: "proof", label: "Proof projects", Component: ProofTab },
  { id: "skim", label: "Recruiter skim", Component: SkimTab },
];

const Interview = () => {
  const { interviewId } = useParams();
  const [params, setParams] = useSearchParams();
  const { report, setReport, getReportById, downloadPdf } = useInterview();
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [whatIf, setWhatIf] = useState(null);

  const active = TABS.find((t) => t.id === params.get("tab")) || TABS[0];
  const open = (id, extra = {}) => setParams(id === "match" ? {} : { tab: id, ...extra }, { replace: true });

  // Reset per-report state when moving to another report
  const [shownId, setShownId] = useState(interviewId);
  if (shownId !== interviewId) {
    setShownId(interviewId);
    setError("");
    setWhatIf(null);
  }

  useEffect(() => {
    if (report && report._id === interviewId) return;
    getReportById(interviewId).catch((e) => setError(errorMessage(e, "Couldn't open this report.")));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interviewId]);

  const onDownload = async () => {
    setDownloading(true);
    setError("");
    try {
      await downloadPdf(interviewId, report.title);
    } catch (e) {
      setError(errorMessage(e, "Couldn't make the PDF. Please try again."));
    } finally {
      setDownloading(false);
    }
  };

  const ready = report && report._id === interviewId;
  const patch = (changes) => setReport((r) => ({ ...r, ...changes }));

  return (
    <AppShell wide>
      <Link to="/app" className="back small"><ArrowLeft /> All reports</Link>
      {!ready ? (
        error ? <div className="notice notice--bad"><AlertCircle />{error}</div> : <Spinner screen label="Opening the report" />
      ) : (
        <>
          <header className="report-head">
            <ScoreRing value={report.matchScore} ghost={whatIf} />
            <div className="report-head__text">
              <p className="eyebrow">Interview report</p>
              <h1>{report.title || "Untitled role"}</h1>
              <p className="muted small">
                {whatIf !== null && whatIf > report.matchScore
                  ? `${report.matchScore} now, ${whatIf} once you learn what you've ticked.`
                  : "Your match is worked out from the requirement list in the Match tab."}
              </p>
            </div>
            <button className="btn btn--primary" onClick={onDownload} disabled={downloading}>
              <Download /> {downloading ? "Making PDF…" : "Download resume PDF"}
            </button>
          </header>
          {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}

          <nav className="tabs" role="tablist" aria-label="Report sections">
            {TABS.map((t) => (
              <button key={t.id} role="tab" aria-selected={t.id === active.id} className={`tabs__tab${t.id === active.id ? " is-active" : ""}`} onClick={() => open(t.id)}>
                {t.label}
              </button>
            ))}
          </nav>

          <section className="tab-panel" role="tabpanel">
            <active.Component report={report} patch={patch} onWhatIf={setWhatIf} openTab={open} params={params} />
          </section>
        </>
      )}
    </AppShell>
  );
};
export default Interview;
