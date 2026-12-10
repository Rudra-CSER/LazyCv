import { useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight, Check, CircleAlert, GitBranch, MessageCircleQuestion, Gauge, ShieldCheck, FileCheck2, ScanEye, Radar, Hammer, BookOpen, Mic,
} from "lucide-react";
import { useAuth } from "../../auth/hooks/use.auth";
import ScoreRing from "../../../components/ScoreRing";
import ThemeToggle from "../../../ui/ThemeToggle";
import BrandMark from "../../../ui/BrandMark";
import { useInView } from "../../../ui/hooks";
import DeskScene from "../components/Desk";
import { JobPostArt, ResumeArt, PracticeArt } from "../../../ui/art/Spots";

// Everything shown in the previews below is sample data for one made-up student, Sam Rivera.

/* ---------- Small previews, one for each part of a report ---------- */

const REQS = [
  { text: "React and TypeScript in production", state: "met" },
  { text: "REST APIs with Node", state: "met" },
  { text: "Testing with Jest", state: "partial" },
  { text: "Docker", state: "missing" },
];

const MatchPreview = () => {
  const [docker, setDocker] = useState(false);
  return (
    <div className="pv pv--match">
      <ScoreRing value={docker ? 80 : 74} size={104} label="match" />
      <div className="pv__stack">
        <ul className="reqs">
          {REQS.map((r) => {
            const state = r.state === "missing" && docker ? "planned" : r.state;
            return (
              <li key={r.text} className={`reqs__row reqs__row--${state}`}>
                <span>{r.text}</span>
                <em>{state}</em>
              </li>
            );
          })}
        </ul>
        <label className="whatif">
          <input type="checkbox" checked={docker} onChange={(e) => setDocker(e.target.checked)} />
          <span>I'll learn Docker before applying</span>
          <b className="num">{docker ? "+6" : "+0"}</b>
        </label>
      </div>
    </div>
  );
};

const DefendPreview = () => (
  <div className="pv pv--defend">
    <p className="bubble bubble--them"><MessageCircleQuestion aria-hidden="true" /> You say 400 students used the dashboard. How did you count them?</p>
    <p className="bubble bubble--you">From sign-ins in the first month, about 400 unique accounts.</p>
    <div className="meter">
      <span>Holds up</span>
      <div className="meter__bar"><i style={{ width: "70%" }} /></div>
      <b className="num">7 of 10</b>
    </div>
  </div>
);

const TailorPreview = () => (
  <ul className="pv pv--tailor">
    <li>
      <p>Shipped a React dashboard for 400 students, with TypeScript throughout</p>
      <span className="trace"><Check aria-hidden="true" /> From Projects, line 1</span>
    </li>
    <li className="is-flagged">
      <p>Led a team of six engineers</p>
      <span className="trace trace--warn"><CircleAlert aria-hidden="true" /> Not in your resume, kept out of the PDF</span>
    </li>
  </ul>
);

const SkimPreview = () => (
  <div className="pv pv--skim" aria-hidden="true">
    <div className="mini-page">
      <div className="mini-page__hot">Seen in 6 seconds</div>
      <i style={{ width: "46%" }} className="is-name" />
      <i style={{ width: "88%" }}><b style={{ left: "8%", width: "30%" }} /></i>
      <i style={{ width: "76%" }}><b style={{ left: "40%", width: "22%" }} /></i>
      <i style={{ width: "82%" }} />
      <i style={{ width: "70%" }} />
      <i style={{ width: "84%" }}><b style={{ left: "12%", width: "18%" }} /></i>
      <i style={{ width: "62%" }} />
    </div>
    <p className="tiny">2 of 5 keywords land in the top third</p>
  </div>
);

const GAPS = [
  { skill: "Docker", jobs: 6 },
  { skill: "SQL", jobs: 4 },
  { skill: "AWS basics", jobs: 3 },
  { skill: "GraphQL", jobs: 1 },
];

const RadarPreview = () => (
  <ol className="pv pv--radar">
    {GAPS.map((g, i) => (
      <li key={g.skill} className={i === 0 ? "is-top" : ""}>
        <span>{g.skill}</span>
        <div className="radar__bar"><i style={{ width: `${(g.jobs / 6) * 100}%` }} /></div>
        <b className="num">{g.jobs} {g.jobs === 1 ? "job" : "jobs"}</b>
      </li>
    ))}
  </ol>
);

const ProofPreview = () => (
  <div className="pv pv--proof">
    <p className="repo"><GitBranch aria-hidden="true" /> sam-rivera/notes-api-docker</p>
    <ul className="checks">
      <li><Check aria-hidden="true" /> Dockerfile builds</li>
      <li><Check aria-hidden="true" /> Compose file with a database</li>
      <li><Check aria-hidden="true" /> README explains how to run it</li>
    </ul>
  </div>
);

const StoryPreview = () => (
  <div className="pv pv--story">
    <article className="index-card">
      <strong>Fixed the sign-up bug before launch</strong>
      <dl>
        <dt>Situation</dt><dd>Sign-ups failed on Safari two days before launch</dd>
        <dt>Result</dt><dd>Launched on time, with no failed sign-ups that week</dd>
      </dl>
      <span className="tiny">Used in 3 answers</span>
    </article>
  </div>
);

const PARTS = [
  { key: "match", Icon: Gauge, title: "A match score you can read", text: "Every requirement is marked met, partial or missing, with the line from your resume that counts. Tick what you'll learn and watch the score move.", Preview: MatchPreview },
  { key: "defend", Icon: ShieldCheck, title: "Defend your CV", text: "Pick any line and get asked about it, with follow-ups, until your answer holds up.", Preview: DefendPreview },
  { key: "tailor", Icon: FileCheck2, title: "Tailoring that stays true", text: "Each tailored line points back to what you wrote. Anything it can't trace stays out of the PDF.", Preview: TailorPreview },
  { key: "skim", Icon: ScanEye, title: "The six-second skim", text: "See page one the way a recruiter scans it, and which keywords to move up.", Preview: SkimPreview },
  { key: "radar", Icon: Radar, title: "Gap radar", text: "Across every job you've checked, the missing skill that costs you the most.", Preview: RadarPreview },
  { key: "proof", Icon: Hammer, title: "Prove a missing skill", text: "Get a weekend-sized project, link the repo, and LazyCv checks it before it goes on your resume.", Preview: ProofPreview },
  { key: "story", Icon: BookOpen, title: "Story bank", text: "Save your real stories once. Behavioral answers are written from them, so they sound like you.", Preview: StoryPreview },
];

const STEPS = [
  { Art: JobPostArt, title: "Paste the job post", text: "LazyCv pulls out every requirement and splits the must-haves from the nice-to-haves." },
  { Art: ResumeArt, title: "Add your resume", text: "Upload the PDF or type a few lines about yourself. Each requirement is checked against it." },
  { Art: PracticeArt, title: "Practise out loud", text: "Answer the questions your resume will raise, and see which answers still need work." },
];

/** One part of the report at a time, in a window that looks like the app. */
const Tour = () => {
  const [active, setActive] = useState(PARTS[0].key);
  const part = PARTS.find((p) => p.key === active);
  const Preview = part.Preview;
  return (
    <div className="tour">
      <div className="tour__list" role="tablist" aria-label="Parts of a report" aria-orientation="vertical">
        {PARTS.map((p, i) => {
          const on = p.key === active;
          return (
            <button
              key={p.key}
              type="button"
              role="tab"
              id={`tour-${p.key}`}
              aria-selected={on}
              aria-controls="tour-panel"
              className={`tour__item${on ? " is-on" : ""}`}
              onClick={() => setActive(p.key)}
            >
              <span className="tour__num num">{String(i + 1).padStart(2, "0")}</span>
              <span className="tour__text">
                <strong>{p.title}</strong>
                <span>{p.text}</span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="window" id="tour-panel" role="tabpanel" aria-labelledby={`tour-${active}`}>
        <div className="window__bar" aria-hidden="true">
          <i /><i /><i />
          <span>Frontend Engineer, Intern · report</span>
        </div>
        <div className="window__body" key={active}>
          <p className="window__title"><part.Icon aria-hidden="true" /> {part.title}</p>
          <Preview />
        </div>
      </div>
    </div>
  );
};

/** A phone showing a practice question, the answer and how well it held up. */
const PracticePhone = () => (
  <div className="phone" aria-label="A practice session on a phone: a question about the dashboard, Sam's answer, and feedback">
    <div className="phone__notch" aria-hidden="true" />
    <p className="phone__head">Defend your CV · line 1</p>
    <p className="bubble bubble--them">You say 400 students used the dashboard. How did you count them?</p>
    <p className="bubble bubble--you">From sign-ins in the first month. About 400 unique accounts.</p>
    <p className="bubble bubble--them">Was that unique people or unique logins?</p>
    <div className="phone__verdict">
      <span>Holds up</span>
      <div className="meter__bar"><i style={{ width: "70%" }} /></div>
      <b className="num">7/10</b>
    </div>
    <p className="phone__tip">Say where the number came from before they ask.</p>
    <div className="phone__mic" aria-hidden="true">
      <span className="wave">{Array.from({ length: 14 }, (_, i) => <i key={i} style={{ "--i": i }} />)}</span>
      <span className="phone__mic-btn"><Mic /></span>
    </div>
  </div>
);

const LandingPage = () => {
  const { user } = useAuth();
  const cta = user ? "/app" : "/register";
  const ctaLabel = user ? "Open your reports" : "Make your first report";
  const [stepsRef, stepsIn] = useInView(0.15);
  const [practiceRef, practiceIn] = useInView(0.2);

  return (
    <div className="landing">
      <div className="top">
        <header className="landing__bar">
          <Link to="/" className="brand brand--light"><BrandMark />LazyCv</Link>
          <nav className="landing__links" aria-label="On this page">
            <a href="#how">How it works</a>
            <a href="#report">The report</a>
            <a href="#practice">Practice</a>
          </nav>
          <div className="row">
            <ThemeToggle />
            {user ? (
              <Link className="btn btn--primary btn--sm" to="/app" viewTransition>Open your reports</Link>
            ) : (
              <>
                <Link className="landing__login" to="/login" viewTransition>Log in</Link>
                <Link className="btn btn--primary btn--sm" to="/register" viewTransition>Get started</Link>
              </>
            )}
          </div>
        </header>

        <section className="hero">
          <div className="hero__copy">
            <p className="hero__kicker">Interview prep for students and new grads</p>
            <h1>
              Walk in knowing <span className="swipe">every line</span> on your resume
            </h1>
            <p className="hero__lead">
              Paste a job post and your resume. LazyCv shows where you match, tailors a resume you can back up,
              and asks the questions an interviewer will, before anyone else does.
            </p>
            <div className="hero__actions">
              <Link className="btn btn--primary btn--lg btn--go" to={cta} viewTransition>
                {ctaLabel} <ArrowRight aria-hidden="true" />
              </Link>
              <a className="hero__second" href="#report">See a sample report</a>
            </div>
          </div>
          <DeskScene />
        </section>
      </div>

      <section className="how" id="how" ref={stepsRef}>
        <h2 className="section-title">Three steps, about five minutes</h2>
        <ol className="how__steps">
          {STEPS.map((step, i) => {
            const { title, text } = step;
            const Art = step.Art;
            return (
            <li key={title} className={`how__step reveal${stepsIn ? " is-in" : ""}`} style={{ "--i": i }}>
              <Art />
              <span className="how__n num">{i + 1}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
            );
          })}
        </ol>
      </section>

      <section className="report-tour" id="report">
        <div className="section-head">
          <h2 className="section-title">Seven parts, one report</h2>
          <p>Paste the job once. Every part works from the same job and the same resume, so nothing gets typed twice.</p>
        </div>
        <Tour />
      </section>

      <section className={`practice reveal${practiceIn ? " is-in" : ""}`} id="practice" ref={practiceRef}>
        <div className="practice__copy">
          <h2 className="section-title">Practise the questions your resume will raise</h2>
          <p>
            Interviewers ask about what you wrote. LazyCv reads each line, asks the follow-ups a real interviewer
            would, and shows which answers still need work.
          </p>
          <ul className="practice__list">
            <li><Check aria-hidden="true" /> Technical questions from the job's requirements</li>
            <li><Check aria-hidden="true" /> Behavioral answers built from your own stories</li>
            <li><Check aria-hidden="true" /> A day-by-day plan up to the interview</li>
          </ul>
          <Link className="btn btn--ink btn--lg btn--go" to={cta} viewTransition>Try it on your resume <ArrowRight aria-hidden="true" /></Link>
        </div>
        <PracticePhone />
      </section>

      <section className="closing">
        <h2>
          Nothing on your resume that you <span className="ring-pen">can't explain</span>
        </h2>
        <Link className="btn btn--ink btn--lg btn--go" to={cta} viewTransition>{ctaLabel} <ArrowRight aria-hidden="true" /></Link>
      </section>

      <footer className="landing__foot">
        <Link to="/" className="brand"><BrandMark size={24} />LazyCv</Link>
        <span>AI suggestions can be wrong, so check every line before you send it.</span>
      </footer>
    </div>
  );
};

export default LandingPage;
