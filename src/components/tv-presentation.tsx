"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Cake,
  CheckCircle2,
  Clock,
  Gavel,
  Landmark,
  Pause,
  Play,
  Quote as QuoteIcon,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { TvPresentationData } from "@/src/lib/tv-data";
import type { Audiencia, Tarefa } from "@/src/types";

interface TvPresentationProps {
  data: TvPresentationData;
  initialSlideIndex?: number;
}

const SLIDE_DURATION_SECONDS = 15;
const DATA_REFRESH_SECONDS = 60;

export const SLIDES = [
  { index: 0, id: "processos", path: "/", label: "Processos", icon: Scale },
  { index: 1, id: "audiencias", path: "/audiencias", label: "Audiências", icon: Gavel },
  { index: 2, id: "responsaveis", path: "/responsaveis", label: "Por Responsável", icon: Users },
  { index: 3, id: "aniversariantes", path: "/aniversariantes", label: "Felicitações", icon: Cake },
  { index: 4, id: "institucional", path: "/institucional", label: "Institucional", icon: Landmark },
] as const;

export function TvPresentation({ data, initialSlideIndex = 0 }: TvPresentationProps) {
  const router = useRouter();

  // Estado do slide ativo
  const [slideIndex, setSlideIndex] = useState(initialSlideIndex);
  const [isPaused, setIsPaused] = useState(false);
  const [progress, setProgress] = useState(0); // 0 a 100%
  const slideIndexRef = useRef(initialSlideIndex);
  const progressRef = useRef(0);

  // Relógio em tempo real
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => {
    const clockTimer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(clockTimer);
  }, []);

  // Sincronização periódica da API
  const [lastSync, setLastSync] = useState<Date>(() => new Date());
  useEffect(() => {
    const refreshTimer = setInterval(() => {
      router.refresh();
      setLastSync(new Date());
    }, DATA_REFRESH_SECONDS * 1000);
    return () => clearInterval(refreshTimer);
  }, [router]);

  // Transição periódica de slides (a cada 15 segundos)
  const goToSlide = useCallback((index: number) => {
    const nextIndex = (index + SLIDES.length) % SLIDES.length;
    slideIndexRef.current = nextIndex;
    progressRef.current = 0;
    setSlideIndex(nextIndex);
    setProgress(0);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", SLIDES[nextIndex].path);
    }
  }, []);

  const goNext = useCallback(() => {
    goToSlide(slideIndexRef.current + 1);
  }, [goToSlide]);

  const goPrev = useCallback(() => {
    goToSlide(slideIndexRef.current - 1);
  }, [goToSlide]);

  useEffect(() => {
    if (isPaused) return;

    const intervalMs = 100;
    const step = 100 / (SLIDE_DURATION_SECONDS * (1000 / intervalMs));

    const progressTimer = setInterval(() => {
      const nextProgress = progressRef.current + step;
      if (nextProgress >= 100) {
        goNext();
        return;
      }

      progressRef.current = nextProgress;
      setProgress(nextProgress);
    }, intervalMs);

    return () => clearInterval(progressTimer);
  }, [goNext, isPaused]);

  // Atalhos de teclado (opcionais, caso alguém use passador de slides / teclado)
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "ArrowRight" || e.key === "PageDown") {
        e.preventDefault();
        goNext();
      } else if (e.key === "ArrowLeft" || e.key === "PageUp") {
        e.preventDefault();
        goPrev();
      } else if (e.key === " ") {
        e.preventDefault();
        setIsPaused((prev) => !prev);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev]);

  const formattedTime = now
    ? now.toLocaleTimeString("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      })
    : "--:--:--";

  const formattedDate = useMemo(() => {
    if (!now) return "Carregando data...";
    const weekday = now.toLocaleDateString("pt-BR", { weekday: "long" });
    const day = now.toLocaleDateString("pt-BR", { day: "2-digit" });
    const month = now.toLocaleDateString("pt-BR", { month: "long" });
    const year = now.getFullYear();
    const capitalizedWeekday = weekday.charAt(0).toUpperCase() + weekday.slice(1);
    return `${capitalizedWeekday}, ${day} de ${month} de ${year}`;
  }, [now]);

  const greeting = useMemo(() => {
    if (!now) return "Barros, Mariz e Rebouças Advogados";
    const hour = now.getHours();
    if (hour < 12) return "Bom dia";
    if (hour < 18) return "Boa tarde";
    return "Boa noite";
  }, [now]);

  const currentSlide = SLIDES[slideIndex];
  const secondsLeft = Math.max(1, Math.ceil(SLIDE_DURATION_SECONDS * (1 - progress / 100)));

  return (
    <div className="tv-stage">
      {/* 1. TOPO: Identidade BMR, Seletor de Slides, Status e Relógio */}
      <header className="tv-header">
        <div className="tv-brand-block">
          <div className="tv-logo-wrapper">
            <Image
              src="/bmr-logo.png"
              width={150}
              height={60}
              alt="Barros, Mariz e Rebouças Advogados"
              priority
              className="tv-logo"
            />
          </div>
          <div className="tv-brand-titles">
            <h1 className="tv-office-name">BARROS, MARIZ E REBOUÇAS ADVOGADOS</h1>
            <p className="tv-office-subtitle">
              {greeting} · Painel Operacional em Tempo Real
            </p>
          </div>
        </div>

        {/* Indicador dos Slides (Pílulas de Navegação Autônoma) */}
        <div className="tv-slides-nav">
          {SLIDES.map((slide) => {
            const Icon = slide.icon;
            const isActive = slide.index === slideIndex;
            return (
              <div
                key={slide.id}
                className={`tv-slide-tab ${isActive ? "tv-slide-tab-active" : ""}`}
                onClick={() => goToSlide(slide.index)}
              >
                <Icon size={14} />
                <span>{slide.label}</span>
              </div>
            );
          })}
        </div>

        <div className="tv-clock-block">
          <div className="tv-clock-time">{formattedTime}</div>
          <div className="tv-clock-date">{formattedDate}</div>
        </div>
      </header>

      {/* Barra de Progresso da Rotação de Slides */}
      <div className="tv-progress-container" aria-hidden="true">
        <div className="tv-progress-bar" style={{ width: `${progress}%` }} />
      </div>

      {/* 2. ÁREA CENTRAL DO SLIDE ATIVO */}
      <main className="tv-slide-viewport">
        {slideIndex === 0 && <SlideProcessos data={data} />}
        {slideIndex === 1 && <SlideAudiencias data={data} />}
        {slideIndex === 2 && <SlideResponsaveis data={data} />}
        {slideIndex === 3 && <SlideAniversariantes data={data} />}
        {slideIndex === 4 && <SlideInstitucional data={data} />}
      </main>

      {/* 3. RODAPÉ INSTITUCIONAL */}
      <footer className="tv-footer">
        <div className="tv-footer-left">
          <span className="tv-footer-dot" />
          <span>BMR Advogados · Painel de Gestão Jurídica Operacional</span>
        </div>

        <div className="tv-footer-center">
          <span className="tv-slide-current-info">
            Slide {slideIndex + 1} de {SLIDES.length} · <strong>{currentSlide.label}</strong>
          </span>
        </div>

        <div className="tv-footer-right">
          <button
            type="button"
            className="tv-pause-button"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-pressed={isPaused}
            title={isPaused ? "Retomar rotação automática" : "Pausar no slide atual"}
          >
            {isPaused ? <Play size={13} /> : <Pause size={13} />}
            {isPaused ? "Retomar" : "Pausar"}
          </button>
          <span className="tv-sync-label">
            Auto-sincronizado às{" "}
            {lastSync.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </span>
          <span className="tv-sync-countdown">
            {isPaused ? "(Pausado)" : `(próximo slide em ${secondsLeft}s)`}
          </span>
        </div>
      </footer>
    </div>
  );
}

/* =========================================================================
   SLIDE 0: PROCESSOS (PROCESSOS, MOVIMENTADOS, PARADOS, INCOMPLETOS)
   ========================================================================= */
function SlideProcessos({ data }: { data: TvPresentationData }) {
  const metricas = data.indicadores.data;
  const processos = data.processos.data
    .filter((processo) => processo.ultimaModificacaoTimestamp)
    .sort(
      (a, b) =>
        (b.ultimaModificacaoTimestamp ?? Number.NEGATIVE_INFINITY) -
        (a.ultimaModificacaoTimestamp ?? Number.NEGATIVE_INFINITY),
    )
    .slice(0, 4);

  return (
    <div className="tv-slide-page tv-slide-processos">
      <div className="tv-page-headline">
        <div className="tv-headline-left">
          <h2>Processos e Indicadores</h2>
        </div>
        <div className="tv-headline-right">
          <span className="tv-counter-badge">
            {metricas.find((m) => m.id === "processos")?.value.toLocaleString("pt-BR") ?? 0} processos monitorados
          </span>
        </div>
      </div>

      {/* 4 KPIs GRANDES E DESTACADOS */}
      <div className="tv-kpis-large">
        {metricas.map((m) => (
          <div key={m.id} className="tv-kpi-card-large" data-accent={m.accent}>
            <div className="tv-kpi-top">
              <span className="tv-kpi-title-large">{m.title}</span>
            </div>
            <div className="tv-kpi-value-large">{m.value.toLocaleString("pt-BR")}</div>
            <div className="tv-kpi-detail-large">{m.description}</div>
          </div>
        ))}
      </div>

      {/* LISTA RESUMIDA DOS PROCESSOS RECENTES DA CARTEIRA */}
      <div className="tv-subcard-panel">
        <div className="tv-subcard-header">
          <div>
            <h3>Últimas atualizações processuais</h3>
            <p>Ordenado por data de última modificação</p>
          </div>
          <span className="tv-tag-soft">{processos.length} processos</span>
        </div>
        {processos.length > 0 ? (
          <div className="tv-process-grid">
            {processos.map((p) => (
              <div key={p.codigoProcesso} className="tv-process-card">
                <div className="tv-process-primary">
                  <div className="tv-process-client">{formatCleanName(p.cliente)}</div>
                  <div className="tv-process-subject">{p.assunto}</div>
                </div>
                <div className="tv-process-meta">
                  <span className="tv-process-number">{p.numeroProcesso}</span>
                  <span className={`tv-status-badge status-${p.status.toLowerCase()}`}>{p.status}</span>
                  <span className="tv-process-updated">Atualizado em {p.ultimaModificacao}</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="tv-processes-empty">Nenhum processo possui data de última modificação informada.</p>
        )}
      </div>
    </div>
  );
}

/* =========================================================================
   SLIDE 1: AUDIÊNCIAS DE HOJE
   ========================================================================= */
function SlideAudiencias({ data }: { data: TvPresentationData }) {
  const audiencias = getTodayHearings(data.audiencias.data);

  return (
    <div className="tv-slide-page tv-slide-audiencias">
      <div className="tv-page-headline">
        <div className="tv-headline-left">
          <Gavel size={22} className="text-accent" />
          <h2>Pauta de Audiências de Hoje</h2>
        </div>
        <div className="tv-headline-right">
          <span className="tv-counter-badge">
            {audiencias.length} {audiencias.length === 1 ? "audiência agendada" : "audiências agendadas"}
          </span>
        </div>
      </div>

      {audiencias.length === 0 ? (
        <div className="tv-full-empty">
          <CheckCircle2 size={48} className="text-emerald-400" />
          <h3>Nenhuma audiência na pauta de hoje</h3>
          <p>Todos os atos e sessões judiciais estão devidamente cumpridos.</p>
        </div>
      ) : (
        <div className="tv-hearings-list">
          {audiencias.map((h) => (
            <article key={h.id} className="tv-hearing-row">
              <div className="tv-hearing-time" aria-label={`Horário: ${extractTime(h.time)}`}>
                <Clock size={18} aria-hidden="true" />
                <time>{extractTime(h.time)}</time>
              </div>

              <div className="tv-hearing-primary">
                <h3>{formatCleanName(h.client)}</h3>
                <p>{formatCleanName(h.type)}</p>
              </div>

              <div className="tv-hearing-process">
                <span className="tv-hearing-label">Processo</span>
                <strong>{h.processNumber}</strong>
              </div>

              <div className="tv-hearing-court-block">
                <span className="tv-hearing-label">Local</span>
                <strong>{h.court && h.court !== "Órgão não informado" ? h.court : h.location || "A confirmar"}</strong>
              </div>

              <div className="tv-hearing-end">
                <span className={`tv-format-pill ${h.format === "Virtual" ? "format-virtual" : "format-presencial"}`}>
                  {h.format}
                </span>
                {h.lawyer && h.lawyer !== "Responsável não informado" && (
                  <span className="tv-hearing-owner">
                    <Users size={15} aria-hidden="true" />
                    {formatCleanName(h.lawyer)}
                  </span>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   SLIDE 2: TAREFAS SEPARADAS POR RESPONSÁVEL
   ========================================================================= */
function SlideResponsaveis({ data }: { data: TvPresentationData }) {
  // Combina tarefas de hoje e pendências para visão ampla da equipe
  const allTasks = useMemo(() => {
    return data.tarefasHoje.data.length > 0 ? data.tarefasHoje.data : data.tarefasPendentes.data;
  }, [data.tarefasHoje.data, data.tarefasPendentes.data]);

  const groups = useMemo(() => groupTasksByOwner(allTasks), [allTasks]);

  return (
    <div className="tv-slide-page tv-slide-responsaveis">
      <div className="tv-page-headline">
        <div className="tv-headline-left">
          <Users size={22} className="text-accent" />
          <h2>Distribuição de Tarefas por Responsável</h2>
        </div>
        <div className="tv-headline-right">
          <span className="tv-counter-badge">
            {groups.length} responsáveis · {allTasks.length} tarefas
          </span>
        </div>
      </div>

      {groups.length === 0 ? (
        <div className="tv-full-empty">
          <CheckCircle2 size={48} className="text-emerald-400" />
          <h3>Sem tarefas atribuídas para hoje</h3>
          <p>Acompanhamento de prazos e atividades regularizado.</p>
        </div>
      ) : (
        <div className="tv-owners-columns">
          {groups.slice(0, 4).map(({ owner, tasks }) => (
            <div key={owner} className="tv-owner-column-card">
              <div className="tv-owner-column-header">
                <div className="tv-avatar-circle">{getInitials(owner)}</div>
                <div className="tv-owner-column-meta">
                  <h4>{formatCleanName(owner)}</h4>
                  <span>
                    {tasks.length} {tasks.length === 1 ? "tarefa atribuída" : "tarefas atribuídas"}
                  </span>
                </div>
              </div>

              <div className="tv-owner-tasks-list">
                {tasks.slice(0, 4).map((task) => (
                  <div key={task.id} className="tv-owner-task-row">
                    <div className="tv-owner-task-top">
                      <span className="tv-owner-task-priority">{task.priority}</span>
                      {task.overdueDays > 0 && (
                        <span className="tv-tag-overdue">{task.overdueDays}d</span>
                      )}
                    </div>
                    <div className="tv-owner-task-title">{formatCleanName(task.title)}</div>
                    {task.client && (
                      <div className="tv-owner-task-client">{formatCleanName(task.client)}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* =========================================================================
   SLIDE 4: FELICITAÇÕES DO MÊS
   ========================================================================= */
function SlideAniversariantes({ data }: { data: TvPresentationData }) {
  const aniversariantes = data.aniversariantes;

  return (
    <div className="tv-slide-page tv-slide-aniversariantes">
      <div className="tv-page-headline">
        <div className="tv-headline-left">
          <Cake size={22} className="text-accent" />
          <h2>Felicitações & Aniversariantes do Mês</h2>
        </div>
        <div className="tv-headline-right">
          <span className="tv-counter-badge">Celebrações BMR Advogados</span>
        </div>
      </div>

      <div className="tv-birthdays-showcase">
        <div className="tv-birthdays-grid-large">
          {aniversariantes.map((person) => (
            <div key={person.id} className="tv-birthday-card-large">
              <div className="tv-birthday-avatar-large">{person.initials}</div>
              <div className="tv-birthday-content-large">
                <div className="tv-birthday-date-large">
                  {String(person.day).padStart(2, "0")}/{String(person.month).padStart(2, "0")}
                </div>
                <div className="tv-birthday-name-large">{person.name}</div>
                <div className="tv-birthday-role-large">{person.role}</div>
              </div>
              <div className="tv-birthday-tag">Desejamos Sucesso e Realizações!</div>
            </div>
          ))}
        </div>

        <div className="tv-birthday-quote-panel">
          <div className="tv-panel-gold-icon">
            <Cake size={32} />
          </div>
          <h3>Reconhecimento & Equipe</h3>
          <p>
            “Valorizamos cada profissional que constrói a excelência e a tradição de Barros,
            Mariz e Rebouças Advogados todos os dias.”
          </p>
          <div className="tv-gold-seal">Diretoria BMR Advogados</div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   SLIDE 5: INSTITUCIONAL (MISSÃO, PRINCÍPIOS & VALORES)
   ========================================================================= */
function SlideInstitucional({ data }: { data: TvPresentationData }) {
  const { institucional, frases } = data;
  const quote = frases[0] || { text: "Excelência é a soma de preparo, clareza e presença.", author: "BMR" };

  return (
    <div className="tv-slide-page tv-slide-institucional">
      <div className="tv-page-headline">
        <div className="tv-headline-left">
          <Landmark size={22} className="text-accent" />
          <h2>Identidade Institucional BMR Advogados</h2>
        </div>
        <div className="tv-headline-right">
          <span className="tv-counter-badge">Tradição & Visão Estratégica</span>
        </div>
      </div>

      <div className="tv-institucional-grid">
        {/* MISSÃO */}
        <div className="tv-institucional-card tv-card-mission">
          <div className="tv-inst-header">
            <ShieldCheck size={20} className="text-accent" />
            <h3>Missão</h3>
          </div>
          <p className="tv-mission-text">“{institucional.mission}”</p>
          <div className="tv-principles-box">
            <strong>Princípios Operacionais:</strong>
            <p>{institucional.principles}</p>
          </div>
        </div>

        {/* VALORES */}
        <div className="tv-institucional-card tv-card-values">
          <div className="tv-inst-header">
            <Scale size={20} className="text-accent" />
            <h3>Pilares & Valores Fundamentais</h3>
          </div>
          <p className="tv-values-subtitle">
            Diretrizes institucionais que orientam a excelência técnica, ética e foco nos resultados da banca.
          </p>
          <div className="tv-values-grid">
            {institucional.values.map((val) => (
              <div key={val} className="tv-value-tile">
                <span className="tv-value-dot" />
                <span className="tv-value-name">{val}</span>
              </div>
            ))}
          </div>
          <div className="tv-values-footer">
            <span>Compromisso inegociável com a integridade e segurança jurídica.</span>
          </div>
        </div>

        {/* CITAÇÃO / EXCELÊNCIA */}
        <div className="tv-institucional-card tv-card-quote">
          <div className="tv-inst-header">
            <QuoteIcon size={20} className="text-accent" />
            <h3>Compromisso Técnico</h3>
          </div>
          <blockquote className="tv-inst-quote">
            <p>“{quote.text}”</p>
            <footer>— {quote.author}</footer>
          </blockquote>
          <div className="tv-inst-pills">
            {institucional.cards.map((c) => (
              <div key={c.id} className="tv-card-snippet">
                <strong>{c.title}</strong>
                <span>{c.body}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* =========================================================================
   HELPERS
   ========================================================================= */
function extractTime(timeStr: string): string {
  if (!timeStr || timeStr === "--:--") return "--:--";
  if (timeStr.includes(" ")) {
    const parts = timeStr.split(" ");
    return parts[1] || parts[0];
  }
  if (timeStr.includes("/")) {
    return "Pauta do dia";
  }
  return timeStr;
}

function getTodayHearings(audiencias: Audiencia[]): Audiencia[] {
  const today = new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "America/Fortaleza",
  }).format(new Date());

  return audiencias
    .filter((hearing) => hearing.time.startsWith(today))
    .sort((a, b) => hearingTimeValue(a.time) - hearingTimeValue(b.time));
}

function hearingTimeValue(time: string): number {
  const match = time.match(/(?:^|\s)(\d{1,2}):(\d{2})(?:\s|$)/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  return Number(match[1]) * 60 + Number(match[2]);
}

const LOWERCASE_WORDS = new Set(["de", "da", "do", "das", "dos", "e", "em"]);

function formatCleanName(text: string): string {
  if (!text) return "";
  if (text !== text.toUpperCase()) return text;

  return text
    .toLowerCase()
    .split(" ")
    .map((word, index) => {
      if (index > 0 && LOWERCASE_WORDS.has(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");
}

function getInitials(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function groupTasksByOwner(tarefas: Tarefa[]): { owner: string; tasks: Tarefa[] }[] {
  const map = new Map<string, Tarefa[]>();
  for (const t of tarefas) {
    const owners = t.owners && t.owners.length > 0 ? t.owners : [t.owner || "Não atribuído"];
    for (const owner of owners) {
      if (!map.has(owner)) map.set(owner, []);
      map.get(owner)!.push(t);
    }
  }
  return Array.from(map.entries())
    .map(([owner, tasks]) => ({ owner, tasks }))
    .sort((a, b) => b.tasks.length - a.tasks.length);
}
