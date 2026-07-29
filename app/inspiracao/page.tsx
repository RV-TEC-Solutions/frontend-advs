import { InspiracaoView } from "@/src/components/client-views";
import { Shell } from "@/src/components/ui";
import { frases } from "@/src/lib/mock-data";

export default function InspiracaoPage() {
  return (
    <Shell>
      <InspiracaoView frases={frases} />
    </Shell>
  );
}
