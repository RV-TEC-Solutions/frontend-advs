import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ManualRefreshButton } from "@/src/components/app-shell";
import {
  EmptyState,
  ErrorNotice,
  InfoGrid,
  PageHeader,
  SectionHeader,
  StatusBadge,
  Surface,
} from "@/src/components/ui";
import { getShortTimeLabel } from "@/src/lib/date";
import { getProcessoDetalhe } from "@/src/lib/projuris-api";

export const dynamic = "force-dynamic";

export default async function ProcessoDetalhePage({
  params,
}: {
  params: Promise<{ codigoProcesso: string }>;
}) {
  const { codigoProcesso } = await params;
  const numericCode = Number(codigoProcesso);
  const invalidCode = !Number.isInteger(numericCode) || numericCode <= 0;
  const processo = invalidCode ? { data: null, error: "Código de processo inválido." } : await getProcessoDetalhe(numericCode);
  const detail = processo.data;

  return (
    <div className="dashboard-page">
      <PageHeader
        eyebrow={invalidCode ? "Código inválido" : `Processo #${numericCode}`}
        title={detail?.cliente ?? "Ficha de Processo"}
        meta={
          <>
            <span>Atualizado {getShortTimeLabel()}</span>
            <ManualRefreshButton />
          </>
        }
      >
        Dados detalhados do processo selecionado.
      </PageHeader>

      <Link className="quiet-button back-link" href="/processos">
        <ArrowLeft size={16} aria-hidden="true" />
        Voltar para processos
      </Link>

      <ErrorNotice message={processo.error} />

      {!detail && !processo.error && (
        <EmptyState title="Processo não encontrado" description="A API não retornou dados para este código." />
      )}

      {detail && (
        <div className="detail-layout">
          <Surface className="detail-hero">
            <div className="detail-title-row">
              <div>
                <span className="row-code">#{detail.codigoProcesso}</span>
                <h2>{detail.cliente}</h2>
                <p>{detail.numeroProcesso}</p>
              </div>
              <StatusBadge>{detail.situacao}</StatusBadge>
            </div>
            <InfoGrid
              rows={[
                ["Área", detail.area],
                ["Assunto", detail.assunto],
                ["Órgão", detail.orgao],
                ["Vara / órgão julgador", detail.orgaoJulgador],
                ["Tipo de órgão", detail.tipoOrgaoJulgador],
                ["Valor da ação", detail.valorAcao],
                ["Data de encerramento", detail.dataEncerramento],
                ["Unidade atual", detail.unidadeOrganizacionalAtual],
              ]}
            />
          </Surface>

          <Surface tone="soft">
            <SectionHeader title="Partes e envolvidos" />
            <div className="party-list">
              {detail.envolvidos.length === 0 && (
                <EmptyState title="Sem envolvidos" description="Nenhuma parte foi retornada para este processo." />
              )}
              {detail.envolvidos.map((parte) => (
                <article key={`${parte.nome}-${parte.papel}`} className="party-row">
                  <div>
                    <strong>{parte.nome}</strong>
                    <span>{parte.papel}</span>
                  </div>
                  {parte.cliente && <StatusBadge tone="teal">Cliente</StatusBadge>}
                </article>
              ))}
            </div>
          </Surface>

          <Surface tone="soft">
            <SectionHeader title="Responsáveis" />
            <div className="responsible-list">
              {detail.responsaveis.length === 0 && (
                <EmptyState title="Sem responsáveis" description="Responsável não informado pela API." />
              )}
              {detail.responsaveis.map((owner) => (
                <span key={owner}>{owner}</span>
              ))}
            </div>
          </Surface>

          <Surface>
            <SectionHeader title="Histórico" />
            <div className="history-list">
              {detail.historico.length === 0 && (
                <EmptyState title="Sem histórico" description="Nenhum evento foi retornado para este processo." />
              )}
              {detail.historico.map((event, index) => (
                <article key={`${event.tipo}-${index}`} className="history-row">
                  <time>{event.data}</time>
                  <strong>{event.tipo}</strong>
                  <span>{event.usuario}</span>
                </article>
              ))}
            </div>
          </Surface>
        </div>
      )}
    </div>
  );
}
