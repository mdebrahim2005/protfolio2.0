// The same choice as ThemeScript, for when that script did not run: after a server
// error React builds the page in the browser, and scripts in it are not executed.
export function applyTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("theme");
  } catch {
    // Storage can be blocked; the site is dark then.
  }
  document.documentElement.dataset.theme = saved === "light" ? "light" : "dark";
}
