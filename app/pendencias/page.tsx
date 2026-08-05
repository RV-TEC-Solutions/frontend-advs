import { ManualRefreshButton } from "@/src/components/app-shell";
import { PendenciasView } from "@/src/components/client-views";
import { DistributionBars, ErrorNotice, PageHeader, SectionHeader, Surface } from "@/src/components/ui";
import { getShortDateLabel, getShortTimeLabel } from "@/src/lib/date";
import { getTarefasPendentes } from "@/src/lib/projuris-api";
import { taskPriorityDistribution } from "@/src/lib/insights";

export const dynamic = "force-dynamic";

export default async function PendenciasPage() {
  const tarefas = await getTarefasPendentes();
  const now = new Date();

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={getShortDateLabel(now)}
        title="Tarefas Atrasadas"
        meta={
          <>
            <span>{tarefas.data.filter((task) => task.status !== "Concluída").length} não concluídas · {getShortTimeLabel(now)}</span>
            <ManualRefreshButton />
          </>
        }
      >
        Fila operacional com ações locais demonstrativas.
      </PageHeader>
      <ErrorNotice message={tarefas.error} />
      <div className="two-column-layout">
        <Surface>
          <PendenciasView tarefas={tarefas.data} />
        </Surface>
        <Surface tone="soft">
          <SectionHeader title="Prioridade">Concentração das pendências carregadas.</SectionHeader>
          <DistributionBars data={taskPriorityDistribution(tarefas.data)} />
        </Surface>
      </div>
    </div>
  );
}
