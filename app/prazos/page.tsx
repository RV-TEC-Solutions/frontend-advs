import { EndpointPending, PageHeader } from "@/src/components/ui";
import { getShortDateLabel } from "@/src/lib/date";

export default function PrazosPage() {
  return (
    <div className="dashboard-page">
      <PageHeader eyebrow={getShortDateLabel()} title="Prazos Processuais">
        Espaço reservado para a próxima integração de prazos processuais.
      </PageHeader>
      <EndpointPending />
    </div>
  );
}
