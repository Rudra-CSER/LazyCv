import { NavLink, Link, Outlet, useMatch, useNavigate } from "react-router";
import { LayoutDashboard, BookOpen, LogOut } from "lucide-react";
import { useAuth } from "../features/auth/hooks/use.auth";
import BrandMark from "../ui/BrandMark";
import ThemeToggle from "../ui/ThemeToggle";
import { useScrolled } from "../ui/hooks";

/** Top bar and page frame for every signed-in page. The page itself renders in <Outlet />. */
const AppShell = () => {
  const { user, handelLogout } = useAuth();
  const navigate = useNavigate();
  const scrolled = useScrolled();
  const wide = Boolean(useMatch("/interview/:interviewId"));

  const onLogout = async () => {
    await handelLogout();
    navigate("/login");
  };

  return (
    <div className="shell">
      <header className={`shell__bar${scrolled ? " is-scrolled" : ""}`}>
        <Link to="/app" className="brand" viewTransition>
          <BrandMark />LazyCv
        </Link>
        <nav className="shell__nav" aria-label="Main">
          <NavLink to="/app" end viewTransition>
            <LayoutDashboard aria-hidden="true" /> <span>Reports</span>
          </NavLink>
          <NavLink to="/stories" viewTransition>
            <BookOpen aria-hidden="true" /> <span>Story bank</span>
          </NavLink>
        </nav>
        <div className="shell__user">
          <ThemeToggle />
          {user?.username && (
            <span className="shell__avatar" title={user.username} aria-label={`Signed in as ${user.username}`}>
              {user.username.slice(0, 1)}
            </span>
          )}
          <button className="btn btn--ghost btn--sm" onClick={onLogout} aria-label="Log out">
            <LogOut aria-hidden="true" /> <span className="hide-sm">Log out</span>
          </button>
        </div>
      </header>
      <main className={`shell__main${wide ? " shell__main--wide" : ""}`}>
        <Outlet />
      </main>
    </div>
  );
};
export default AppShell;
