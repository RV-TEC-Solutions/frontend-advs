import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ManualRefreshButton } from "@/src/components/app-shell";
import { ProcessosView } from "@/src/components/client-views";
import {
  DetailLink,
  DistributionBars,
  EmptyState,
  ErrorNotice,
  MetricTile,
  PageHeader,
  SectionHeader,
  Surface,
} from "@/src/components/ui";
import { getShortDateLabel, getShortTimeLabel } from "@/src/lib/date";
import { processStatusDistribution } from "@/src/lib/insights";
import { getProcessosDashboard } from "@/src/lib/projuris-api";

export const dynamic = "force-dynamic";

export default async function ProcessosPage() {
  const dashboard = await getProcessosDashboard();
  const now = new Date();

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={getShortDateLabel(now)}
        title="Processos"
        meta={
          <>
            <span>{dashboard.processos.data.length} na amostra · {getShortTimeLabel(now)}</span>
            <ManualRefreshButton />
          </>
        }
      >
        Carteira processual com indicadores, filtros e acesso à ficha detalhada.
      </PageHeader>

      <div className="metric-grid">
        {dashboard.metricas.data.map((metric) => (
          <MetricTile key={metric.id} metric={metric} />
        ))}
      </div>
      <ErrorNotice message={dashboard.metricas.error} />
      <ErrorNotice message={dashboard.processos.error} />
      <ErrorNotice message={dashboard.destaque.error} />

      <div className="process-dashboard-grid">
        <Surface>
          <SectionHeader
            title="Carteira filtrável"
            action={
              dashboard.destaque.data ? (
                <DetailLink href={`/processos/${dashboard.destaque.data.codigoProcesso}`}>
                  Ficha em destaque
                </DetailLink>
              ) : null
            }
          >
            Lista normalizada dos processos retornados pela API.
          </SectionHeader>
          <ProcessosView processos={dashboard.processos.data} />
        </Surface>

        <Surface tone="soft">
          <SectionHeader title="Status da carteira">Distribuição da amostra carregada.</SectionHeader>
          <DistributionBars data={processStatusDistribution(dashboard.processos.data)} />
          {dashboard.destaque.data ? (
            <Link className="highlight-process" href={`/processos/${dashboard.destaque.data.codigoProcesso}`}>
              <span>Processo destaque</span>
              <strong>{dashboard.destaque.data.cliente}</strong>
              <small>{dashboard.destaque.data.numeroProcesso}</small>
              <ArrowRight size={18} aria-hidden="true" />
            </Link>
          ) : (
            <EmptyState title="Sem destaque" description="Nenhum processo com detalhe foi localizado." />
          )}
        </Surface>
      </div>
    </div>
  );
}
