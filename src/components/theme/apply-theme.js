// The same choice as ThemeScript, for when that script did not run: after a server
// error React builds the page in the browser, and scripts in it are not executed.
export function applyTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch {
    // Storage can be blocked; the system setting decides then.
  }
  const system = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  document.documentElement.dataset.theme = saved === "dark" || saved === "light" ? saved : system;
}
