import { PendenciasView } from "@/src/components/client-views";
import { ErrorNote, PageHeading, Shell } from "@/src/components/ui";
import { getTarefasPendentes } from "@/src/lib/projuris-api";

export default async function PendenciasPage() {
  const tarefas = await getTarefasPendentes();
  const pendingCount = tarefas.data.filter((task) => task.status !== "Concluída").length;

  return (
    <Shell>
      <section>
        <PageHeading
          eyebrow="Pendências"
          title="Tarefas Atrasadas"
          aside={`${pendingCount} pendentes`}
          demo={tarefas.demo}
        >
          Tarefas com prazo vencido que exigem atenção imediata da equipe.
        </PageHeading>
        <ErrorNote message={tarefas.error} />
        <PendenciasView tarefas={tarefas.data} />
      </section>
    </Shell>
  );
}
