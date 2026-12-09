import { Link } from "react-router";
import { ShieldCheck, Link2, Gauge, Github, Radar, Eye, BookOpen, ArrowRight, Sparkles, TrendingUp } from "lucide-react";
import { useAuth } from "../../auth/hooks/use.auth";
import ScoreRing from "../../../components/ScoreRing";
import ThemeToggle from "../../../ui/ThemeToggle";
import { useInView } from "../../../ui/hooks";

const FEATURES = [
  { icon: Gauge, title: "A match score you can read", text: "Every job requirement is marked met, partial or missing, with the line from your resume that counts. Tick what you'll learn and watch the score move." },
  { icon: Link2, title: "Tailoring that keeps you honest", text: "Each line of your tailored resume points back to what you actually wrote. Anything it can't trace is flagged, and stays out of the PDF until you confirm it." },
  { icon: ShieldCheck, title: "Defend your CV", text: "Pick a bullet and get grilled on it, with follow-ups. You'll see how well it holds up and a version you can say out loud." },
  { icon: Github, title: "Prove a missing skill", text: "Get a weekend-sized project for a skill you're missing. Build it, link the repo, and LazyCv checks it before adding it to your resume." },
  { icon: Radar, title: "Gap radar", text: "Across every job you've looked at, see which missing skill keeps costing you points, and which one to learn first." },
  { icon: Eye, title: "The six-second skim", text: "See page one the way a recruiter scans it: which keywords and numbers land in the top third, and what to move up." },
  { icon: BookOpen, title: "Story bank", text: "Save your real STAR stories once. Every report writes its behavioral answers from them, so your answers sound like you." },
];

// The sample shown in the hero picture. It is an illustration, not real data.
const DEMO_LINES = [
  { ok: true, text: "React and TypeScript in production" },
  { ok: true, text: "REST APIs with Node and Express" },
  { ok: false, text: "Docker: missing, +6 if you learn it" },
  { ok: true, text: "Led a team project to launch" },
];

/** Follows the pointer so each card's soft glow sits under it. */
const trackGlow = (e) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
};

const Demo = () => (
  <div className="demo" aria-hidden="true">
    <div className="demo__glow" />
    <div className="demo__card">
      <div className="demo__top">
        <ScoreRing value={74} ghost={80} size={84} label="match" />
        <div className="demo__title">
          <strong>Frontend Engineer</strong>
          <span>9 requirements checked</span>
        </div>
      </div>
      <ul className="demo__lines">
        {DEMO_LINES.map((l, i) => (
          <li key={l.text} className={`demo__line demo__line--${l.ok ? "ok" : "warn"}`} style={{ "--i": i }}>
            <span>{l.text}</span>
            <i>{l.ok ? "✓" : "!"}</i>
          </li>
        ))}
      </ul>
    </div>
    <div className="demo__float demo__float--a"><ShieldCheck /> Line traced to your resume</div>
    <div className="demo__float demo__float--b"><TrendingUp /> 74 → 80 with Docker</div>
  </div>
);

const LandingPage = () => {
  const { user } = useAuth();
  const cta = user ? "/app" : "/register";
  const [gridRef, gridIn] = useInView(0.1);
  const [closeRef, closeIn] = useInView(0.2);

  return (
    <div className="landing">
      <header className="landing__bar">
        <Link to="/" className="brand"><span className="brand__mark">L</span>LazyCv</Link>
        <nav className="row">
          <ThemeToggle />
          {user ? (
            <Link className="btn btn--primary btn--sm" to="/app" viewTransition>Open your reports</Link>
          ) : (
            <>
              <Link className="btn btn--ghost btn--sm" to="/login" viewTransition>Log in</Link>
              <Link className="btn btn--primary btn--sm" to="/register" viewTransition>Get started</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <div className="hero__copy">
          <p className="eyebrow"><Sparkles className="inline-icon" /> Interview prep for students</p>
          <h1>Walk into the interview knowing every line on your resume.</h1>
          <p className="hero__lead">
            Paste a job description and your resume. LazyCv shows exactly where you match, writes a resume you can back up,
            and lets you practise defending it before anyone asks.
          </p>
          <div className="row">
            <Link className="btn btn--primary btn--lg" to={cta} viewTransition>
              Make your first report <ArrowRight />
            </Link>
          </div>
          <ol className="hero__steps">
            <li><strong>1</strong> Paste the job description</li>
            <li><strong>2</strong> Add your resume</li>
            <li><strong>3</strong> Get a report you can defend</li>
          </ol>
        </div>
        <Demo />
      </section>

      <section className="features">
        <div className="features__head">
          <p className="eyebrow">What's in a report</p>
          <h2>Seven tools, one report</h2>
          <p className="muted">Everything works from the same job and the same resume, so nothing has to be typed twice.</p>
        </div>
        <div className="features__grid" ref={gridRef}>
          {FEATURES.map((feature, i) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className={`feature reveal${gridIn ? " is-in" : ""}`} style={{ "--i": i }} onPointerMove={trackGlow}>
                <Icon aria-hidden="true" />
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className={`closing reveal${closeIn ? " is-in" : ""}`} ref={closeRef}>
        <h2>Nothing on your resume that you can't explain.</h2>
        <Link className="btn btn--primary btn--lg" to={cta} viewTransition>Start now <ArrowRight /></Link>
      </section>

      <footer className="landing__foot tiny">LazyCv · AI suggestions can be wrong, so check every line before you send it.</footer>
    </div>
  );
};

export default LandingPage;
