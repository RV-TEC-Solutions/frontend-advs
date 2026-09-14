import { getTvPresentationData } from "@/src/lib/tv-data";
import { TvPresentation } from "@/src/components/tv-presentation";

export const dynamic = "force-dynamic";

export default async function ProcessoDetalhePage() {
  const data = await getTvPresentationData();
  return <TvPresentation data={data} initialSlideIndex={0} />;
}
