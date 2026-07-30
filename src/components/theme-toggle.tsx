"use client";

import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";

type Theme = "light" | "dark";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "dark";

  const storedTheme = window.localStorage.getItem("bmr-theme");
  if (storedTheme === "light" || storedTheme === "dark") return storedTheme;

  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const isDark = theme === "dark";

  return (
    <button
      type="button"
      className="inline-flex min-h-11 items-center gap-2 border border-line bg-panel-soft px-4 text-sm font-semibold uppercase tracking-[0.08em] text-paper transition hover:border-gold hover:text-gold"
      onClick={() => {
        const nextTheme = isDark ? "light" : "dark";
        window.localStorage.setItem("bmr-theme", nextTheme);
        setTheme(nextTheme);
      }}
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      title={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
    >
      {isDark ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
      {isDark ? "Claro" : "Escuro"}
    </button>
  );
}
