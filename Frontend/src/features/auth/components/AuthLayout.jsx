import { Link } from "react-router";

const AuthLayout = ({ title, subtitle, children, footer }) => (
  <div className="auth">
    <aside className="auth__side">
      <Link to="/" className="brand brand--light"><span className="brand__mark">L</span>LazyCv</Link>
      <p className="auth__pitch">Know where you match. Back up every line. Practise the hard questions first.</p>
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
