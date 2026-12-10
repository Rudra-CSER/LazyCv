// A desk the night before an interview: the job post, Sam's resume marked up in red pen,
// a sticky note with the score, a pen and a mug. Built from HTML and SVG so it ships with the app.
// Sam Rivera is a made-up student; every line here is sample data.

const INK = "#15172b";

/** A ballpoint pen with a red cap, lying flat. */
export const Pen = ({ className = "" }) => (
  <svg className={className} viewBox="0 0 320 44" aria-hidden="true">
    <ellipse cx="170" cy="36" rx="140" ry="5" fill="#000" opacity=".22" />
    <path d="M44 10h230a12 12 0 0 1 0 24H44z" fill="#f4f3ee" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M196 10h78a12 12 0 0 1 0 24h-78z" fill="#e5483b" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M206 6h46v6h-46z" fill="#e5483b" stroke={INK} strokeWidth="2.2" strokeLinejoin="round" />
    <path d="M44 10L12 20.5a2 2 0 0 0 0 3L44 34z" fill="#f4f3ee" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M18 18.6l-9 3.4 9 3.4z" fill={INK} />
    <path d="M60 16h120" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".9" />
  </svg>
);

/** A mug of coffee seen from above, with the ring it left on the desk. */
export const Mug = ({ className = "" }) => (
  <svg className={className} viewBox="0 0 200 170" aria-hidden="true">
    <circle cx="120" cy="104" r="58" fill="none" stroke="#7a4a24" strokeWidth="5" opacity=".28" />
    <ellipse cx="88" cy="92" rx="62" ry="60" fill="#000" opacity=".22" />
    <rect x="128" y="64" width="48" height="30" rx="14" fill="#fff" stroke={INK} strokeWidth="3" />
    <circle cx="80" cy="80" r="60" fill="#fff" stroke={INK} strokeWidth="3" />
    <circle cx="80" cy="80" r="49" fill="#5a3418" stroke={INK} strokeWidth="2" />
    <circle cx="80" cy="80" r="41" fill="#7b4a24" />
    <ellipse cx="66" cy="66" rx="16" ry="9" fill="#a4703f" opacity=".7" transform="rotate(-30 66 66)" />
  </svg>
);

/** Sam's resume with highlighter on the matching lines and red-pen questions in the margin. */
export const ResumeSheet = ({ compact = false }) => (
  <figure className={`sheet${compact ? " sheet--compact" : ""}`} aria-label="A sample resume. Lines that match the job are highlighted, and an interviewer's questions are written in the margin.">
    <header className="sheet__head">
      <strong>Sam Rivera</strong>
      <span>Frontend developer · Pune</span>
    </header>
    <p className="sheet__label">Projects</p>
    <ul className="sheet__lines">
      <li>
        Built a <mark className="hl" style={{ "--d": 0 }}>React and TypeScript</mark> dashboard used by{" "}
        <span className="circled">400 students</span>
      </li>
      <li>Wrote <mark className="hl" style={{ "--d": 1 }}>REST APIs in Node</mark> for the campus events app</li>
      <li>Cut page load from 4.1 s to 1.6 s with code splitting</li>
    </ul>
    <p className="sheet__label">Skills</p>
    <p className="sheet__skills">
      <mark className="hl" style={{ "--d": 2 }}>React</mark> · <mark className="hl" style={{ "--d": 2 }}>TypeScript</mark> · Node · Git · Figma
    </p>
    {!compact && (
      <>
        <p className="note note--q" aria-hidden="true">
          How did you count 400?
          <svg viewBox="0 0 80 40"><path d="M76 6C56 2 30 8 10 30m0 0l2-12m-2 12l12-2" /></svg>
        </p>
        <p className="note note--gap" aria-hidden="true">Docker? It's in the job post</p>
      </>
    )}
  </figure>
);

/** The job post under the resume, with the must-haves listed. */
const JobPost = () => (
  <div className="clip" aria-hidden="true">
    <span className="clip__tag">Job post</span>
    <strong>Frontend Engineer, Intern</strong>
    <p>Must have</p>
    <ul>
      <li>React and TypeScript</li>
      <li>REST APIs</li>
      <li>Docker basics</li>
    </ul>
  </div>
);

/** The whole hero picture. */
const DeskScene = () => (
  <div className="desk">
    <Mug className="desk__mug" />
    <JobPost />
    <ResumeSheet />
    <div className="sticky" aria-label="Sticky note: match 74, or 80 after learning Docker">
      <span className="sticky__big num">74</span>
      <span className="sticky__small">match today</span>
      <span className="sticky__then">80 if I learn Docker</span>
    </div>
    <Pen className="desk__pen" />
  </div>
);

export default DeskScene;
