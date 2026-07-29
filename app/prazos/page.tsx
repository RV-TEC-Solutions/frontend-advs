import { PrazosView } from "@/src/components/client-views";
import { ErrorNote, PageHeading, Shell } from "@/src/components/ui";
import { getPrazosPendentes } from "@/src/lib/projuris-api";

export const dynamic = "force-dynamic";

export default async function PrazosPage() {
  const prazos = await getPrazosPendentes();

  return (
    <Shell>
      <section>
        <PageHeading
          eyebrow="Agenda diária"
          title="Prazos Processuais"
          aside={`${prazos.data.length} encontrados`}
        >
          Tarefas do ProJuris com data fatal normalizada como prazo processual.
        </PageHeading>
        <ErrorNote message={prazos.error} />
        <PrazosView prazos={prazos.data} />
      </section>
    </Shell>
  );
}
