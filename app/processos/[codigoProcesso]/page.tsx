import {
  BackToProcesses,
  EmptyState,
  ErrorNote,
  PageHeading,
  ProcessDetailContent,
  Shell,
} from "@/src/components/ui";
import { getProcessoDetalhe } from "@/src/lib/projuris-api";

interface ProcessDetailPageProps {
  params: Promise<{
    codigoProcesso: string;
  }>;
}

export default async function ProcessDetailPage({ params }: ProcessDetailPageProps) {
  const { codigoProcesso } = await params;
  const code = Number(codigoProcesso);
  const process = Number.isFinite(code)
    ? await getProcessoDetalhe(code)
    : { data: null, error: "Código de processo inválido." };

  return (
    <Shell>
      <section>
        <BackToProcesses />
        <PageHeading
          eyebrow={`Processo ${Number.isFinite(code) ? code : ""}`}
          title={process.data?.cliente ?? "Detalhe do processo"}
          aside={process.data?.numeroProcesso}
          demo={process.demo}
        />
        <ErrorNote message={process.error} />
        {!process.data && (
          <EmptyState
            title="Processo não encontrado"
            description="Não há ficha disponível para o código informado."
          />
        )}
        {process.data && <ProcessDetailContent process={process.data} />}
      </section>
    </Shell>
  );
}
