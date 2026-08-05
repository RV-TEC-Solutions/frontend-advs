import { AniversariantesView } from "@/src/components/client-views";
import { PageHeader, Surface } from "@/src/components/ui";
import { getShortDateLabel } from "@/src/lib/date";
import { aniversariantes } from "@/src/lib/mock-data";

export default function AniversariantesPage() {
  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={getShortDateLabel()}
        title="Felicitações"
        meta={<span>{aniversariantes.length} colaboradores cadastrados</span>}
      >
        Celebração institucional dos aniversariantes por mês.
      </PageHeader>
      <Surface>
        <AniversariantesView aniversariantes={aniversariantes} />
      </Surface>
    </div>
  );
}
