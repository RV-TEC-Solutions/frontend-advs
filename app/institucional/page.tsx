import { Landmark } from "lucide-react";
import { InfoGrid, PageHeader, SectionHeader, Surface } from "@/src/components/ui";
import { institucional } from "@/src/lib/mock-data";

export default function InstitucionalPage() {
  return (
    <div className="dashboard-page">
      <PageHeader eyebrow="Identidade" title="Missão & Valores">
        Base institucional para orientar a rotina da operação jurídica.
      </PageHeader>

      <div className="institutional-grid">
        <Surface className="mission-panel">
          <Landmark size={28} aria-hidden="true" />
          <InfoGrid
            rows={[
              ["Missão", institucional.mission],
              ["Princípios", institucional.principles],
            ]}
          />
        </Surface>

        <Surface tone="soft">
          <SectionHeader title="Valores" />
          <div className="value-grid">
            {institucional.values.map((value) => (
              <span key={value}>{value}</span>
            ))}
          </div>
        </Surface>

        {institucional.cards.map((card) => (
          <Surface key={card.id} tone="soft">
            <SectionHeader title={card.title}>{card.body}</SectionHeader>
          </Surface>
        ))}
      </div>
    </div>
  );
}
