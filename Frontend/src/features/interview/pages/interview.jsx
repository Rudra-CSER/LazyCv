import { Suspense, lazy, useEffect, useState } from "react";
import { useParams, useSearchParams, Link } from "react-router";
import { ArrowLeft, Download, AlertCircle, Gauge, MessagesSquare, CalendarDays, FileText, ShieldCheck, Github, Eye } from "lucide-react";
import ScoreRing from "../../../components/ScoreRing";
import { useInterview } from "../hooks/useinterview";
import { errorMessage } from "../../../services/api";
import Tabs from "../../../ui/Tabs";
import { Skeleton, SkeletonLines } from "../../../ui/Skeleton";
import { useStuck } from "../../../ui/hooks";
import { useToast } from "../../../ui/feedback-context";

// Each tab's code loads the first time it is opened (or hovered).
const LOADERS = {
  match: () => import("../components/tabs/MatchTab"),
  questions: () => import("../components/tabs/QuestionsTab"),
  plan: () => import("../components/tabs/PlanTab"),
  resume: () => import("../components/tabs/ResumeTab"),
  defend: () => import("../components/tabs/DefendTab"),
  proof: () => import("../components/tabs/ProofTab"),
  skim: () => import("../components/tabs/SkimTab"),
};

const TABS = [
  { id: "match", label: "Match", icon: Gauge },
  { id: "questions", label: "Questions", icon: MessagesSquare },
  { id: "plan", label: "Prep plan", icon: CalendarDays },
  { id: "resume", label: "Tailored resume", icon: FileText },
  { id: "defend", label: "Defend your CV", icon: ShieldCheck },
  { id: "proof", label: "Proof projects", icon: Github },
  { id: "skim", label: "Recruiter skim", icon: Eye },
].map((t) => ({ ...t, Component: lazy(LOADERS[t.id]) }));

const TabFallback = () => (
  <div className="card stack" role="status" aria-label="Loading">
    <Skeleton w="40%" h={20} />
    <SkeletonLines lines={4} />
    <SkeletonLines lines={3} last="45%" />
  </div>
);

const ReportSkeleton = () => (
  <div role="status" aria-label="Opening the report">
    <div className="report-head">
      <Skeleton w={120} h={120} round />
      <div className="report-head__text stack" style={{ gap: 10 }}>
        <Skeleton w={110} h={14} />
        <Skeleton w="70%" h={32} />
        <Skeleton w="50%" h={14} />
      </div>
    </div>
    <Skeleton h={48} style={{ borderRadius: 14, margin: "8px 0 24px" }} />
    <TabFallback />
  </div>
);

const Interview = () => {
  const { interviewId } = useParams();
  const [params, setParams] = useSearchParams();
  const { report, setReport, getReportById, downloadPdf } = useInterview();
  const toast = useToast();
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);
  const [whatIf, setWhatIf] = useState(null);
  const [sentinel, stuck] = useStuck(60);

  const active = TABS.find((t) => t.id === params.get("tab")) || TABS[0];
  const open = (id, extra = {}) => {
    setParams(id === "match" ? {} : { tab: id, ...extra }, { replace: true });
  };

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
    try {
      await downloadPdf(interviewId, report.title);
      toast("Resume PDF downloaded");
    } catch (e) {
      toast(errorMessage(e, "Couldn't make the PDF. Please try again."), "bad");
    } finally {
      setDownloading(false);
    }
  };

  const ready = report && report._id === interviewId;
  const patch = (changes) => setReport((r) => ({ ...r, ...changes }));
  const title = ready ? report.title || "Untitled role" : "";

  return (
    <div className="page page--wide">
      <Link to="/app" className="back small" viewTransition><ArrowLeft /> All reports</Link>
      {!ready ? (
        error ? <div className="notice notice--bad"><AlertCircle />{error}</div> : <ReportSkeleton />
      ) : (
        <>
          <header className="report-head enter">
            <ScoreRing value={report.matchScore} ghost={whatIf} />
            <div className="report-head__text">
              <p className="eyebrow">Interview report</p>
              <h1>{title}</h1>
              <p className="muted small">
                {whatIf !== null && whatIf > report.matchScore
                  ? `${report.matchScore} now, ${whatIf} once you learn what you've ticked.`
                  : "Your match is worked out from the requirement list in the Match tab."}
              </p>
            </div>
            <button className={`btn btn--primary${downloading ? " is-loading" : ""}`} onClick={onDownload} disabled={downloading}>
              <Download /> {downloading ? "Making PDF…" : "Download resume PDF"}
            </button>
          </header>

          <div ref={sentinel} aria-hidden="true" style={{ height: 1 }} />
          <div className={`report-tabs${stuck ? " is-stuck" : ""}`}>
            <div className="report-tabs__mini" aria-hidden={!stuck}>
              <ScoreRing value={report.matchScore} size={34} label="" />
              <strong>{title}</strong>
            </div>
            <Tabs
              items={TABS}
              value={active.id}
              label="Report sections"
              onChange={(id) => open(id)}
              onHover={(id) => LOADERS[id]?.()}
            />
          </div>

          <section key={active.id} id="tab-panel" className="tab-panel" role="tabpanel" aria-labelledby={`tab-${active.id}`}>
            <Suspense fallback={<TabFallback />}>
              <active.Component report={report} patch={patch} onWhatIf={setWhatIf} openTab={open} params={params} />
            </Suspense>
          </section>
        </>
      )}
    </div>
  );
};
export default Interview;
