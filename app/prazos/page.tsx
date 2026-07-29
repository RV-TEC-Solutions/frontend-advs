import { EmptyState, PageHeading, Shell } from "@/src/components/ui";

export default function PrazosPage() {
  return (
    <Shell>
      <section>
        <PageHeading eyebrow="Agenda diária" title="Prazos Processuais" aside="Endpoint pendente">
          Esta tela está reservada para a integração do endpoint de prazos processuais.
        </PageHeading>
        <EmptyState
          title="Endpoint de prazos não conectado"
          description="Assim que a API expuser a fonte correta, esta tela passa a consumir dados reais."
        />
      </section>
    </Shell>
  );
}
