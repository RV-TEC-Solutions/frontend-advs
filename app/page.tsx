import Link from "next/link";
import { ArrowRight, CalendarClock, FileWarning, Gauge } from "lucide-react";
import { ManualRefreshButton } from "@/src/components/app-shell";
import {
  DistributionBars,
  EmptyState,
  ErrorNotice,
  HearingItem,
  MetricTile,
  PageHeader,
  SectionHeader,
  Surface,
  TaskCompactItem,
} from "@/src/components/ui";
import { getGreeting, getShortDateLabel, getShortTimeLabel } from "@/src/lib/date";
import { getHomeDashboard } from "@/src/lib/projuris-api";
import { hearingStatusDistribution, taskPriorityDistribution } from "@/src/lib/insights";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const dashboard = await getHomeDashboard();
  const now = new Date();
  const audiencias = dashboard.audiencias.data.slice(0, 4);
  const tarefas = dashboard.tarefas.data.slice(0, 3);

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={`${getGreeting(now)} · ${getShortDateLabel(now)}`}
        title="Painel Jurídico Institucional"
        meta={
          <>
            <span>Atualizado {getShortTimeLabel(now)}</span>
            <ManualRefreshButton />
          </>
        }
      >
        Visão executiva do dia para acompanhamento rápido da operação jurídica.
      </PageHeader>

      <div className="metric-grid">
        {dashboard.metricas.data.length === 0 && (
          <Surface tone="soft">
            <EmptyState title="Sem indicadores" description="Nenhum indicador foi retornado pela API." />
          </Surface>
        )}
        {dashboard.metricas.data.map((metric) => (
          <MetricTile key={metric.id} metric={metric} />
        ))}
      </div>
      <ErrorNotice message={dashboard.metricas.error} />

      <div className="home-grid">
        <Surface className="home-primary">
          <SectionHeader
            title="Audiências de hoje"
            action={
              <Link className="quiet-button" href="/audiencias">
                Ver agenda
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          >
            Primeiros compromissos classificados como audiência.
          </SectionHeader>
          <ErrorNotice message={dashboard.audiencias.error} />
          {audiencias.length === 0 ? (
            <EmptyState title="Agenda vazia" description="Nenhuma audiência foi retornada pela API." />
          ) : (
            <div className="list-stack compact-list">
              {audiencias.map((hearing) => (
                <HearingItem key={hearing.id} hearing={hearing} />
              ))}
            </div>
          )}
        </Surface>

        <Surface>
          <SectionHeader
            title="Pendências críticas"
            action={
              <Link className="quiet-button" href="/pendencias">
                Ver fila
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            }
          >
            Tarefas atrasadas com prioridade operacional.
          </SectionHeader>
          <ErrorNotice message={dashboard.tarefas.error} />
          {tarefas.length === 0 ? (
            <EmptyState title="Sem pendências" description="Nenhuma tarefa pendente foi retornada pela API." />
          ) : (
            <div className="task-compact-list">
              {tarefas.map((task) => (
                <TaskCompactItem key={task.id} task={task} />
              ))}
            </div>
          )}
        </Surface>

        <Surface tone="soft">
          <SectionHeader title="Agenda por status">
            Leitura consolidada das audiências carregadas.
          </SectionHeader>
          <DistributionBars data={hearingStatusDistribution(dashboard.audiencias.data)} />
        </Surface>

        <Surface tone="soft">
          <SectionHeader title="Prioridade das pendências">
            Concentração das tarefas ainda não concluídas.
          </SectionHeader>
          <DistributionBars data={taskPriorityDistribution(dashboard.tarefas.data)} />
        </Surface>
      </div>

      <div className="signal-strip" aria-label="Resumo operacional">
        <div>
          <Gauge size={18} aria-hidden="true" />
          <span>{dashboard.metricas.data[0]?.value.toLocaleString("pt-BR") ?? 0} processos</span>
        </div>
        <div>
          <CalendarClock size={18} aria-hidden="true" />
          <span>{dashboard.audiencias.data.length} audiências</span>
        </div>
        <div>
          <FileWarning size={18} aria-hidden="true" />
          <span>{dashboard.tarefas.data.length} pendências</span>
        </div>
      </div>
    </div>
  );
}
