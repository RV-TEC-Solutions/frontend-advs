import Link from "next/link";
import type { ComponentPropsWithoutRef } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CircleDashed,
  Clock3,
  DatabaseZap,
  ExternalLink,
  Info,
} from "lucide-react";
import type { Accent, Audiencia, MetricaDashboard, ProcessoResumo, Tarefa } from "@/src/types";
import type { CountDatum } from "@/src/lib/insights";

type SurfaceProps = ComponentPropsWithoutRef<"section"> & {
  tone?: "default" | "soft" | "critical";
};

export function PageHeader({
  eyebrow,
  title,
  children,
  meta,
}: {
  eyebrow: string;
  title: string;
  children?: React.ReactNode;
  meta?: React.ReactNode;
}) {
  return (
    <div className="page-header">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {children && <p className="page-lede">{children}</p>}
      </div>
      {meta && <div className="page-meta">{meta}</div>}
    </div>
  );
}

export function SectionHeader({
  title,
  children,
  action,
}: {
  title: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <div className="section-header">
      <div>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {action}
    </div>
  );
}

export function Surface({ tone = "default", className = "", ...props }: SurfaceProps) {
  return <section className={`surface surface-${tone} ${className}`} {...props} />;
}

export function MetricTile({ metric }: { metric: MetricaDashboard }) {
  return (
    <Link className="metric-tile" data-accent={metric.accent} href={metric.href}>
      <span>{metric.title}</span>
      <strong>{metric.value.toLocaleString("pt-BR")}</strong>
      <p>{metric.description}</p>
      <small>{metric.detail}</small>
    </Link>
  );
}

export function ErrorNotice({ message }: { message?: string }) {
  if (!message) return null;

  return (
    <div className="notice notice-error" role="status">
      <AlertTriangle size={18} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="empty-state">
      <CircleDashed size={24} aria-hidden="true" />
      <strong>{title}</strong>
      <span>{description}</span>
    </div>
  );
}

export function LoadingState({ label = "Carregando dados" }: { label?: string }) {
  return (
    <div className="loading-state">
      <DatabaseZap size={22} aria-hidden="true" />
      <span>{label}</span>
    </div>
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
      className="filter-button"
      data-active={active ? "true" : "false"}
      onClick={onClick}
    >
      {children}
    </button>
  );
}

export function StatusBadge({ children, tone }: { children: React.ReactNode; tone?: Accent }) {
  const inferredTone = tone ?? inferTone(String(children));
  return (
    <span className="status-badge" data-tone={inferredTone}>
      {children}
    </span>
  );
}

export function DistributionBars({ data }: { data: CountDatum[] }) {
  const max = Math.max(...data.map((item) => item.value), 1);

  if (data.length === 0) {
    return <EmptyState title="Sem distribuição" description="Não há dados suficientes para consolidar." />;
  }

  return (
    <div className="distribution-list">
      {data.map((item) => (
        <div className="distribution-row" key={item.label}>
          <div>
            <span>{item.label}</span>
            <strong>{item.value}</strong>
          </div>
          <div className="bar-track" aria-hidden="true">
            <span style={{ inlineSize: `${Math.max((item.value / max) * 100, 7)}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function OwnerChips({ owners, limit = 3 }: { owners: string[]; limit?: number }) {
  const visible = owners.length > 0 ? owners.slice(0, limit) : ["Responsável não informado"];
  const hidden = Math.max(owners.length - visible.length, 0);

  return (
    <div className="owner-chips">
      {visible.map((owner) => (
        <span key={owner} title={owner}>
          <b>{getInitials(owner)}</b>
          {owner}
        </span>
      ))}
      {hidden > 0 && <span>+{hidden}</span>}
    </div>
  );
}

export function HearingItem({ hearing }: { hearing: Audiencia }) {
  const owners = hearing.owners.length > 0 ? hearing.owners : [hearing.lawyer];

  return (
    <article className="hearing-item">
      <div className="time-column">
        <Clock3 size={18} aria-hidden="true" />
        <strong>{hearing.time}</strong>
        {hearing.fatalTime && <span>Fatal {hearing.fatalTime}</span>}
      </div>
      <div className="item-main">
        <div className="item-title-row">
          <h3>{hearing.client}</h3>
          <div>
            <StatusBadge>{hearing.status}</StatusBadge>
            <StatusBadge tone={hearing.format === "Virtual" ? "blue" : "teal"}>
              {hearing.format}
            </StatusBadge>
          </div>
        </div>
        <p className="process-number">{hearing.processNumber}</p>
        <p>{hearing.description}</p>
        <div className="item-meta-grid">
          <span>{hearing.vinculo}</span>
          <span>{hearing.type}</span>
          <span>{hearing.court}</span>
          {hearing.location && <span>{hearing.location}</span>}
        </div>
        <OwnerChips owners={owners} />
      </div>
    </article>
  );
}

export function TaskCompactItem({ task }: { task: Tarefa }) {
  return (
    <article className="task-compact">
      <div>
        <strong>{task.title}</strong>
        <span>{task.owner}</span>
      </div>
      <StatusBadge>{task.priority}</StatusBadge>
      <p>{task.overdueDays > 0 ? `${task.overdueDays} dias em atraso` : task.expectedDate}</p>
    </article>
  );
}

export function ProcessRow({ process }: { process: ProcessoResumo }) {
  return (
    <Link className="process-row" href={`/processos/${process.codigoProcesso}`}>
      <div>
        <span className="row-code">#{process.codigoProcesso}</span>
        <h3>{process.cliente}</h3>
        <p>{process.assunto}</p>
      </div>
      <div>
        <p className="process-number">{process.numeroProcesso}</p>
        <span>{process.orgaoJulgador}</span>
      </div>
      <div>
        <StatusBadge>{process.status}</StatusBadge>
        <StatusBadge tone={process.tipo === "Judicial" ? "teal" : "blue"}>{process.tipo}</StatusBadge>
      </div>
      <div className="process-row-end">
        <OwnerChips owners={process.responsaveis} limit={2} />
        {process.ultimaModificacao && <span>Atualizado {process.ultimaModificacao}</span>}
      </div>
      <ArrowRight size={18} aria-hidden="true" />
    </Link>
  );
}

export function DetailLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link className="quiet-button" href={href}>
      {children}
      <ExternalLink size={16} aria-hidden="true" />
    </Link>
  );
}

export function InfoGrid({ rows }: { rows: Array<[string, React.ReactNode]> }) {
  return (
    <dl className="info-grid">
      {rows.map(([label, value]) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value || "Não informado"}</dd>
        </div>
      ))}
    </dl>
  );
}

export function EndpointPending() {
  return (
    <Surface tone="soft" className="endpoint-pending">
      <Info size={28} aria-hidden="true" />
      <div>
        <h2>Endpoint não conectado</h2>
        <p>
          A tela de prazos está reservada para a integração processual quando a API expuser
          a fonte correta.
        </p>
      </div>
    </Surface>
  );
}

function inferTone(value: string): Accent {
  const normalized = value.toLowerCase();
  if (normalized.includes("cr") || normalized.includes("atras") || normalized.includes("parado")) return "red";
  if (normalized.includes("alta") || normalized.includes("pendente") || normalized.includes("hoje")) return "amber";
  if (normalized.includes("movimentado") || normalized.includes("virtual")) return "blue";
  if (normalized.includes("conclu") || normalized.includes("judicial") || normalized.includes("ativo")) return "teal";
  return "neutral";
}

function getInitials(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length === 0) return "--";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
