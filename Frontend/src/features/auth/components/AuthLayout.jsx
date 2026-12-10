import { Link } from "react-router";
import { CheckCircle2 } from "lucide-react";
import BrandMark from "../../../ui/BrandMark";
import { ResumeSheet } from "../../landing/components/Desk";

const POINTS = ["A match score worked out line by line", "A tailored resume you can back up", "Practice on the questions you'll get"];

const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="auth">
    <aside className="auth__side">
      <Link to="/" className="brand brand--light" viewTransition><BrandMark />LazyCv</Link>
      <div>
        <p className="auth__pitch">Know every line on your resume <em>before</em> they ask</p>
        <ul className="auth__points">
          {POINTS.map((p, i) => (
            <li key={p} className="enter" style={{ "--i": i + 3 }}><CheckCircle2 aria-hidden="true" /> {p}</li>
          ))}
        </ul>
      </div>
      <div className="auth__art" aria-hidden="true"><ResumeSheet compact /></div>
    </aside>
    <main className="auth__main">
      <div className="auth__card">
        <h1>{title}</h1>
        {subtitle && <p className="muted">{subtitle}</p>}
        {children}
        {footer && <p className="auth__footer small muted">{footer}</p>}
      </div>
    </main>
  </div>
);
export default AuthLayout;
