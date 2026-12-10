import { useEffect, useMemo, useState } from "react";
import { Github, Hammer, CheckCircle2, XCircle, Clock, Trash2, AlertCircle, Plus } from "lucide-react";
import { listProof, createProof, verifyProof, addProofToResume, deleteProof } from "../../services/interview.api";
import { errorMessage } from "../../../../services/api";
import Spinner from "../../../../components/Spinner";
import { useConfirm } from "../../../../ui/feedback-context";

const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

const Project = ({ project, onChange, onDelete, patch, hasResume, openTab }) => {
  const confirm = useConfirm();
  const [repoUrl, setRepoUrl] = useState(project.repoUrl || "");
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const check = project.check || {};

  const run = async (kind, fn) => {
    setBusy(kind);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy("");
    }
  };

  return (
    <article className="card proj">
      <header className="spread">
        <div>
          <span className="pill pill--accent">{project.skill}</span>
          <h3>{project.title}</h3>
        </div>
        <div className="row">
          {project.estimatedHours && <span className="tiny row"><Clock size={14} /> about {project.estimatedHours} h</span>}
          <button className="btn btn--ghost btn--sm btn--danger" aria-label="Delete project" onClick={async () => { if (await confirm({ title: "Delete this project?", confirmLabel: "Delete project", danger: true })) run("delete", async () => { await deleteProof(project._id); onDelete(project._id); }); }}>
            <Trash2 />
          </button>
        </div>
      </header>
      <p>{project.summary}</p>

      <div className="grid-2 proj__lists">
        <div>
          <h4>Build</h4>
          <ol>{project.scope.map((s, i) => <li key={i}>{s}</li>)}</ol>
        </div>
        <div>
          <h4>Done when the repo shows</h4>
          <ul className="checks">
            {project.acceptance.map((a, i) => {
              const met = check.checkedAt && (check.met || []).includes(a);
              const unmet = check.checkedAt && (check.unmet || []).includes(a);
              return (
                <li key={i} className={met ? "is-met" : unmet ? "is-unmet" : ""}>
                  {met ? <CheckCircle2 /> : unmet ? <XCircle /> : <span className="dot" />} {a}
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="proj__line">
        <span className="tiny">The line you'll be able to add</span>
        <p>{project.resumeLine}</p>
      </div>

      <form className="proj__verify" onSubmit={(e) => { e.preventDefault(); run("verify", async () => onChange(await verifyProof(project._id, repoUrl.trim()))); }}>
        <label className="field">
          <span><Github className="inline-icon" /> Your public repo</span>
          <input className="input" placeholder="https://github.com/you/project" value={repoUrl} onChange={(e) => setRepoUrl(e.target.value)} />
        </label>
        <button className="btn" disabled={!repoUrl.trim() || Boolean(busy)}>{busy === "verify" ? "Checking the repo…" : "Check my repo"}</button>
      </form>

      {check.checkedAt && (
        <div className={`notice notice--${check.passed ? "ok" : "warn"}`}>
          {check.passed ? <CheckCircle2 /> : <AlertCircle />}
          <span>{check.passed ? "The repo passes. " : "Not there yet. "}{check.notes}</span>
        </div>
      )}

      {check.passed && (
        project.addedToResume ? (
          <span className="pill pill--ok"><CheckCircle2 /> On your tailored resume</span>
        ) : hasResume ? (
          <button className="btn btn--primary" disabled={Boolean(busy)} onClick={() => run("add", async () => {
            const data = await addProofToResume(project._id);
            onChange(data.project);
            patch({ tailoredResume: data.tailoredResume });
          })}>
            {busy === "add" ? "Adding…" : "Add it to my resume"}
          </button>
        ) : (
          <button className="btn" onClick={() => openTab("resume")}>Build your tailored resume to add this</button>
        )
      )}
      {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
    </article>
  );
};

const ProofTab = ({ report, patch, openTab }) => {
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState("");
  const [creating, setCreating] = useState("");
  const [custom, setCustom] = useState("");

  useEffect(() => {
    listProof(report._id).then(setProjects).catch((e) => setError(errorMessage(e)));
  }, [report._id]);

  const suggestions = useMemo(() => {
    const seen = new Set();
    const out = [];
    for (const r of report.requirements || []) {
      if (r.status === "met" || !r.skill) continue;
      const k = r.skill.toLowerCase();
      if (seen.has(k)) continue;
      seen.add(k);
      out.push({ skill: r.skill, must: r.importance === "must" });
    }
    for (const g of asArray(report.skillGaps)) {
      if (g?.skill && !seen.has(g.skill.toLowerCase())) {
        seen.add(g.skill.toLowerCase());
        out.push({ skill: g.skill, must: g.severity === "high" });
      }
    }
    return out.sort((a, b) => Number(b.must) - Number(a.must)).slice(0, 8);
  }, [report.requirements, report.skillGaps]);

  const create = async (skill) => {
    setCreating(skill);
    setError("");
    try {
      const p = await createProof(report._id, skill);
      setProjects((list) => [p, ...(list || [])]);
      setCustom("");
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setCreating("");
    }
  };

  if (!projects) return error ? <div className="notice notice--bad"><AlertCircle />{error}</div> : <Spinner label="Loading projects" />;

  const update = (p) => setProjects((list) => list.map((x) => (x._id === p._id ? p : x)));
  const remove = (id) => setProjects((list) => list.filter((x) => x._id !== id));

  return (
    <div className="stack proof">
      <section className="card card--flat">
        <div className="row"><Hammer /><h3>Prove a missing skill with a weekend project</h3></div>
        <p className="small muted">
          Pick a skill. You'll get a small project brief, build it on GitHub, then LazyCv checks the public repo before it goes on your resume.
        </p>
        <div className="chips">
          {suggestions.map((s) => (
            <button key={s.skill} className={`chip${s.must ? " chip--must" : ""}`} disabled={Boolean(creating)} onClick={() => create(s.skill)}>
              {creating === s.skill ? "Planning…" : s.skill}
            </button>
          ))}
        </div>
        <form className="row" onSubmit={(e) => { e.preventDefault(); if (custom.trim()) create(custom.trim()); }}>
          <input className="input" style={{ maxWidth: 280 }} placeholder="Or type a skill" value={custom} maxLength={80} onChange={(e) => setCustom(e.target.value)} />
          <button className="btn btn--sm" disabled={!custom.trim() || Boolean(creating)}><Plus /> Plan it</button>
        </form>
        {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
      </section>

      {projects.map((p) => (
        <Project key={p._id} project={p} onChange={update} onDelete={remove} patch={patch} hasResume={Boolean(report.tailoredResume)} openTab={openTab} />
      ))}
    </div>
  );
};
export default ProofTab;
