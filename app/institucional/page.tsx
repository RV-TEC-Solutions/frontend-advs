import { InstitutionalContent, PageHeading, Shell } from "@/src/components/ui";
import { institucional } from "@/src/lib/mock-data";

export default function InstitucionalPage() {
  return (
    <Shell>
      <section>
        <PageHeading eyebrow="Identidade institucional" title="Missão & Valores" />
        <InstitutionalContent content={institucional} />
      </section>
    </Shell>
  );
}
