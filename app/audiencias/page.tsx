import { AudienciasView } from "@/src/components/client-views";
import { ErrorNote, PageHeading, Shell } from "@/src/components/ui";
import { getAudiencias } from "@/src/lib/projuris-api";

export default async function AudienciasPage() {
  const audiencias = await getAudiencias();

  return (
    <Shell>
      <section>
        <PageHeading
          eyebrow="Agenda forense"
          title="Audiências de Hoje"
          aside={`${audiencias.data.length} agendadas`}
        />
        <ErrorNote message={audiencias.error} />
        <AudienciasView audiencias={audiencias.data} />
      </section>
    </Shell>
  );
}
