import { ProcessosView } from "@/src/components/client-views";
import {
  DetailShortcut,
  EmptyState,
  ErrorNote,
  MetricCard,
  PageHeading,
  Shell,
} from "@/src/components/ui";
import { getProcessosDashboard } from "@/src/lib/projuris-api";

export default async function ProcessosPage() {
  const dashboard = await getProcessosDashboard();
  const total = dashboard.processos.data.length;

  return (
    <Shell>
      <section>
        <PageHeading
          eyebrow="Carteira de processos"
          title="Processos"
          aside={`${total} na amostra`}
          demo={dashboard.processos.demo}
        >
          Visão consolidada da carteira do escritório, com status, tipo e
          responsáveis de cada processo.
        </PageHeading>
        <ErrorNote message={dashboard.metricas.error} />
        <ErrorNote message={dashboard.processos.error} />
        <ErrorNote message={dashboard.destaque.error} />

        {dashboard.metricas.data.length > 0 && (
          <div className="mb-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
            {dashboard.metricas.data.map((metric) => (
              <MetricCard key={metric.id} metric={metric} />
            ))}
          </div>
        )}

        {dashboard.destaque.data && <DetailShortcut process={dashboard.destaque.data} />}

        {dashboard.processos.data.length === 0 && dashboard.processos.error ? (
          <EmptyState title="Processos indisponíveis" description="Não foi possível carregar a carteira de processos." />
        ) : (
          <ProcessosView processos={dashboard.processos.data} />
        )}
      </section>
    </Shell>
  );
}
