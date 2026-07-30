"use client";

import {
  ChevronLeft,
  ChevronRight,
  MonitorPlay,
  Pause,
  Play,
  X,
} from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { getNextRoute, getPreviousRoute, getRouteByPath } from "@/src/lib/navigation";

const STORAGE_KEY = "bmr-dashboard:presentation";
const DEFAULT_INTERVAL_MS = 12_000;

interface PresentationContextValue {
  currentSection: string;
  isPresentationMode: boolean;
  isPaused: boolean;
  togglePresentationMode: () => void;
  exitPresentationMode: () => void;
  togglePaused: () => void;
  goNext: () => void;
  goPrevious: () => void;
}

const PresentationContext = createContext<PresentationContextValue | null>(null);

function cx(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

export function PresentationProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [isPresentationMode, setIsPresentationMode] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [hasLoadedPreference, setHasLoadedPreference] = useState(false);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      setIsPresentationMode(window.localStorage.getItem(STORAGE_KEY) === "on");
      setHasLoadedPreference(true);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  useEffect(() => {
    if (!hasLoadedPreference) return;
    window.localStorage.setItem(STORAGE_KEY, isPresentationMode ? "on" : "off");
  }, [hasLoadedPreference, isPresentationMode]);

  const goNext = useCallback(() => {
    router.push(getNextRoute(pathname).href);
  }, [pathname, router]);

  const goPrevious = useCallback(() => {
    router.push(getPreviousRoute(pathname).href);
  }, [pathname, router]);

  useEffect(() => {
    if (!isPresentationMode || isPaused) return;

    const timer = window.setInterval(goNext, DEFAULT_INTERVAL_MS);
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

  const value = useMemo<PresentationContextValue>(
    () => ({
      currentSection: getRouteByPath(pathname).section,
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
    [goNext, goPrevious, isPaused, isPresentationMode, pathname],
  );

  return (
    <PresentationContext.Provider value={value}>
      {children}
    </PresentationContext.Provider>
  );
}

export function PresentationFrame({ children }: { children: React.ReactNode }) {
  const { isPresentationMode } = usePresentation();

  return (
    <div
      className={cx(
        "min-h-screen bg-ink text-paper",
        isPresentationMode && "min-h-[100svh]",
      )}
    >
      {children}
    </div>
  );
}

export function PresentationNav({ children }: { children: React.ReactNode }) {
  const { isPresentationMode } = usePresentation();
  if (isPresentationMode) return null;
  return children;
}

export function PresentationSlide({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className="mx-auto w-full max-w-[112rem] animate-[fadeIn_420ms_ease-out]">
      {children}
    </div>
  );
}

export function PresentationControls({ compact = false }: { compact?: boolean }) {
  const {
    isPresentationMode,
    isPaused,
    togglePaused,
    goNext,
    goPrevious,
    exitPresentationMode,
  } = usePresentation();

  if (!isPresentationMode) return null;

  const buttonClass = cx(
    "grid place-items-center border border-line bg-panel-soft text-paper transition hover:border-gold hover:text-gold",
    compact ? "h-9 w-9" : "h-11 w-11",
  );

  return (
    <div className="flex items-center gap-2" aria-label="Controles de apresentação">
      <button className={buttonClass} type="button" onClick={goPrevious} aria-label="Tela anterior">
        <ChevronLeft size={18} aria-hidden="true" />
      </button>
      <button
        className={buttonClass}
        type="button"
        onClick={togglePaused}
        aria-label={isPaused ? "Retomar apresentação" : "Pausar apresentação"}
      >
        {isPaused ? <Play size={18} aria-hidden="true" /> : <Pause size={18} aria-hidden="true" />}
      </button>
      <button className={buttonClass} type="button" onClick={goNext} aria-label="Próxima tela">
        <ChevronRight size={18} aria-hidden="true" />
      </button>
      <button
        className={buttonClass}
        type="button"
        onClick={exitPresentationMode}
        aria-label="Sair do modo apresentação"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}

export function PresentationToggle() {
  const { currentSection, isPresentationMode, togglePresentationMode } = usePresentation();

  return (
    <button
      type="button"
      className={cx(
        "inline-flex min-h-11 items-center gap-2 border px-4 text-sm font-semibold uppercase tracking-[0.08em] transition",
        isPresentationMode
          ? "border-gold bg-gold/10 text-gold"
          : "border-line bg-panel-soft text-paper hover:border-gold hover:text-gold",
      )}
      onClick={togglePresentationMode}
      aria-label={isPresentationMode ? "Sair do modo apresentação" : "Entrar no modo apresentação"}
      title={isPresentationMode ? `Apresentando ${currentSection}` : "Apresentar telas principais"}
    >
      <MonitorPlay size={18} aria-hidden="true" />
      <span className="hidden sm:inline">{isPresentationMode ? "Manual" : "Apresentar"}</span>
    </button>
  );
}

function usePresentation() {
  const context = useContext(PresentationContext);

  if (!context) {
    throw new Error("usePresentation must be used inside PresentationProvider");
  }

  return context;
}
