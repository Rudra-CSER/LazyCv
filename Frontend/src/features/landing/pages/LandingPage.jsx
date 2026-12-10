import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight, Check, CircleAlert, GitBranch, MessageCircleQuestion } from "lucide-react";
import { useAuth } from "../../auth/hooks/use.auth";
import ScoreRing from "../../../components/ScoreRing";
import ThemeToggle from "../../../ui/ThemeToggle";
import Photo from "../../../ui/Photo";
import { useInView } from "../../../ui/hooks";
import { PHOTOS, UNSPLASH_URL } from "../data/photos";

// Everything shown in the previews below is sample data for one made-up student, Sam Rivera.

/** A printed resume page with highlighter marks on the lines that match the job. */
const ResumeSheet = () => (
  <figure className="sheet" aria-label="Sample resume with the lines that match the job highlighted">
    <header className="sheet__head">
      <strong>Sam Rivera</strong>
      <span>Frontend developer</span>
    </header>
    <p className="sheet__label">Projects</p>
    <ul className="sheet__lines">
      <li>Built a <mark className="hl" style={{ "--d": 0 }}>React and TypeScript</mark> dashboard used by 400 students</li>
      <li>Wrote <mark className="hl" style={{ "--d": 1 }}>REST APIs in Node</mark> for the campus events app</li>
      <li>Cut page load from 4.1 s to 1.6 s with code splitting</li>
    </ul>
    <p className="sheet__note"><Check aria-hidden="true" /> Each mark is a requirement from the job post</p>
    <p className="sheet__gap"><CircleAlert aria-hidden="true" /> Docker is asked for and not on the page yet</p>
  </figure>
);

const HeroScene = () => (
  <div className="scene">
    <Photo photo={PHOTOS.student} className="scene__photo" sizes="(max-width: 960px) 100vw, 46vw" eager />
    <div className="scene__score" aria-hidden="true">
      <ScoreRing value={74} ghost={80} size={72} label="match" />
      <span>Frontend Engineer<small>9 requirements checked</small></span>
    </div>
    <ResumeSheet />
  </div>
);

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
  { key: "match", size: "wide", title: "A match score you can read", text: "Every requirement is marked met, partial or missing, with the line that counts. Tick what you'll learn and see the score move.", Preview: MatchPreview },
  { key: "defend", size: "side", title: "Defend your CV", text: "Pick a line and get asked about it, with follow-ups, until your answer holds up.", Preview: DefendPreview },
  { key: "tailor", size: "third", title: "Tailoring that stays true", text: "Each tailored line points back to what you wrote. Anything it can't trace stays out of the PDF.", Preview: TailorPreview },
  { key: "skim", size: "third", title: "The six-second skim", text: "See page one the way a recruiter scans it, and what to move up.", Preview: SkimPreview },
  { key: "radar", size: "third", title: "Gap radar", text: "Across every job you've checked, the missing skill that costs you most.", Preview: RadarPreview },
  { key: "proof", size: "half", title: "Prove a missing skill", text: "Get a weekend-sized project, link the repo, and LazyCv checks it before it goes on your resume.", Preview: ProofPreview },
  { key: "story", size: "half", title: "Story bank", text: "Save your real stories once. Behavioral answers are written from them, so they sound like you.", Preview: StoryPreview },
];

const STEPS = ["Paste the job post", "Add your resume as a PDF or text", "Read your report and start practising"];

const LandingPage = () => {
  const { user } = useAuth();
  const cta = user ? "/app" : "/register";
  const ctaLabel = user ? "Open your reports" : "Make your first report";
  const [gridRef, gridIn] = useInView(0.08);
  const [practiceRef, practiceIn] = useInView(0.2);

  return (
    <div className="landing">
      <header className="landing__bar">
        <Link to="/" className="brand"><span className="brand__mark">L</span>LazyCv</Link>
        <nav className="landing__links" aria-label="On this page">
          <a href="#report">What's in a report</a>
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
          <p className="hero__kicker">Interview prep for students</p>
          <h1>Walk into the interview knowing every line on your resume</h1>
          <p className="hero__lead">
            Paste a job post and your resume. LazyCv shows where you match, tailors a resume you can back up,
            and lets you practise defending it before anyone asks.
          </p>
          <div className="hero__actions">
            <Link className="btn btn--primary btn--lg btn--go" to={cta} viewTransition>
              {ctaLabel} <ArrowRight aria-hidden="true" />
            </Link>
            <a className="btn btn--outline btn--lg" href="#report">See what's in a report</a>
          </div>
        </div>
        <HeroScene />
      </section>

      <ol className="steps">
        {STEPS.map((s, i) => (
          <li key={s}><span className="num">{i + 1}</span>{s}</li>
        ))}
      </ol>

      <section className="parts" id="report">
        <div className="section-head">
          <h2>Everything in one report</h2>
          <p>Paste the job once. Every part works from the same job and the same resume, so nothing gets typed twice.</p>
        </div>
        <div className="parts__grid" ref={gridRef}>
          {PARTS.map((part, i) => {
            const Preview = part.Preview;
            return (
              <article key={part.key} className={`part part--${part.size} reveal${gridIn ? " is-in" : ""}`} style={{ "--i": i }}>
                <div className="part__copy">
                  <h3>{part.title}</h3>
                  <p>{part.text}</p>
                </div>
                <Preview />
              </article>
            );
          })}
        </div>
      </section>

      <section className={`practice reveal${practiceIn ? " is-in" : ""}`} id="practice" ref={practiceRef}>
        <Photo photo={PHOTOS.interview} className="practice__photo" sizes="(max-width: 900px) 100vw, 55vw" />
        <div className="practice__copy">
          <h2>Practise the questions your resume will raise</h2>
          <p>
            Interviewers ask about what you wrote. LazyCv reads each line, asks the follow-ups a real interviewer
            would, and shows which answers still need work.
          </p>
          <ul className="practice__list">
            <li><Check aria-hidden="true" /> Technical questions from the job's requirements</li>
            <li><Check aria-hidden="true" /> Behavioral answers built from your own stories</li>
            <li><Check aria-hidden="true" /> A day-by-day plan up to the interview</li>
          </ul>
          <Link className="btn btn--outline btn--lg btn--go" to={cta} viewTransition>Try it on your resume <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <section className="closing">
        <Photo photo={PHOTOS.desk} className="closing__photo" sizes="100vw" />
        <div className="closing__inner">
          <h2>Nothing on your resume that you can't explain</h2>
          <Link className="btn btn--light btn--lg btn--go" to={cta} viewTransition>{ctaLabel} <ArrowRight aria-hidden="true" /></Link>
        </div>
      </section>

      <footer className="landing__foot">
        <span>LazyCv · AI suggestions can be wrong, so check every line before you send it.</span>
        <span>
          Photos by{" "}
          <a href={PHOTOS.student.credit.url} target="_blank" rel="noreferrer">{PHOTOS.student.credit.name}</a>,{" "}
          <a href={PHOTOS.interview.credit.url} target="_blank" rel="noreferrer">{PHOTOS.interview.credit.name}</a> and{" "}
          <a href={PHOTOS.desk.credit.url} target="_blank" rel="noreferrer">{PHOTOS.desk.credit.name}</a> on{" "}
          <a href={UNSPLASH_URL} target="_blank" rel="noreferrer">Unsplash</a>
        </span>
      </footer>
    </div>
  );
};

export default LandingPage;
