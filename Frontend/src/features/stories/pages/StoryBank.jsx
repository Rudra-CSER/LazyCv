import { useEffect, useState } from "react";
import { BookOpen, Wand2, MessageCircle, PenLine, Trash2, Pencil, Check, X, AlertCircle, Send } from "lucide-react";
import { useConfirm, useToast } from "../../../ui/feedback-context";
import { SkeletonList } from "../../../ui/Skeleton";
import Empty from "../../../components/Empty";
import Spinner from "../../../components/Spinner";
import { listStories, createStory, updateStory, deleteStory, extractStories, guideStory } from "../services/story.api";
import { errorMessage } from "../../../services/api";

const BLANK = { title: "", situation: "", task: "", action: "", result: "", skills: [] };
const PARTS = [
  ["situation", "Situation", "Where were you and what was going on?"],
  ["task", "Task", "What did you need to get done?"],
  ["action", "Action", "What did you do, step by step?"],
  ["result", "Result", "What changed because of it? Numbers help."],
];

/** Edit form used for new, extracted and guided stories. */
const StoryForm = ({ initial, onSave, onCancel, saveLabel = "Save story" }) => {
  const [s, setS] = useState({ ...BLANK, ...initial, skills: initial?.skills || [] });
  const [skillText, setSkillText] = useState((initial?.skills || []).join(", "));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setS((x) => ({ ...x, [k]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await onSave({ ...s, skills: skillText.split(",").map((x) => x.trim()).filter(Boolean) });
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  };

  return (
    <form className="card stack story-form" onSubmit={submit}>
      <label className="field"><span>Title</span>
        <input className="input" required maxLength={140} value={s.title} onChange={set("title")} placeholder="e.g. Fixing the hackathon demo the night before" />
      </label>
      {PARTS.map(([k, label, hint]) => (
        <label key={k} className="field"><span>{label} <span className="hint">{hint}</span></span>
          <textarea className="textarea" rows={2} value={s[k]} onChange={set(k)} />
        </label>
      ))}
      <label className="field"><span>Skills it shows <span className="hint">comma separated</span></span>
        <input className="input" value={skillText} onChange={(e) => setSkillText(e.target.value)} placeholder="teamwork, debugging, React" />
      </label>
      {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
      <div className="row">
        <button className="btn btn--primary" disabled={busy || !s.title.trim()}>{busy ? "Saving…" : saveLabel}</button>
        {onCancel && <button type="button" className="btn btn--ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
};

const StoryCard = ({ story, onEdit, onDelete, index = 0 }) => (
  <article className="card card--hover story enter" style={{ "--i": Math.min(index, 8) }}>
    <header className="spread">
      <h3>{story.title}</h3>
      <div className="row">
        <span className="pill">{story.source === "resume" ? "From resume" : story.source === "chat" ? "Guided" : "Written"}</span>
        <button className="btn btn--ghost btn--sm" onClick={onEdit} aria-label="Edit story"><Pencil /></button>
        <button className="btn btn--ghost btn--sm btn--danger" onClick={onDelete} aria-label="Delete story"><Trash2 /></button>
      </div>
    </header>
    <dl className="star">
      {PARTS.map(([k, label]) => story[k] ? (<div key={k}><dt>{label[0]}</dt><dd>{story[k]}</dd></div>) : null)}
    </dl>
    {story.skills?.length > 0 && <div className="row">{story.skills.map((s) => <span key={s} className="pill pill--accent">{s}</span>)}</div>}
  </article>
);

/** Short guided chat: a few questions, then a STAR draft to review. */
const Guided = ({ onDone, onCancel }) => {
  const [turns, setTurns] = useState([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [draft, setDraft] = useState(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");

  const step = async (nextTurns) => {
    setBusy(true);
    setError("");
    try {
      const out = await guideStory(nextTurns);
      if (out.done) setDraft({ ...out.story, source: "chat" });
      else setQuestion(out.question);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    let live = true;
    guideStory([])
      .then((out) => live && setQuestion(out.question))
      .catch((e) => live && setError(errorMessage(e)))
      .finally(() => live && setBusy(false));
    return () => { live = false; };
  }, []);

  if (draft) return <StoryForm initial={draft} onSave={onDone} onCancel={onCancel} saveLabel="Save to my bank" />;

  return (
    <div className="card chat guided">
      <ol className="chat__turns">
        {turns.map((t, i) => (
          <li key={i}>
            <div className="bubble bubble--them">{t.question}</div>
            <div className="bubble bubble--me">{t.answer}</div>
          </li>
        ))}
        {question && !busy && <li><div className="bubble bubble--them">{question}</div></li>}
        {busy && <li><Spinner label="Thinking" /></li>}
      </ol>
      {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}
      <form className="chat__input" onSubmit={(e) => {
        e.preventDefault();
        if (!answer.trim()) return;
        const next = [...turns, { question, answer: answer.trim() }];
        setTurns(next);
        setAnswer("");
        setQuestion("");
        step(next);
      }}>
        <textarea className="textarea" rows={3} value={answer} onChange={(e) => setAnswer(e.target.value)} disabled={busy || !question} placeholder="Answer in your own words" />
        <div className="spread">
          <button type="button" className="btn btn--ghost btn--sm" onClick={onCancel}>Cancel</button>
          <button className="btn btn--primary btn--sm" disabled={busy || !answer.trim()}><Send /> Answer</button>
        </div>
      </form>
    </div>
  );
};

const StoryBank = () => {
  const confirm = useConfirm();
  const toast = useToast();
  const [stories, setStories] = useState(null);
  const [mode, setMode] = useState(null); // "write" | "guide" | "extract"
  const [editing, setEditing] = useState(null);
  const [candidates, setCandidates] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    listStories().then(setStories).catch((e) => setError(errorMessage(e)));
  }, []);

  const add = async (story) => {
    const saved = await createStory(story);
    setStories((list) => [saved, ...(list || [])]);
    return saved;
  };

  const runExtract = async () => {
    setMode("extract");
    setBusy(true);
    setError("");
    setCandidates(null);
    try {
      setCandidates(await extractStories());
    } catch (e) {
      setError(errorMessage(e));
      setMode(null);
    } finally {
      setBusy(false);
    }
  };

  const keep = async (c, i) => {
    try {
      await add({ ...c, source: "resume" });
      setCandidates((list) => list.filter((_, j) => j !== i));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  const remove = async (story) => {
    const ok = await confirm({ title: `Delete "${story.title}"?`, body: "This can't be undone.", confirmLabel: "Delete story", danger: true });
    if (!ok) return;
    try {
      await deleteStory(story._id);
      setStories((list) => list.filter((s) => s._id !== story._id));
      toast("Story deleted");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <div className="page">
      <div className="page-head enter">
        <h1>Story bank</h1>
        <p className="muted">Your real STAR stories, saved once. Behavioral answers in every report are written from these.</p>
      </div>

      <div className="story-actions">
        <button className={`action-card${mode === "extract" ? " is-active" : ""}`} onClick={runExtract} disabled={busy}>
          <Wand2 /><strong>Find stories in my resume</strong><span>Suggestions from your latest report. You choose what to keep.</span>
        </button>
        <button className={`action-card${mode === "guide" ? " is-active" : ""}`} onClick={() => { setMode("guide"); setError(""); }}>
          <MessageCircle /><strong>Build one with questions</strong><span>A few short questions, then a draft for you to check.</span>
        </button>
        <button className={`action-card${mode === "write" ? " is-active" : ""}`} onClick={() => { setMode("write"); setError(""); }}>
          <PenLine /><strong>Write one myself</strong><span>Fill in situation, task, action and result.</span>
        </button>
      </div>

      {error && <div className="notice notice--bad"><AlertCircle />{error}</div>}

      {mode === "write" && <StoryForm onSave={async (s) => { await add({ ...s, source: "manual" }); setMode(null); }} onCancel={() => setMode(null)} />}
      {mode === "guide" && <Guided onDone={async (s) => { await add({ ...s, source: "chat" }); setMode(null); }} onCancel={() => setMode(null)} />}
      {mode === "extract" && (
        busy ? <Spinner label="Reading your resume for stories" /> :
        candidates && (
          <section className="stack">
            <div className="spread"><h2>Suggestions</h2><button className="btn btn--ghost btn--sm" onClick={() => setMode(null)}><X /> Close</button></div>
            {candidates.length === 0 && <p className="muted">No new stories found. Try the guided questions instead.</p>}
            {candidates.map((c, i) => (
              <div key={i} className="candidate">
                <StoryCard story={{ ...c, source: "resume" }} onEdit={() => setEditing({ ...c, _candidate: i })} onDelete={() => setCandidates((l) => l.filter((_, j) => j !== i))} />
                <div className="row"><button className="btn btn--primary btn--sm" onClick={() => keep(c, i)}><Check /> Keep</button></div>
              </div>
            ))}
          </section>
        )
      )}

      {editing && (
        <div className="modal" role="dialog" aria-modal="true">
          <div className="modal__body">
            <StoryForm
              initial={editing}
              onCancel={() => setEditing(null)}
              onSave={async (s) => {
                if (editing._id) {
                  const saved = await updateStory(editing._id, s);
                  setStories((list) => list.map((x) => (x._id === saved._id ? saved : x)));
                } else {
                  await add({ ...s, source: "resume" });
                  setCandidates((l) => (l ? l.filter((_, j) => j !== editing._candidate) : l));
                }
                setEditing(null);
              }}
            />
          </div>
        </div>
      )}

      <section className="stack">
        <h2>Saved stories {stories && <span className="muted">({stories.length})</span>}</h2>
        {!stories ? <SkeletonList rows={3} label="Loading stories" /> : stories.length === 0 ? (
          <Empty icon={BookOpen} title="No stories yet">Three or four good stories cover most behavioral questions.</Empty>
        ) : (
          <div className="story-grid">
            {stories.map((s, i) => <StoryCard key={s._id} index={i} story={s} onEdit={() => setEditing(s)} onDelete={() => remove(s)} />)}
          </div>
        )}
      </section>
    </div>
  );
};
export default StoryBank;
