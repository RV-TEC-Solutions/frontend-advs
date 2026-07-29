import Link from "next/link";
import Image from "next/image";
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CircleDot,
  Clock,
  FileSearch,
  FileText,
  RefreshCw,
  Scale,
  Sparkles,
  UserRound,
} from "lucide-react";
import type {
  Aniversariante,
  Audiencia,
  ConteudoInstitucional,
  Frase,
  MetricaDashboard,
  ProcessoDetalhe,
  ProcessoResumo,
  ProcessoStatus,
  Tarefa,
} from "@/src/types";
import { MainNav } from "@/src/components/nav";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-transparent text-paper">
      <header className="sticky top-0 z-30 border-b border-line/80 bg-ink/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-[104rem] flex-col gap-4 px-5 py-4 md:flex-row md:items-center md:justify-between md:px-8">
          <Link
            href="/"
            className="flex w-fit items-center gap-3"
            aria-label="Barros, Mariz e Rebouças Advogados — Página inicial"
          >
            <Image
              src="/logo-escritorio.png"
              alt="Barros, Mariz e Rebouças Advogados"
              width={159}
              height={64}
              priority
              className="h-10 w-auto object-contain brightness-0 invert md:h-11"
            />
            <span className="hidden h-8 w-px bg-line lg:block" aria-hidden="true" />
            <span className="hidden text-xs font-medium uppercase tracking-[0.22em] text-quiet lg:block">
              Painel Jurídico
            </span>
          </Link>
          <MainNav />
        </div>
      </header>
      <main className="flex-1 px-5 py-8 md:px-8 md:py-10 lg:px-12 xl:px-16">
        <div className="mx-auto w-full max-w-[104rem] animate-[fadeIn_420ms_ease-out]">
          {children}
        </div>
      </main>
      <footer className="border-t border-line/70 bg-ink/60 px-5 py-6 md:px-8">
        <div className="mx-auto flex max-w-[104rem] flex-col gap-2 text-xs text-quiet md:flex-row md:items-center md:justify-between">
          <p>Barros, Mariz e Rebouças Advogados</p>
          <p className="text-quiet/80">Painel institucional interno · uso restrito</p>
        </div>
      </footer>
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  aside,
  demo,
  children,
}: {
  eyebrow: string;
  title: string;
  aside?: string;
  demo?: boolean;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-col gap-6 border-b border-line/70 pb-8 md:mb-12 md:flex-row md:items-end md:justify-between">
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <SectionLabel>{eyebrow}</SectionLabel>
          {demo && <DemoBadge />}
        </div>
        <h1 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-paper text-balance md:text-5xl lg:text-6xl">
          {title}
        </h1>
        {children && (
          <div className="mt-4 max-w-3xl text-base leading-7 text-muted text-pretty">
            {children}
          </div>
        )}
      </div>
      {aside && (
        <p className="font-serif text-2xl italic text-gold md:text-3xl">{aside}</p>
      )}
    </div>
  );
}

export function SectionLabel({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <p
      className={cn(
        "inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.22em] text-gold",
        className,
      )}
    >
      <span className="h-px w-6 bg-gold/60" aria-hidden="true" />
      {children}
    </p>
  );
}

export function DemoBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber/40 bg-amber/10 px-3 py-1 text-[0.66rem] font-semibold uppercase tracking-[0.14em] text-amber">
      <CircleDot size={11} aria-hidden="true" />
      Dados de demonstração
    </span>
  );
}

export function Panel({
  title,
  eyebrow,
  href,
  demo,
  children,
}: {
  title: string;
  eyebrow: string;
  href?: string;
  demo?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line/80 bg-panel/80 p-5 shadow-[0_18px_50px_-30px_rgba(0,0,0,0.9)] md:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <SectionLabel>{eyebrow}</SectionLabel>
            {demo && <DemoBadge />}
          </div>
          <h2 className="mt-3 font-serif text-2xl font-bold text-paper md:text-3xl">
            {title}
          </h2>
        </div>
        {href && (
          <Link
            href={href}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-line px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold transition hover:border-gold hover:bg-gold/10"
          >
            Ver tudo <ArrowRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
      {children}
    </section>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="grid min-h-56 place-items-center rounded-xl border border-dashed border-line bg-panel/50 p-8 text-center">
      <div>
        <div className="mx-auto mb-4 grid size-12 place-items-center rounded-full border border-line bg-panel-soft">
          <FileSearch className="text-gold" size={22} aria-hidden="true" />
        </div>
        <h2 className="font-serif text-2xl italic text-paper">{title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">{description}</p>
      </div>
    </div>
  );
}

export function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div className="mb-5 flex items-start gap-3 rounded-lg border border-coral/50 bg-coral/10 p-4 text-sm leading-6 text-muted">
      <AlertTriangle className="mt-0.5 shrink-0 text-coral" size={18} aria-hidden="true" />
      <p>{message}</p>
    </div>
  );
}

export function StatusBadge({
  children,
  tone = "neutral",
}: {
  children: React.ReactNode;
  tone?: "gold" | "amber" | "coral" | "neutral";
}) {
  const toneClass = {
    gold: "border-gold/45 bg-gold/10 text-gold",
    amber: "border-amber/45 bg-amber/10 text-amber",
    coral: "border-coral/45 bg-coral/10 text-coral",
    neutral: "border-line bg-panel-soft text-muted",
  };

  return (
    <span
      className={cn(
        "inline-flex min-h-8 items-center justify-center rounded-full border px-3 text-[0.68rem] font-semibold uppercase tracking-[0.12em]",
        toneClass[tone],
      )}
    >
      {children}
    </span>
  );
}

export function FilterButton({
  active,
  children,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-full border px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition",
        active
          ? "border-gold bg-gold/15 text-gold"
          : "border-line bg-panel text-quiet hover:border-gold/60 hover:text-paper",
      )}
    >
      {children}
    </button>
  );
}

const metricIcon = {
  gold: Scale,
  amber: Activity,
  coral: AlertTriangle,
  neutral: FileText,
} as const;

export function MetricCard({ metric }: { metric: MetricaDashboard }) {
  const accentBar = {
    gold: "bg-gold",
    amber: "bg-amber",
    coral: "bg-coral",
    neutral: "bg-line",
  };
  const accentText = {
    gold: "text-gold",
    amber: "text-amber",
    coral: "text-coral",
    neutral: "text-paper",
  };
  const accentChip = {
    gold: "border-gold/40 bg-gold/10 text-gold",
    amber: "border-amber/40 bg-amber/10 text-amber",
    coral: "border-coral/40 bg-coral/10 text-coral",
    neutral: "border-line bg-panel-soft text-muted",
  };
  const Icon = metricIcon[metric.accent];

  return (
    <Link
      href={metric.href}
      className="group relative flex min-h-44 flex-col justify-between overflow-hidden rounded-xl border border-line/80 bg-panel/80 p-5 transition hover:-translate-y-1 hover:border-gold/50 hover:shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]"
    >
      <span
        className={cn("absolute inset-x-0 top-0 h-1", accentBar[metric.accent])}
        aria-hidden="true"
      />
      <div className="flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-quiet">
          {metric.title}
        </p>
        <span
          className={cn(
            "grid size-9 place-items-center rounded-lg border",
            accentChip[metric.accent],
          )}
        >
          <Icon size={17} aria-hidden="true" />
        </span>
      </div>
      <p className={cn("font-serif text-6xl font-bold leading-none", accentText[metric.accent])}>
        {metric.value.toString().padStart(2, "0")}
      </p>
      <div className="flex items-end justify-between gap-2">
        <p className="text-sm font-medium text-muted">{metric.description}</p>
        <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-quiet transition group-hover:text-gold">
          {metric.detail}
          <ArrowRight size={12} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function CompactHearing({ hearing }: { hearing: Audiencia }) {
  return (
    <article className="flex items-start gap-4 border-t border-line/70 py-4 first:border-t-0 first:pt-0">
      <div className="grid w-16 shrink-0 place-items-center rounded-lg border border-line bg-panel-soft py-2">
        <Clock size={13} className="mb-0.5 text-gold" aria-hidden="true" />
        <span className="font-serif text-lg font-bold text-paper">{hearing.time}</span>
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="truncate font-semibold text-paper">Processo nº {hearing.processNumber}</h3>
        <p className="mt-1 text-sm leading-6 text-muted">
          {hearing.court} · {hearing.lawyer}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge tone={hearing.format === "Virtual" ? "amber" : "gold"}>
            {hearing.format}
          </StatusBadge>
          <StatusBadge>{hearing.status}</StatusBadge>
        </div>
      </div>
    </article>
  );
}

export function TaskPortraitCard({ task }: { task: Tarefa }) {
  return (
    <article className="flex min-h-64 flex-col justify-between rounded-xl border border-line/80 bg-panel-soft/70 p-5">
      <div className="flex items-center gap-3">
        <span className="grid size-11 place-items-center rounded-lg border border-coral/40 bg-coral/10">
          <AlertTriangle size={18} className="text-coral" aria-hidden="true" />
        </span>
        <div>
          <p className="font-serif text-3xl font-bold leading-none text-coral">
            {task.overdueDays}
            <span className="text-xl">d</span>
          </p>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.16em] text-quiet">
            Em atraso
          </p>
        </div>
      </div>
      <div className="mt-4">
        <h3 className="font-serif text-xl font-bold leading-snug text-paper text-balance">
          {task.title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted">
          {task.owner} · {task.category}
        </p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        <StatusBadge tone={task.priority.includes("Cr") ? "coral" : "amber"}>
          {task.priority}
        </StatusBadge>
        <StatusBadge>{task.status}</StatusBadge>
      </div>
    </article>
  );
}

export function TaskItem({
  task,
  onComplete,
  onReassign,
  onDetails,
}: {
  task: Tarefa;
  onComplete: (id: string) => void;
  onReassign: (id: string) => void;
  onDetails: (task: Tarefa) => void;
}) {
  const done = task.status === "Concluída";

  return (
    <article
      className={cn(
        "grid gap-5 rounded-xl border bg-panel p-5 transition md:grid-cols-[7rem_1fr_auto] md:items-center",
        done ? "border-gold/40 bg-gold/[0.06]" : "border-line/80",
      )}
    >
      <div className="flex items-center gap-3 md:flex-col md:items-start md:gap-1">
        <p className="font-serif text-4xl font-bold leading-none text-coral">
          {task.overdueDays}
          <span className="text-xl">d</span>
        </p>
        <p className="text-[0.68rem] uppercase tracking-[0.18em] text-quiet">Atraso</p>
      </div>
      <div>
        <h2 className="font-serif text-xl font-bold text-paper">{task.title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {task.owner} · {task.category} · Prazo {task.expectedDate}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge tone={task.priority.includes("Cr") ? "coral" : "amber"}>
            {task.priority}
          </StatusBadge>
          <StatusBadge tone={done ? "gold" : "neutral"}>{task.status}</StatusBadge>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        <ActionButton onClick={() => onDetails(task)}>Detalhes</ActionButton>
        <ActionButton onClick={() => onReassign(task.id)}>Reatribuir</ActionButton>
        <ActionButton tone="gold" onClick={() => onComplete(task.id)}>
          Concluir
        </ActionButton>
      </div>
    </article>
  );
}

export function ProcessRow({ process }: { process: ProcessoResumo }) {
  return (
    <Link
      href={`/processos/${process.codigoProcesso}`}
      className="group grid gap-5 rounded-xl border border-line/70 bg-panel/60 p-5 transition hover:border-gold/50 hover:bg-panel-soft/70 md:grid-cols-[9rem_1fr_16rem] md:items-center"
    >
      <div>
        <p className="font-serif text-2xl font-semibold text-paper md:text-3xl">
          {process.codigoProcesso}
        </p>
        <p className="mt-1 text-[0.68rem] uppercase tracking-[0.2em] text-quiet">
          Código interno
        </p>
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-semibold text-paper">{process.cliente}</h2>
          <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-gold opacity-0 transition group-hover:opacity-100">
            Ver ficha <ArrowRight size={13} aria-hidden="true" />
          </span>
        </div>
        <p className="mt-1.5 text-sm leading-6 text-muted">
          Nº {process.numeroProcesso} · {process.assunto}
        </p>
        <p className="mt-1 text-sm leading-6 text-quiet">
          {process.orgaoJulgador} · {process.tipoOrgaoJulgador}
        </p>
      </div>
      <div className="grid gap-3 md:justify-items-end">
        <div className="flex flex-wrap gap-2 md:justify-end">
          <StatusBadge tone={statusTone(process.status)}>{process.status}</StatusBadge>
          <StatusBadge tone={process.tipo === "Judicial" ? "amber" : "neutral"}>
            {process.tipo}
          </StatusBadge>
        </div>
        <p className="max-w-sm text-sm leading-6 text-muted md:text-right">
          {process.responsaveis.join(", ") || "Responsável não informado"}
        </p>
        {process.ultimaModificacao && (
          <p className="text-[0.68rem] uppercase tracking-[0.14em] text-quiet">
            Atualizado em {process.ultimaModificacao}
          </p>
        )}
      </div>
    </Link>
  );
}

export function DetailShortcut({ process }: { process: ProcessoDetalhe }) {
  return (
    <Link
      href={`/processos/${process.codigoProcesso}`}
      className="mb-8 grid gap-5 rounded-xl border border-gold/40 bg-gold/[0.08] p-5 transition hover:border-gold md:grid-cols-[1fr_auto] md:items-center"
    >
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-gold">
          Ficha detalhada em destaque
        </p>
        <h2 className="mt-3 font-serif text-2xl font-bold text-paper md:text-3xl">
          Processo nº {process.numeroProcesso}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {process.cliente} · {process.assunto}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3 md:justify-end">
        <StatusBadge tone={statusTone(process.situacao)}>{process.situacao}</StatusBadge>
        <span className="inline-flex min-h-9 items-center gap-2 rounded-md border border-gold/50 bg-gold/10 px-4 text-xs font-semibold uppercase tracking-[0.12em] text-gold">
          Abrir ficha <ArrowRight size={14} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function ProcessDetailContent({ process }: { process: ProcessoDetalhe }) {
  return (
    <div className="grid gap-7">
      <div className="flex flex-wrap gap-2">
        <StatusBadge tone={statusTone(process.situacao)}>{process.situacao}</StatusBadge>
        <StatusBadge tone="amber">{process.area}</StatusBadge>
        <StatusBadge>{process.tipoOrgaoJulgador}</StatusBadge>
      </div>

      <div className="grid gap-7 xl:grid-cols-[1.2fr_0.8fr]">
        <InfoPanel title="Dados judiciais">
          <div className="grid gap-x-8 md:grid-cols-2">
            <DataItem label="Cliente" value={process.cliente} />
            <DataItem label="Número" value={process.numeroProcesso} />
            <DataItem label="Assunto" value={process.assunto} />
            <DataItem label="Órgão" value={process.orgao} />
            <DataItem label="Vara" value={process.orgaoJulgador} />
            <DataItem label="Valor da ação" value={process.valorAcao} />
            <DataItem label="Encerramento" value={process.dataEncerramento} />
            <DataItem label="Unidade atual" value={process.unidadeOrganizacionalAtual} />
          </div>
        </InfoPanel>

        <div className="grid gap-7">
          <InfoPanel title="Partes">
            <div className="grid gap-3">
              {process.envolvidos.map((envolvido) => (
                <article
                  key={`${envolvido.papel}-${envolvido.nome}`}
                  className="rounded-lg border border-line bg-panel-soft p-4"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-semibold text-paper">{envolvido.nome}</h2>
                    {envolvido.cliente && <StatusBadge tone="gold">Cliente</StatusBadge>}
                  </div>
                  <p className="mt-2 text-xs uppercase tracking-[0.16em] text-quiet">
                    {envolvido.papel}
                  </p>
                </article>
              ))}
            </div>
          </InfoPanel>

          <InfoPanel title="Responsáveis">
            <div className="grid gap-1">
              {process.responsaveis.map((responsavel) => (
                <p
                  key={responsavel}
                  className="flex items-center gap-2 border-t border-line py-3 text-base text-paper first:border-t-0 first:pt-0"
                >
                  <UserRound size={15} className="text-gold" aria-hidden="true" />
                  {responsavel}
                </p>
              ))}
            </div>
          </InfoPanel>
        </div>
      </div>

      <InfoPanel title="Histórico">
        <ol className="relative ml-1 border-l border-line pl-6">
          {process.historico.map((evento) => (
            <li
              key={`${evento.tipo}-${evento.usuario}-${evento.data}`}
              className="relative pb-6 last:pb-0"
            >
              <span
                className="absolute -left-[1.7rem] top-1.5 grid size-3 place-items-center rounded-full border-2 border-gold bg-ink"
                aria-hidden="true"
              />
              <p className="font-serif text-lg font-semibold text-paper">{evento.tipo}</p>
              <p className="mt-1 text-sm leading-6 text-muted">
                {evento.data} · Registrado por {evento.usuario}
              </p>
            </li>
          ))}
        </ol>
      </InfoPanel>
    </div>
  );
}

export function BirthdayCard({ birthday }: { birthday: Aniversariante }) {
  return (
    <article className="grid grid-cols-[4rem_1fr] gap-4 rounded-xl border border-line/80 bg-panel p-5">
      <div className="grid size-14 place-items-center rounded-full border border-gold/50 bg-gold/10 font-serif text-xl font-bold text-gold">
        {birthday.initials}
      </div>
      <div>
        <h2 className="font-serif text-xl font-bold text-paper">{birthday.name}</h2>
        <p className="mt-1 text-sm leading-6 text-muted">{birthday.role}</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.16em] text-gold">
          <Sparkles size={13} aria-hidden="true" />
          Dia {birthday.day.toString().padStart(2, "0")}
        </p>
      </div>
    </article>
  );
}

export function QuoteBlock({ quote }: { quote: Frase }) {
  return (
    <div className="relative mx-auto max-w-4xl rounded-2xl border border-line/70 bg-panel/60 p-10 text-center animate-[fadeIn_520ms_ease-out] md:p-14">
      <span className="pointer-events-none absolute left-6 top-2 font-serif text-8xl leading-none text-gold/25 md:text-9xl">
        &ldquo;
      </span>
      <blockquote className="relative font-serif text-3xl italic leading-tight text-paper text-balance md:text-5xl">
        {quote.text}
      </blockquote>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.28em] text-gold">
        {quote.author}
      </p>
    </div>
  );
}

export function InstitutionalContent({ content }: { content: ConteudoInstitucional }) {
  return (
    <div className="grid gap-7">
      <div className="grid gap-7 lg:grid-cols-2">
        <InstitutionalCard title="Missão">{content.mission}</InstitutionalCard>
        <InstitutionalCard title="Princípios">{content.principles}</InstitutionalCard>
      </div>

      <article className="rounded-xl border border-line/80 border-l-4 border-l-gold bg-panel p-7">
        <SectionLabel>Valores</SectionLabel>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {content.values.map((value) => (
            <div
              key={value}
              className="grid min-h-20 place-items-center rounded-lg border border-line bg-panel-soft px-4 text-center font-serif text-xl italic text-paper"
            >
              {value}
            </div>
          ))}
        </div>
      </article>

      <div className="grid gap-4 md:grid-cols-3">
        {content.cards.map((card) => (
          <InstitutionalCard key={card.id} title={card.title}>
            {card.body}
          </InstitutionalCard>
        ))}
      </div>
    </div>
  );
}

export function BackToProcesses() {
  return (
    <Link
      href="/processos"
      className="mb-8 inline-flex items-center gap-2 rounded-md border border-line px-3 py-2 text-xs font-semibold uppercase tracking-[0.14em] text-gold transition hover:border-gold hover:bg-gold/10"
    >
      <ArrowLeft size={15} aria-hidden="true" />
      Voltar aos processos
    </Link>
  );
}

export function RefreshIcon() {
  return <RefreshCw size={16} aria-hidden="true" />;
}

function ActionButton({
  children,
  onClick,
  tone = "neutral",
}: {
  children: React.ReactNode;
  onClick: () => void;
  tone?: "neutral" | "gold";
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "rounded-md border px-3 py-2 text-xs font-semibold uppercase tracking-[0.1em] transition",
        tone === "gold"
          ? "border-gold/50 bg-gold/10 text-gold hover:bg-gold/20"
          : "border-line text-muted hover:border-gold/60 hover:text-paper",
      )}
    >
      {children}
    </button>
  );
}

function InfoPanel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-line/80 bg-panel/80 p-5 md:p-6">
      <SectionLabel>{title}</SectionLabel>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function DataItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
      <p className="text-[0.68rem] uppercase tracking-[0.16em] text-quiet">{label}</p>
      <p className="mt-1.5 text-base leading-7 text-paper">{value}</p>
    </div>
  );
}

function InstitutionalCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <article className="rounded-xl border border-line/80 bg-panel p-6">
      <SectionLabel>{title}</SectionLabel>
      <p className="mt-4 text-base leading-7 text-muted">{children}</p>
    </article>
  );
}

function statusTone(status: ProcessoStatus) {
  if (status === "Parado" || status === "Encerrado") return "coral";
  if (status === "Movimentado") return "gold";
  return "neutral";
}
