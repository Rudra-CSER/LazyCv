import { Link } from "react-router";
import { ShieldCheck, Link2, Gauge, Github, Radar, Eye, BookOpen, ArrowRight } from "lucide-react";
import { useAuth } from "../../auth/hooks/use.auth";

const FEATURES = [
  { icon: Gauge, title: "A match score you can read", text: "Every job requirement is marked met, partial or missing, with the line from your resume that counts. Tick what you'll learn and watch the score move." },
  { icon: Link2, title: "Tailoring that keeps you honest", text: "Each line of your tailored resume points back to what you actually wrote. Anything it can't trace is flagged, and stays out of the PDF until you confirm it." },
  { icon: ShieldCheck, title: "Defend your CV", text: "Pick a bullet and get grilled on it, with follow-ups. You'll see how well it holds up and a version you can say out loud." },
  { icon: Github, title: "Prove a missing skill", text: "Get a weekend-sized project for a skill you're missing. Build it, link the repo, and LazyCv checks it before adding it to your resume." },
  { icon: Radar, title: "Gap radar", text: "Across every job you've looked at, see which missing skill keeps costing you points, and which one to learn first." },
  { icon: Eye, title: "The six-second skim", text: "See page one the way a recruiter scans it: which keywords and numbers land in the top third, and what to move up." },
  { icon: BookOpen, title: "Story bank", text: "Save your real STAR stories once. Every report writes its behavioral answers from them, so your answers sound like you." },
];

const LandingPage = () => {
  const { user } = useAuth();
  const cta = user ? "/app" : "/register";
  return (
    <div className="landing">
      <header className="landing__bar">
        <Link to="/" className="brand"><span className="brand__mark">L</span>LazyCv</Link>
        <nav className="row">
          {user ? (
            <Link className="btn btn--primary btn--sm" to="/app">Open your reports</Link>
          ) : (
            <>
              <Link className="btn btn--ghost btn--sm" to="/login">Log in</Link>
              <Link className="btn btn--primary btn--sm" to="/register">Get started</Link>
            </>
          )}
        </nav>
      </header>

      <section className="hero">
        <p className="eyebrow">Interview prep for students</p>
        <h1>Walk into the interview knowing every line on your resume.</h1>
        <p className="hero__lead">
          Paste a job description and your resume. LazyCv shows exactly where you match, writes a resume you can back up,
          and lets you practise defending it before anyone asks.
        </p>
        <div className="row">
          <Link className="btn btn--primary btn--lg" to={cta}>
            Make your first report <ArrowRight />
          </Link>
        </div>
        <ol className="hero__steps">
          <li><strong>1</strong> Paste the job description</li>
          <li><strong>2</strong> Add your resume or a short self-description</li>
          <li><strong>3</strong> Get a report, a tailored resume and practice questions</li>
        </ol>
      </section>

      <section className="features">
        <h2>Seven tools, one report</h2>
        <div className="features__grid">
          {FEATURES.map((feature) => {
            const Icon = feature.icon;
            return (
              <article key={feature.title} className="feature">
                <Icon aria-hidden="true" />
                <h3>{feature.title}</h3>
                <p>{feature.text}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="closing">
        <h2>Nothing on your resume that you can't explain.</h2>
        <Link className="btn btn--primary btn--lg" to={cta}>Start now <ArrowRight /></Link>
      </section>

      <footer className="landing__foot tiny">LazyCv · AI suggestions can be wrong, so check every line before you send it.</footer>
    </div>
  );
};

export default LandingPage;
