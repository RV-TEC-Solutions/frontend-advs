import {
  normalizeAudiencias,
  normalizeIndicadores,
  normalizeProcessoDetalhe,
  normalizeProcessos,
  normalizeTarefas,
} from "@/src/lib/normalizers";
import {
  sampleAudiencias,
  sampleMetricas,
  sampleProcessoDetalhe,
  sampleProcessos,
  sampleTarefas,
} from "@/src/lib/sample-data";
import type {
  ApiBlock,
  Audiencia,
  HomeDashboard,
  MetricaDashboard,
  ProcessoDetalhe,
  ProcessoResumo,
  ProcessosDashboard,
  Tarefa,
} from "@/src/types";

const API_BASE_URL = process.env.PROJURIS_API_URL || "http://localhost:8000";

type ApiResult<T> = {
  data: T | null;
  error?: string;
  empty: boolean;
};

export async function getHomeDashboard(): Promise<HomeDashboard> {
  const [metricas, audiencias, tarefas] = await Promise.all([
    getIndicadores(),
    getAudiencias(),
    getTarefasPendentes(),
  ]);

  return { metricas, audiencias, tarefas };
}

export async function getProcessosDashboard(): Promise<ProcessosDashboard> {
  const [metricas, processos] = await Promise.all([getIndicadores(), getProcessos()]);
  const firstCode = processos.data[0]?.codigoProcesso;
  const destaque = firstCode
    ? await getProcessoDetalhe(firstCode)
    : block<ProcessoDetalhe | null>(null);

  return { metricas, processos, destaque };
}

export async function getIndicadores(): Promise<ApiBlock<MetricaDashboard[]>> {
  const result = await safeGetJson("/api/v1/indicadores");
  return withFallback(normalizeBlock(result, normalizeIndicadores, []), sampleMetricas);
}

export async function getProcessos(): Promise<ApiBlock<ProcessoResumo[]>> {
  const result = await safeGetJson("/api/v1/consultas");
  return withFallback(normalizeBlock(result, normalizeProcessos, []), sampleProcessos);
}

export async function getProcessoDetalhe(
  codigoProcesso: number,
): Promise<ApiBlock<ProcessoDetalhe | null>> {
  const result = await safeGetJson(`/api/v1/processo/${codigoProcesso}`);
  return withFallback(
    normalizeBlock(result, normalizeProcessoDetalhe, null),
    sampleProcessoDetalhe(codigoProcesso),
  );
}

export async function getAudiencias(): Promise<ApiBlock<Audiencia[]>> {
  const result = await safeGetJson("/api/v1/audiencias?visaoEscritorio=true");
  return withFallback(normalizeBlock(result, normalizeAudiencias, []), sampleAudiencias);
}

export async function getTarefasPendentes(): Promise<ApiBlock<Tarefa[]>> {
  const result = await safeGetJson("/api/v1/tarefas/pendentes?visaoEscritorio=true");
  return withFallback(normalizeBlock(result, normalizeTarefas, []), sampleTarefas);
}

async function safeGetJson(path: string): Promise<ApiResult<unknown>> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: 60 },
    });
    const body = await readBody(response);

    if (!response.ok) {
      if (isEmptyResponse(response.status, body)) {
        return { data: null, empty: true };
      }

      return {
        data: null,
        empty: false,
        error: getErrorMessage(body) || `Falha ao carregar ${path}.`,
      };
    }

    return { data: body, empty: false };
  } catch (error) {
    return {
      data: null,
      empty: false,
      error: error instanceof Error ? error.message : `Falha ao carregar ${path}.`,
    };
  }
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text();
  if (!text) return null;

  try {
    return JSON.parse(text) as unknown;
  } catch {
    return text;
  }
}

function normalizeBlock<T>(
  result: ApiResult<unknown>,
  normalize: (raw: unknown) => T,
  emptyValue: T,
): ApiBlock<T> {
  if (result.empty) return block(emptyValue);
  if (result.error) return block(emptyValue, result.error);
  return block(normalize(result.data), undefined);
}

function block<T>(data: T, error?: string): ApiBlock<T> {
  return { data, error };
}

/**
 * Quando o backend está indisponível ou não retorna registros, usamos dados de
 * demonstração para que o painel permaneça legível na pré-visualização. O bloco
 * é marcado com `demo: true` para que a interface sinalize a origem dos dados.
 */
function withFallback<T>(current: ApiBlock<T>, fallback: T): ApiBlock<T> {
  const isEmpty = Array.isArray(current.data)
    ? current.data.length === 0
    : current.data == null;

  if (current.error || isEmpty) {
    return { data: fallback, demo: true };
  }

  return current;
}

function isEmptyResponse(status: number, body: unknown): boolean {
  if (status === 404) return true;
  const message = getErrorMessage(body);
  return status === 500 && message.startsWith("404:");
}

function getErrorMessage(body: unknown): string {
  if (typeof body === "string") return body;
  if (body && typeof body === "object" && "detail" in body) {
    const detail = (body as { detail?: unknown }).detail;
    return typeof detail === "string" ? detail : "";
  }
  return "";
}
