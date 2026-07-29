import Link from "next/link";
import Image from "next/image";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Clock3,
  FileSearch,
  Gavel,
  Home,
  ListTodo,
  RefreshCw,
  Scale,
  Sparkles,
  Users,
} from "lucide-react";
import type {
  Aniversariante,
  Audiencia,
  ConteudoInstitucional,
  Frase,
  MetricaDashboard,
  PrazoProcessual,
  ProcessoDetalhe,
  ProcessoResumo,
  ProcessoStatus,
  Tarefa,
} from "@/src/types";

export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function Shell({ children }: { children: React.ReactNode }) {
  const nav = [
    { href: "/", label: "Painel", icon: Home },
    { href: "/audiencias", label: "Audiências", icon: Gavel },
    { href: "/pendencias", label: "Pendências", icon: ListTodo },
    { href: "/processos", label: "Processos", icon: Scale },
    { href: "/prazos", label: "Prazos", icon: CalendarDays },
    { href: "/aniversariantes", label: "Aniversários", icon: Users },
    { href: "/inspiracao", label: "Inspiração", icon: Sparkles },
  ];

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-line bg-panel/70 px-5 py-4 backdrop-blur md:px-8">
        <div className="mx-auto flex max-w-[112rem] flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <Link
            href="/"
            className="flex w-fit items-center"
            aria-label="Barros, Mariz e Rebouças Advogados"
          >
            <Image
              src="/logo-escritorio.png"
              alt="Barros, Mariz e Rebouças Advogados"
              width={159}
              height={64}
              priority
              className="h-auto w-40 object-contain brightness-0 invert md:w-48"
            />
          </Link>
          <nav className="flex flex-wrap gap-2">
            {nav.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-10 items-center gap-2 border border-line bg-panel px-3 text-xs font-semibold uppercase tracking-[0.16em] text-muted transition hover:border-gold hover:text-gold"
                >
                  <Icon size={15} aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>
      <main className="px-5 py-8 md:px-8 md:py-10 lg:px-16 xl:px-20">
        <div className="mx-auto w-full max-w-[112rem] animate-[fadeIn_420ms_ease-out]">
          {children}
        </div>
      </main>
    </div>
  );
}

export function PageHeading({
  eyebrow,
  title,
  aside,
  children,
}: {
  eyebrow: string;
  title: string;
  aside?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-10 flex flex-col gap-6 md:mb-14 md:flex-row md:items-end md:justify-between">
      <div>
        <SectionLabel>{eyebrow}</SectionLabel>
        <h1 className="mt-5 font-serif text-4xl font-bold leading-tight text-paper md:text-6xl lg:text-7xl">
          {title}
        </h1>
        {children && (
          <div className="mt-5 max-w-3xl text-lg leading-8 text-muted">{children}</div>
        )}
      </div>
      {aside && <p className="font-serif text-3xl italic text-muted md:text-4xl">{aside}</p>}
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
    <p className={cn("text-sm font-bold uppercase tracking-[0.24em] text-gold", className)}>
      {children}
    </p>
  );
}

export function Panel({
  title,
  eyebrow,
  href,
  children,
}: {
  title: string;
  eyebrow: string;
  href?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="border border-line bg-panel p-5 md:p-6">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <SectionLabel>{eyebrow}</SectionLabel>
          <h2 className="mt-2 font-serif text-3xl font-bold text-paper md:text-4xl">
            {title}
          </h2>
        </div>
        {href && (
          <Link
            href={href}
            className="inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-gold hover:text-paper"
          >
            Ver <ArrowRight size={15} aria-hidden="true" />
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
    <div className="grid min-h-56 place-items-center border border-dashed border-line bg-panel/60 p-8 text-center">
      <div>
        <FileSearch className="mx-auto mb-4 text-gold" size={28} aria-hidden="true" />
        <h2 className="font-serif text-3xl italic text-paper">{title}</h2>
        <p className="mt-3 text-sm leading-6 text-muted">{description}</p>
      </div>
    </div>
  );
}

export function ErrorNote({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div className="mb-5 flex items-start gap-3 border border-coral bg-coral/10 p-4 text-sm leading-6 text-muted">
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
    gold: "border-gold text-gold",
    amber: "border-amber text-amber",
    coral: "border-coral text-coral",
    neutral: "border-line text-muted",
  };

  return (
    <span
      className={cn(
        "inline-flex min-h-9 items-center justify-center border px-4 text-[0.68rem] font-semibold uppercase tracking-[0.22em]",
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
        "border px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition",
        active
          ? "border-gold bg-gold/10 text-gold"
          : "border-line bg-panel text-quiet hover:border-gold hover:text-gold",
      )}
    >
      {children}
    </button>
  );
}

export function MetricCard({ metric }: { metric: MetricaDashboard }) {
  const accentClass = {
    gold: "border-t-gold text-paper",
    amber: "border-t-amber text-amber",
    coral: "border-t-coral text-coral",
    neutral: "border-t-line text-paper",
  };

  return (
    <Link
      href={metric.href}
      className={cn(
        "group flex min-h-64 flex-col justify-between border border-line border-t-4 bg-panel p-6 text-center transition hover:-translate-y-1 hover:border-gold hover:shadow-[0_24px_70px_rgba(0,0,0,0.28)] lg:p-7",
        accentClass[metric.accent],
      )}
    >
      <p className="text-sm font-bold uppercase tracking-[0.24em] text-gold">
        {metric.title}
      </p>
      <div>
        <p className="font-serif text-7xl font-bold leading-none md:text-8xl xl:text-9xl">
          {metric.value.toString().padStart(2, "0")}
        </p>
        <p className="mt-2 text-xl font-semibold text-muted">{metric.description}</p>
      </div>
      <p className="text-sm font-bold uppercase tracking-[0.18em] text-quiet transition group-hover:text-gold">
        {metric.detail}
      </p>
    </Link>
  );
}

export function CompactHearing({ hearing }: { hearing: Audiencia }) {
  return (
    <article className="grid grid-cols-[5rem_1fr] gap-4 border-t border-line py-4">
      <p className="font-serif text-3xl font-bold text-paper">{hearing.time}</p>
      <div>
        <h3 className="font-semibold text-paper">Processo nº {hearing.processNumber}</h3>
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
    <article className="flex min-h-80 flex-col justify-between border border-line bg-panel-soft p-5">
      <div>
        <p className="font-serif text-6xl font-bold text-coral">+{task.overdueDays}d</p>
        <p className="mt-2 text-sm font-bold uppercase tracking-[0.18em] text-quiet">
          Em atraso
        </p>
      </div>
      <div>
        <h3 className="font-serif text-2xl font-bold leading-snug text-paper">
          {task.title}
        </h3>
        <p className="mt-4 text-sm leading-6 text-muted">
          {task.owner} · {task.category}
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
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
  return (
    <article className="grid gap-5 border border-line bg-panel p-5 md:grid-cols-[8rem_1fr_auto] md:items-center">
      <div>
        <p className="font-serif text-5xl font-bold text-coral">+{task.overdueDays}d</p>
        <p className="mt-2 text-xs uppercase tracking-[0.24em] text-quiet">Atraso</p>
      </div>
      <div>
        <h2 className="font-serif text-2xl font-bold text-paper">{task.title}</h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {task.owner} · {task.category} · {task.expectedDate}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <StatusBadge tone={task.priority.includes("Cr") ? "coral" : "amber"}>
            {task.priority}
          </StatusBadge>
          <StatusBadge>{task.status}</StatusBadge>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        <ActionButton onClick={() => onDetails(task)}>Detalhes</ActionButton>
        <ActionButton onClick={() => onReassign(task.id)}>Reatribuir</ActionButton>
        <ActionButton onClick={() => onComplete(task.id)}>Concluir</ActionButton>
      </div>
    </article>
  );
}

export function DeadlineItem({ deadline }: { deadline: PrazoProcessual }) {
  const tone =
    deadline.priority === "Crítica" ? "coral" : deadline.priority === "Alta" ? "amber" : "gold";
  const processLabel =
    deadline.processNumber || deadline.processIdentifier
      ? ` · Processo ${deadline.processNumber ?? deadline.processIdentifier}`
      : "";
  const hasDataBase = deadline.dataBase !== "Data não informada";

  return (
    <article className="grid gap-5 border border-line bg-panel p-5 md:grid-cols-[7rem_1fr_auto] md:items-center">
      <div>
        <p
          className={cn(
            "font-serif text-4xl font-bold",
            tone === "coral" ? "text-coral" : tone === "amber" ? "text-amber" : "text-gold",
          )}
        >
          {deadline.urgency}
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.22em] text-quiet">Prazo</p>
      </div>
      <div>
        <h2 className="font-serif text-2xl font-bold leading-snug text-paper">
          {deadline.title}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {deadline.owner} · {deadline.category}
          {processLabel}
        </p>
        <div className="mt-3 grid gap-2 text-sm leading-6 text-quiet sm:grid-cols-3">
          {hasDataBase && <span>Base: {deadline.dataBase}</span>}
          <span>Prevista: {deadline.dataPrevista}</span>
          <span>Fatal: {deadline.dataFatal}</span>
        </div>
      </div>
      <div className="flex flex-wrap gap-2 md:justify-end">
        <StatusBadge tone={tone}>{deadline.priority}</StatusBadge>
        <StatusBadge>{deadline.status}</StatusBadge>
      </div>
    </article>
  );
}

export function ProcessRow({ process }: { process: ProcessoResumo }) {
  const content = (
    <>
      <div>
        <p className="font-serif text-3xl font-semibold text-paper md:text-4xl">
          {process.codigoProcesso}
        </p>
        <p className="mt-2 text-xs uppercase tracking-[0.28em] text-quiet">Código</p>
      </div>
      <div>
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-xl font-semibold text-paper">{process.cliente}</h2>
          <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold">
            Detalhe <ArrowRight size={14} aria-hidden="true" />
          </span>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted">
          Processo nº {process.numeroProcesso} · {process.assunto}
        </p>
        <p className="mt-2 text-sm leading-6 text-quiet">
          {process.orgaoJulgador} · {process.tipoOrgaoJulgador}
        </p>
      </div>
      <div className="grid gap-3 md:justify-items-end">
        <div className="flex flex-wrap gap-3 md:justify-end">
          <StatusBadge tone={statusTone(process.status)}>{process.status}</StatusBadge>
          <StatusBadge tone={process.tipo === "Judicial" ? "amber" : "neutral"}>
            {process.tipo}
          </StatusBadge>
        </div>
        <p className="max-w-sm text-sm leading-6 text-muted md:text-right">
          {process.responsaveis.join(", ") || "Responsável não informado"}
        </p>
        {process.ultimaModificacao && (
          <p className="text-xs uppercase tracking-[0.18em] text-quiet">
            Atualizado em {process.ultimaModificacao}
          </p>
        )}
      </div>
    </>
  );

  return (
    <Link
      href={`/processos/${process.codigoProcesso}`}
      className="grid gap-5 border-b border-line py-6 transition hover:bg-panel-soft/70 md:grid-cols-[10rem_1fr_18rem] md:items-center"
    >
      {content}
    </Link>
  );
}

export function DetailShortcut({ process }: { process: ProcessoDetalhe }) {
  return (
    <Link
      href={`/processos/${process.codigoProcesso}`}
      className="mb-8 grid gap-5 border border-gold bg-gold/10 p-5 transition hover:border-paper md:grid-cols-[1fr_auto] md:items-center"
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.24em] text-gold">
          Ficha detalhada disponível
        </p>
        <h2 className="mt-3 font-serif text-2xl font-bold text-paper md:text-3xl">
          Processo nº {process.numeroProcesso}
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted">
          {process.cliente} · {process.assunto}
        </p>
      </div>
      <div className="flex flex-wrap gap-3 md:justify-end">
        <StatusBadge tone={statusTone(process.situacao)}>{process.situacao}</StatusBadge>
        <span className="inline-flex min-h-9 items-center gap-2 text-xs font-bold uppercase tracking-[0.18em] text-gold">
          Abrir ficha <ArrowRight size={15} aria-hidden="true" />
        </span>
      </div>
    </Link>
  );
}

export function ProcessDetailContent({ process }: { process: ProcessoDetalhe }) {
  return (
    <div className="grid gap-7">
      <div className="flex flex-wrap gap-3">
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
            <div className="grid gap-4">
              {process.envolvidos.map((envolvido) => (
                <article
                  key={`${envolvido.papel}-${envolvido.nome}`}
                  className="border border-line bg-panel-soft p-4"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <h2 className="font-semibold text-paper">{envolvido.nome}</h2>
                    {envolvido.cliente && <StatusBadge tone="gold">Cliente</StatusBadge>}
                  </div>
                  <p className="mt-2 text-sm uppercase tracking-[0.18em] text-quiet">
                    {envolvido.papel}
                  </p>
                </article>
              ))}
            </div>
          </InfoPanel>

          <InfoPanel title="Responsáveis">
            <div className="grid gap-3">
              {process.responsaveis.map((responsavel) => (
                <p
                  key={responsavel}
                  className="border-t border-line py-3 text-base text-paper first:border-t-0 first:pt-0"
                >
                  {responsavel}
                </p>
              ))}
            </div>
          </InfoPanel>
        </div>
      </div>

      <InfoPanel title="Prazos vinculados">
        {process.prazos.length === 0 && (
          <div className="grid min-h-32 place-items-center border border-dashed border-line bg-panel-soft p-5 text-center">
            <div>
              <Clock3 className="mx-auto mb-3 text-gold" size={24} aria-hidden="true" />
              <p className="font-serif text-2xl font-bold text-paper">
                Nenhum prazo retornado
              </p>
              <p className="mt-2 text-sm leading-6 text-muted">
                Não há tarefas com data fatal vinculadas a este processo.
              </p>
            </div>
          </div>
        )}
        {process.prazos.length > 0 && (
          <div className="grid gap-4">
            {process.prazos.map((deadline) => (
              <DeadlineItem key={deadline.id} deadline={deadline} />
            ))}
          </div>
        )}
      </InfoPanel>

      <InfoPanel title="Histórico">
        <div className="border-t border-line">
          {process.historico.map((evento) => (
            <article
              key={`${evento.tipo}-${evento.usuario}-${evento.data}`}
              className="grid gap-4 border-b border-line py-5 md:grid-cols-[12rem_1fr]"
            >
              <div>
                <p className="font-serif text-3xl font-semibold text-paper">
                  {evento.data}
                </p>
                <p className="mt-2 text-xs uppercase tracking-[0.24em] text-quiet">
                  {evento.tipo}
                </p>
              </div>
              <p className="text-base leading-7 text-muted">
                Registrado por {evento.usuario}
              </p>
            </article>
          ))}
        </div>
      </InfoPanel>
    </div>
  );
}

export function BirthdayCard({ birthday }: { birthday: Aniversariante }) {
  return (
    <article className="grid grid-cols-[4.5rem_1fr] gap-4 border border-line bg-panel p-5">
      <div className="grid size-16 place-items-center border border-gold font-serif text-2xl font-bold text-gold">
        {birthday.initials}
      </div>
      <div>
        <h2 className="font-serif text-2xl font-bold text-paper">{birthday.name}</h2>
        <p className="mt-1 text-sm leading-6 text-muted">{birthday.role}</p>
        <p className="mt-3 text-xs font-bold uppercase tracking-[0.22em] text-gold">
          Dia {birthday.day.toString().padStart(2, "0")}
        </p>
      </div>
    </article>
  );
}

export function QuoteBlock({ quote }: { quote: Frase }) {
  return (
    <div className="relative mx-auto max-w-5xl text-center animate-[fadeIn_520ms_ease-out]">
      <blockquote className="font-serif text-4xl italic leading-tight text-paper md:text-6xl">
        “{quote.text}”
      </blockquote>
      <p className="mt-10 text-xs font-semibold uppercase tracking-[0.32em] text-gold">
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

      <article className="border border-line border-l-4 border-l-gold bg-panel p-7">
        <SectionLabel>Valores</SectionLabel>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-6">
          {content.values.map((value) => (
            <div
              key={value}
              className="grid min-h-20 place-items-center border border-line bg-panel-soft px-4 text-center font-serif text-2xl italic text-paper"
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
      className="mb-8 inline-flex items-center gap-2 text-sm font-bold uppercase tracking-[0.18em] text-gold hover:text-paper"
    >
      <ArrowLeft size={16} aria-hidden="true" />
      Processos
    </Link>
  );
}

export function RefreshIcon() {
  return <RefreshCw size={16} aria-hidden="true" />;
}

function ActionButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="border border-line px-3 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-muted transition hover:border-gold hover:text-gold"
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
    <section className="border border-line bg-panel p-5 md:p-6">
      <SectionLabel>{title}</SectionLabel>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function DataItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
      <p className="text-xs uppercase tracking-[0.22em] text-quiet">{label}</p>
      <p className="mt-2 text-base leading-7 text-paper">{value}</p>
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
    <article className="border border-line bg-panel p-6">
      <SectionLabel>{title}</SectionLabel>
      <p className="mt-5 text-base leading-7 text-muted">{children}</p>
    </article>
  );
}

function statusTone(status: ProcessoStatus) {
  if (status === "Parado" || status === "Encerrado") return "coral";
  if (status === "Movimentado") return "gold";
  return "neutral";
}
