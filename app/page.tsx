import { getGreeting, getShortDateLabel } from "@/src/lib/date";
import { getHomeDashboard } from "@/src/lib/projuris-api";
import {
  CompactHearing,
  EmptyState,
  ErrorNote,
  MetricCard,
  Panel,
  SectionLabel,
  Shell,
  TaskPortraitCard,
} from "@/src/components/ui";

export default async function HomePage() {
  const dashboard = await getHomeDashboard();
  const metricas = dashboard.metricas.data;
  const audiencias = dashboard.audiencias.data.slice(0, 4);
  const tarefas = dashboard.tarefas.data.slice(0, 3);

  return (
    <Shell>
      <section className="grid gap-7">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel>{getGreeting()}</SectionLabel>
            <h1 className="mt-3 font-serif text-4xl font-bold leading-tight text-paper md:text-6xl">
              Painel jurídico institucional
            </h1>
          </div>
          <p className="font-serif text-2xl font-bold text-muted">{getShortDateLabel()}</p>
        </div>

        <Panel title="Panorama de Hoje" eyebrow="Resumo executivo">
          <ErrorNote message={dashboard.metricas.error} />
          {metricas.length === 0 ? (
            <EmptyState title="Sem indicadores" description="Nenhum indicador foi retornado pela API." />
          ) : (
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
              {metricas.map((metric) => (
                <MetricCard key={metric.id} metric={metric} />
              ))}
            </div>
          )}
        </Panel>

        <div className="grid gap-7 xl:grid-cols-2">
          <Panel title="Audiências de hoje" eyebrow="Agenda forense" href="/audiencias">
            <ErrorNote message={dashboard.audiencias.error} />
            {audiencias.length === 0 ? (
              <EmptyState title="Agenda vazia" description="Nenhuma audiência foi retornada pela API." />
            ) : (
              audiencias.map((hearing) => (
                <CompactHearing key={hearing.id} hearing={hearing} />
              ))
            )}
          </Panel>

          <Panel title="Tarefas atrasadas" eyebrow="Pendências" href="/pendencias">
            <ErrorNote message={dashboard.tarefas.error} />
            {tarefas.length === 0 ? (
              <EmptyState title="Sem pendências" description="Nenhuma tarefa pendente foi retornada pela API." />
            ) : (
              <div className="grid gap-4 md:grid-cols-3">
                {tarefas.map((task) => (
                  <TaskPortraitCard key={task.id} task={task} />
                ))}
              </div>
            )}
          </Panel>
        </div>
      </section>
    </Shell>
  );
}
