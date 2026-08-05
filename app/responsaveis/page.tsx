import { ManualRefreshButton } from "@/src/components/app-shell";
import { ResponsaveisView } from "@/src/components/client-views";
import { ErrorNotice, PageHeader } from "@/src/components/ui";
import { getShortDateLabel, getShortTimeLabel } from "@/src/lib/date";
import { getTarefasHoje } from "@/src/lib/projuris-api";
import { workloadByOwner } from "@/src/lib/insights";

export const dynamic = "force-dynamic";

export default async function ResponsaveisPage() {
  const tarefas = await getTarefasHoje();
  const now = new Date();
  const owners = workloadByOwner(tarefas.data);

  return (
    <div className="dashboard-page dashboard-page-full">
      <PageHeader
        eyebrow={getShortDateLabel(now)}
        title="Tarefas de Hoje por Responsável"
        meta={
          <>
            <span>
              {owners.length} responsáveis · {tarefas.data.length} tarefas · {getShortTimeLabel(now)}
            </span>
            <ManualRefreshButton />
          </>
        }
      >
        Distribuição diária para acompanhamento coletivo da equipe.
      </PageHeader>
      <ErrorNotice message={tarefas.error} />
      <ResponsaveisView tarefas={tarefas.data} />
    </div>
  );
}
