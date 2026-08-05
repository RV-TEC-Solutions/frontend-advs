"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Moon,
  Pause,
  Play,
  RefreshCw,
  Sun,
  X,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getNextRoute, getPreviousRoute, getRouteByPath, routes } from "@/src/lib/navigation";

const THEME_STORAGE_KEY = "adv2-dashboard:theme";
const PRESENTATION_STORAGE_KEY = "adv2-dashboard:presentation";
const PRESENTATION_INTERVAL_MS = 15_000;
const REFRESH_INTERVAL_MS = 60_000;

type Theme = "dark" | "light";

type PresentationContextValue = {
  isPresentationMode: boolean;
  isPaused: boolean;
  togglePresentationMode: () => void;
  exitPresentationMode: () => void;
  togglePaused: () => void;
  goNext: () => void;
  goPrevious: () => void;
};

const PresentationContext = createContext<PresentationContextValue | null>(null);

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <ThemeController>
      <PresentationProvider>
        <AutoRefresh />
        <ShellFrame>{children}</ShellFrame>
      </PresentationProvider>
    </ThemeController>
  );
}

function ShellFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const currentRoute = getRouteByPath(pathname);
  const { isPresentationMode } = usePresentation();

  return (
    <div className="app-root" data-presentation={isPresentationMode ? "on" : "off"}>
      <aside className="app-rail" aria-label="Navegação principal">
        <Link className="brand-mark" href="/" aria-label="Painel inicial">
          <Image
            src="/bmr-logo.png"
            width={240}
            height={97}
            alt="Barros, Mariz e Rebouças Advogados"
            priority
          />
        </Link>

        <nav className="rail-nav">
          {routes.map((route) => {
            const Icon = route.icon;
            const active = route.href === currentRoute.href;

            return (
              <Link
                key={route.href}
                className="rail-link"
                data-active={active ? "true" : "false"}
                href={route.href}
                title={route.section}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{route.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="rail-actions">
          <PresentationToggle />
          <ThemeToggle />
        </div>
      </aside>

      <main className="app-main">
        <header className="mobile-topbar">
          <Link className="mobile-brand" href="/" aria-label="Painel inicial">
            <Image
              src="/bmr-logo.png"
              width={160}
              height={65}
              alt="Barros, Mariz e Rebouças Advogados"
              priority
            />
          </Link>
          <div className="mobile-actions">
            <PresentationToggle />
            <ThemeToggle />
          </div>
        </header>

        <div className="presentation-header">
          <span>{currentRoute.index}</span>
          <strong>{currentRoute.section}</strong>
          <PresentationControls compact />
        </div>

        <div className="content-stage">{children}</div>
      </main>

      <nav className="bottom-nav" aria-label="Navegação mobile">
        {routes.map((route) => {
          const Icon = route.icon;
          return (
            <Link
              key={route.href}
              className="bottom-link"
              data-active={route.href === currentRoute.href ? "true" : "false"}
              href={route.href}
              title={route.section}
            >
              <Icon size={18} aria-hidden="true" />
              <span>{route.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

function ThemeController({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}

const ThemeContext = createContext<{
  theme: Theme;
  setTheme: React.Dispatch<React.SetStateAction<Theme>>;
} | null>(null);

function ThemeToggle() {
  const context = useContext(ThemeContext);
  if (!context) return null;

  const isDark = context.theme === "dark";
  const Icon = isDark ? Sun : Moon;

  return (
    <button
      type="button"
      className="icon-button"
      onClick={() => context.setTheme(isDark ? "light" : "dark")}
      aria-label={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
      title={isDark ? "Ativar modo claro" : "Ativar modo escuro"}
    >
      <Icon size={18} aria-hidden="true" />
    </button>
  );
}

function PresentationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPresentationMode, setIsPresentationMode] = useState(getStoredPresentationMode);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    window.localStorage.setItem(PRESENTATION_STORAGE_KEY, isPresentationMode ? "on" : "off");
  }, [isPresentationMode]);

  const goNext = useCallback(() => {
    router.push(getNextRoute(pathname).href);
  }, [pathname, router]);

  const goPrevious = useCallback(() => {
    router.push(getPreviousRoute(pathname).href);
  }, [pathname, router]);

  useEffect(() => {
    if (!isPresentationMode || isPaused) return;
    const timer = window.setInterval(goNext, PRESENTATION_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [goNext, isPaused, isPresentationMode]);

  useEffect(() => {
    if (!isPresentationMode) return;

    function handleKeyDown(event: KeyboardEvent) {
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName;
      const isTyping =
        target?.isContentEditable ||
        tagName === "INPUT" ||
        tagName === "SELECT" ||
        tagName === "TEXTAREA";

      if (isTyping) return;

      if (event.key === "ArrowRight" || event.key === "PageDown") {
        event.preventDefault();
        goNext();
      }
      if (event.key === "ArrowLeft" || event.key === "PageUp") {
        event.preventDefault();
        goPrevious();
      }
      if (event.key === " ") {
        event.preventDefault();
        setIsPaused((current) => !current);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        setIsPresentationMode(false);
        setIsPaused(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrevious, isPresentationMode]);

  const value = useMemo(
    () => ({
      isPresentationMode,
      isPaused,
      togglePresentationMode: () => {
        setIsPresentationMode((current) => !current);
        setIsPaused(false);
      },
      exitPresentationMode: () => {
        setIsPresentationMode(false);
        setIsPaused(false);
      },
      togglePaused: () => setIsPaused((current) => !current),
      goNext,
      goPrevious,
    }),
    [goNext, goPrevious, isPaused, isPresentationMode],
  );

  return <PresentationContext.Provider value={value}>{children}</PresentationContext.Provider>;
}

function PresentationToggle() {
  const { isPresentationMode, togglePresentationMode } = usePresentation();

  return (
    <button
      type="button"
      className="icon-button"
      data-active={isPresentationMode ? "true" : "false"}
      onClick={togglePresentationMode}
      aria-label={isPresentationMode ? "Sair do modo apresentação" : "Entrar no modo apresentação"}
      title={isPresentationMode ? "Sair do modo apresentação" : "Entrar no modo apresentação"}
    >
      <Maximize2 size={18} aria-hidden="true" />
    </button>
  );
}

function PresentationControls({ compact = false }: { compact?: boolean }) {
  const { isPresentationMode, isPaused, togglePaused, goNext, goPrevious, exitPresentationMode } =
    usePresentation();

  if (!isPresentationMode) return null;

  return (
    <div className="presentation-controls" data-compact={compact ? "true" : "false"}>
      <button type="button" className="icon-button" onClick={goPrevious} aria-label="Tela anterior">
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <button
        type="button"
        className="icon-button"
        onClick={togglePaused}
        aria-label={isPaused ? "Retomar apresentação" : "Pausar apresentação"}
      >
        {isPaused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      </button>
      <button type="button" className="icon-button" onClick={goNext} aria-label="Próxima tela">
        <ChevronRight size={18} aria-hidden="true" />
      </button>
      <button type="button" className="icon-button" onClick={exitPresentationMode} aria-label="Sair">
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

function AutoRefresh() {
  const router = useRouter();

  useEffect(() => {
    const timer = window.setInterval(() => {
      router.refresh();
    }, REFRESH_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [router]);

  return null;
}

export function ManualRefreshButton() {
  const router = useRouter();

  return (
    <button type="button" className="quiet-button" onClick={() => router.refresh()}>
      <RefreshCw size={16} aria-hidden="true" />
      Atualizar
    </button>
  );
}

export function usePresentation() {
  const context = useContext(PresentationContext);
  if (!context) {
    throw new Error("usePresentation must be used inside PresentationProvider");
  }
  return context;
}

function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  const urlTheme = new URLSearchParams(window.location.search).get("theme");
  if (urlTheme === "light" || urlTheme === "dark") return urlTheme;
  const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
  return stored === "light" || stored === "dark" ? stored : "dark";
}

function getStoredPresentationMode(): boolean {
  if (typeof window === "undefined") return false;
  const params = new URLSearchParams(window.location.search);
  if (params.get("presentation") === "1" || params.get("present") === "1") return true;
  return window.localStorage.getItem(PRESENTATION_STORAGE_KEY) === "on";
}
