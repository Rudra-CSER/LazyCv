import { useState } from "react";
import { Moon, Sun } from "lucide-react";
import { currentTheme, setTheme } from "./theme";

const ThemeToggle = () => {
  const [theme, setLocal] = useState(currentTheme);
  const flip = () => {
    const next = theme === "dark" ? "light" : "dark";
    const run = () => {
      setTheme(next);
      setLocal(next);
    };
    if (document.startViewTransition && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) document.startViewTransition(run);
    else run();
  };
  return (
    <button type="button" className="btn btn--ghost btn--icon theme-toggle" onClick={flip} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Light mode" : "Dark mode"}>
      {theme === "dark" ? <Sun /> : <Moon />}
    </button>
  );
};
export default ThemeToggle;
