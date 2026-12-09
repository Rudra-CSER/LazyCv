import { NavLink, Link, useNavigate } from "react-router";
import { LayoutDashboard, BookOpen, LogOut } from "lucide-react";
import { useAuth } from "../features/auth/hooks/use.auth";

/** Top bar and page frame for every signed-in page. */
const AppShell = ({ children, wide = false }) => {
  const { user, handelLogout } = useAuth();
  const navigate = useNavigate();
  const onLogout = async () => {
    await handelLogout();
    navigate("/login");
  };
  return (
    <div className="shell">
      <header className="shell__bar">
        <Link to="/app" className="brand">
          <span className="brand__mark">L</span>LazyCv
        </Link>
        <nav className="shell__nav" aria-label="Main">
          <NavLink to="/app" end>
            <LayoutDashboard /> Reports
          </NavLink>
          <NavLink to="/stories">
            <BookOpen /> Story bank
          </NavLink>
        </nav>
        <div className="shell__user">
          {user?.username && <span className="muted small">{user.username}</span>}
          <button className="btn btn--ghost btn--sm" onClick={onLogout}>
            <LogOut /> Log out
          </button>
        </div>
      </header>
      <main className={`shell__main${wide ? " shell__main--wide" : ""}`}>{children}</main>
    </div>
  );
};
export default AppShell;
