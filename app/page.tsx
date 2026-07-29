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
        <div className="flex flex-col gap-4 border-b border-line/70 pb-8 md:flex-row md:items-end md:justify-between">
          <div>
            <SectionLabel>{getGreeting()}</SectionLabel>
            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-paper text-balance md:text-6xl">
              Painel jurídico institucional
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-muted text-pretty">
              Acompanhe processos, audiências e pendências do escritório em um
              único lugar, com informação clara e sempre atualizada.
            </p>
          </div>
          <p className="font-serif text-xl italic text-gold md:text-2xl">
            {getShortDateLabel()}
          </p>
        </div>

        <Panel title="Panorama de Hoje" eyebrow="Resumo executivo" demo={dashboard.metricas.demo}>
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
          <Panel title="Audiências de hoje" eyebrow="Agenda forense" href="/audiencias" demo={dashboard.audiencias.demo}>
            <ErrorNote message={dashboard.audiencias.error} />
            {audiencias.length === 0 ? (
              <EmptyState title="Agenda vazia" description="Nenhuma audiência foi retornada pela API." />
            ) : (
              audiencias.map((hearing) => (
                <CompactHearing key={hearing.id} hearing={hearing} />
              ))
            )}
          </Panel>

          <Panel title="Tarefas atrasadas" eyebrow="Pendências" href="/pendencias" demo={dashboard.tarefas.demo}>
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
