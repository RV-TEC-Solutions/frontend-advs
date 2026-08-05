import { ManualRefreshButton } from "@/src/components/app-shell";
import { AudienciasView } from "@/src/components/client-views";
import { DistributionBars, ErrorNotice, PageHeader, SectionHeader, Surface } from "@/src/components/ui";
import { getShortDateLabel, getShortTimeLabel } from "@/src/lib/date";
import { getAudiencias } from "@/src/lib/projuris-api";
import { hearingStatusDistribution } from "@/src/lib/insights";

export const dynamic = "force-dynamic";

export default async function AudienciasPage() {
  const audiencias = await getAudiencias();
  const now = new Date();

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={getShortDateLabel(now)}
        title="Audiências de Hoje"
        meta={
          <>
            <span>{audiencias.data.length} carregadas · {getShortTimeLabel(now)}</span>
            <ManualRefreshButton />
          </>
        }
      >
        Agenda de audiências e tarefas classificadas como audiência.
      </PageHeader>
      <ErrorNotice message={audiencias.error} />
      <div className="two-column-layout">
        <Surface>
          <AudienciasView audiencias={audiencias.data} />
        </Surface>
        <Surface tone="soft">
          <SectionHeader title="Status da agenda">Distribuição do filtro carregado.</SectionHeader>
          <DistributionBars data={hearingStatusDistribution(audiencias.data)} />
        </Surface>
      </div>
    </div>
  );
}
