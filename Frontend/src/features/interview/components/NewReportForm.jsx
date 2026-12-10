import { useRef, useState } from "react";
import { useNavigate } from "react-router";
import { FileUp, X, AlertCircle, Sparkles } from "lucide-react";
import { useInterview } from "../hooks/useinterview";
import { errorMessage } from "../../../services/api";

const MAX_FILE = 3 * 1024 * 1024;
const MAX_TEXT = 15000;

const STEPS = ["Reading the job description", "Matching it against your resume", "Writing questions and answers", "Building your prep plan"];

const NewReportForm = () => {
  const navigate = useNavigate();
  const { generateReport, loading } = useInterview();
  const [jobDescription, setJob] = useState("");
  const [selfDescription, setSelf] = useState("");
  const [file, setFile] = useState(null);
  const [error, setError] = useState("");
  const [step, setStep] = useState(0);
  const [over, setOver] = useState(false);
  const inputRef = useRef(null);

  const pickFile = (f) => {
    setError("");
    if (!f) return;
    if (f.type !== "application/pdf") return setError("Your resume must be a PDF.");
    if (f.size > MAX_FILE) return setError("Your resume PDF must be 3 MB or smaller.");
    setFile(f);
  };

  const canSubmit = jobDescription.trim() && (file || selfDescription.trim()) && !loading;

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setStep(0);
    const timer = setInterval(() => setStep((s) => Math.min(s + 1, STEPS.length - 1)), 9000);
    try {
      const report = await generateReport({ jobDescription: jobDescription.trim(), selfDescription: selfDescription.trim(), resumeFile: file });
      navigate(`/interview/${report._id}`);
    } catch (err) {
      setError(errorMessage(err, "Couldn't make the report. Please try again."));
    } finally {
      clearInterval(timer);
    }
  };

  if (loading) {
    return (
      <div className="card generating" aria-live="polite">
        <div className="generating__orb" aria-hidden="true" />
        <h3>Building your report</h3>
        <div className="generating__bar" aria-hidden="true"><span style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
        <ol className="generating__steps">
          {STEPS.map((s, i) => (
            <li key={s} className={i < step ? "done" : i === step ? "current" : ""}>{s}</li>
          ))}
        </ol>
        <p className="tiny">This usually takes under a minute.</p>
      </div>
    );
  }

  return (
    <form className="card stack new-report" onSubmit={onSubmit}>
      <div>
        <h2>New report</h2>
        <p className="muted small">Paste a job and add your resume. You need the job description plus a resume or a self-description.</p>
      </div>

      <label className="field">
        <span>Job description</span>
        <textarea
          className="textarea"
          rows={7}
          maxLength={MAX_TEXT}
          placeholder="Paste the full job post, including requirements."
          value={jobDescription}
          onChange={(e) => setJob(e.target.value)}
        />
      </label>

      <div className="field">
        <span>Resume <span className="hint">PDF, up to 3 MB</span></span>
        {file ? (
          <div className="file-chip">
            <FileUp />
            <span>{file.name}</span>
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => { setFile(null); if (inputRef.current) inputRef.current.value = ""; }} aria-label="Remove file">
              <X />
            </button>
          </div>
        ) : (
          <label
            className={`dropzone${over ? " is-over" : ""}`}
            onDragOver={(e) => { e.preventDefault(); setOver(true); }}
            onDragLeave={() => setOver(false)}
            onDrop={(e) => { e.preventDefault(); setOver(false); pickFile(e.dataTransfer.files?.[0]); }}
          >
            <FileUp />
            <span><strong>Choose a PDF</strong> or drop it here</span>
            <input ref={inputRef} type="file" accept="application/pdf" hidden onChange={(e) => pickFile(e.target.files?.[0])} />
          </label>
        )}
      </div>

      <label className="field">
        <span>About you <span className="hint">optional if you add a resume</span></span>
        <textarea
          className="textarea"
          rows={3}
          maxLength={MAX_TEXT}
          placeholder="Anything your resume leaves out: projects, what you're learning, the kind of role you want."
          value={selfDescription}
          onChange={(e) => setSelf(e.target.value)}
        />
      </label>

      {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}

      <button className="btn btn--primary btn--lg" disabled={!canSubmit}>
        <Sparkles /> Make the report
      </button>
    </form>
  );
};
export default NewReportForm;
