export type Theme = "dark" | "light";
const KEY = "acts-theme";

export function getTheme(): Theme {
  return "light";
}

export function applyTheme(_t: Theme) {
  const el = document.documentElement;
  el.classList.remove("dark", "light");
  el.classList.add("light");
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", "#f7f8fa");
}

export function setTheme(t: Theme) {
  try { localStorage.setItem(KEY, "light"); } catch { /* Daylight still applies when storage is unavailable. */ }
  applyTheme(t);
}

/** Inline boot script: applies the saved theme before first paint. */
export const THEME_BOOT = `document.documentElement.classList.remove("dark");document.documentElement.classList.add("light");try{localStorage.setItem("${KEY}","light")}catch(_){}`;
