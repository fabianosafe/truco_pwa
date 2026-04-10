"use client";

import { useTheme } from "@/hooks/useTheme";

export function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="inline-flex h-11 items-center gap-3 rounded-full border border-white/20 bg-black/10 px-4 text-sm font-semibold tracking-[0.18em] text-stone-900 backdrop-blur dark:border-white/10 dark:bg-white/5 dark:text-stone-100"
      aria-label="Alternar tema"
    >
      <span className="font-display text-lg leading-none">{theme === "dark" ? "NOITE" : "MESA"}</span>
      <span className="text-[0.7rem] uppercase text-stone-600 dark:text-stone-300">
        {theme === "dark" ? "Claro" : "Escuro"}
      </span>
    </button>
  );
}
