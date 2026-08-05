import { InspiracaoView } from "@/src/components/client-views";
import { PageHeader } from "@/src/components/ui";
import { frases } from "@/src/lib/mock-data";

export default function InspiracaoPage() {
  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="Institucional" title="Inspiração">
        Frases institucionais em rotação manual.
      </PageHeader>
      <InspiracaoView frases={frases} />
    </div>
  );
}
