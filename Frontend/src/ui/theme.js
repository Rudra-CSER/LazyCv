const KEY = "lazycv_theme";

function read() {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

/** "light" | "dark" | null (follow the system). Applied before React renders, so there is no flash. */
export function applyStoredTheme() {
  const t = read();
  if (t === "light" || t === "dark") document.documentElement.dataset.theme = t;
}

export function currentTheme() {
  const set = document.documentElement.dataset.theme;
  if (set) return set;
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function setTheme(t) {
  document.documentElement.dataset.theme = t;
  try {
    localStorage.setItem(KEY, t);
  } catch {
    /* storage may be off */
  }
}
