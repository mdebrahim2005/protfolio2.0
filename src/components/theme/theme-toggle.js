"use client";

import { MoonIcon, SunIcon } from "@/components/ui/icons";

// The theme lives on <html data-theme>, so no React state is needed. CSS picks
// the icon, which means the server and browser HTML always match.
export function ThemeToggle() {
  function toggleTheme() {
    const root = document.documentElement;
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try {
      localStorage.setItem("theme", next);
    } catch {
      // Storage can be blocked; the theme still changes for this visit.
    }
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Switch between light and dark theme"
      className="grid size-11 cursor-pointer place-items-center rounded-control text-muted transition-colors hover:bg-raised hover:text-foreground"
    >
      <MoonIcon className="size-5 dark:hidden" />
      <SunIcon className="hidden size-5 dark:block" />
    </button>
  );
}
