import { AniversariantesView } from "@/src/components/client-views";
import { Shell } from "@/src/components/ui";
import { aniversariantes } from "@/src/lib/mock-data";

export default function AniversariantesPage() {
  return (
    <Shell>
      <AniversariantesView aniversariantes={aniversariantes} />
    </Shell>
  );
}
