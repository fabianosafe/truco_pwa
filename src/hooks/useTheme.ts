"use client";

import { useEffect, useState } from "react";

import { THEME_STORAGE_KEY } from "@/lib/constants";
import type { ThemeMode } from "@/lib/types";

function getSystemTheme(): ThemeMode {
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme() {
  const storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  return storedTheme === "dark" || storedTheme === "light" ? storedTheme : null;
}

function applyTheme(theme: ThemeMode) {
  document.documentElement.classList.toggle("dark", theme === "dark");
  document.documentElement.dataset.theme = theme;
}

export function getThemeSnapshot(): ThemeMode {
  if (typeof window === "undefined") {
    return "light";
  }

  return getStoredTheme() ?? getSystemTheme();
}

export function useTheme() {
  // Iniciar com "light" para corresponder ao render do servidor (sem localStorage).
  // O inline script no layout já aplicou a classe CSS correta antes da hidratação,
  // então não há flash visual — apenas o estado React é sincronizado após o mount.
  const [theme, setTheme] = useState<ThemeMode>("light");
  const [mounted, setMounted] = useState(false);

  // Sincronizar com o valor real (localStorage / sistema) após o mount
  useEffect(() => {
    const real = getThemeSnapshot();
    setTheme(real);
    setMounted(true);
  }, []);

  // Aplicar tema e persistir quando mudar (mas não no mount — o inline script já fez)
  useEffect(() => {
    if (!mounted) return;
    applyTheme(theme);
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme, mounted]);

  // Sincronizar com preferência do sistema quando não há preferência salva
  useEffect(() => {
    if (!mounted) return;
    const hasStored = getStoredTheme() !== null;
    if (hasStored) return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const syncWithSystem = (event: MediaQueryListEvent) => {
      setTheme(event.matches ? "dark" : "light");
    };

    media.addEventListener("change", syncWithSystem);
    return () => media.removeEventListener("change", syncWithSystem);
  }, [mounted]);

  return {
    theme,
    mounted,
    setTheme,
    toggleTheme: () => {
      setTheme((current) => (current === "dark" ? "light" : "dark"));
    },
  };
}
