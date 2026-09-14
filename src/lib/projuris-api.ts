import net from "node:net";
import {
  normalizeAudiencias,
  normalizeIndicadores,
  normalizeProcessoDetalhe,
  normalizeProcessos,
  normalizeTarefas,
  normalizeVisaoEscritorio,
} from "@/src/lib/normalizers";
import { getFixture } from "@/src/lib/fixtures";
import type {
  ApiBlock,
  Audiencia,
  HomeDashboard,
  MetricaDashboard,
  ProcessoDetalhe,
  ProcessoResumo,
  ProcessosDashboard,
  ProjurisOfficeOverview,
  Tarefa,
} from "@/src/types";

// O docker-compose publica a API interna (8000) na porta 8002 do host.
// Em outro ambiente, defina PROJURIS_API_URL sem precisar alterar o código.
const API_BASE_URL = process.env.PROJURIS_API_URL || "http://localhost:8002";
const LOCAL_API_CHECK_TTL_MS = 2_000;

const localApiChecks = new Map<
  string,
  {
    expiresAt: number;
    promise: Promise<string | undefined>;
  }
>();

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
  const firstCode = processos.data.find((processo) => processo.hasDetails)?.codigoProcesso;
  const destaque = firstCode
    ? await getProcessoDetalhe(firstCode)
    : block<ProcessoDetalhe | null>(null);

  return { metricas, processos, destaque };
}

export async function getIndicadores(): Promise<ApiBlock<MetricaDashboard[]>> {
  const result = await safeGetJson("/api/v1/indicadores");
  return normalizeBlock(result, normalizeIndicadores, []);
}

export async function getVisaoEscritorio(): Promise<ApiBlock<ProjurisOfficeOverview>> {
  const result = await safeGetJson("/api/v1/escritorio/visao");
  return normalizeBlock(result, normalizeVisaoEscritorio, {
    dataBase: "",
    indicators: [],
  });
}

export async function getProcessos(): Promise<ApiBlock<ProcessoResumo[]>> {
  const result = await safeGetJson("/api/v1/consultas");
  return normalizeBlock(result, normalizeProcessos, []);
}

export async function getProcessoDetalhe(
  codigoProcesso: number,
): Promise<ApiBlock<ProcessoDetalhe | null>> {
  const result = await safeGetJson(`/api/v1/processo/${codigoProcesso}`);
  return normalizeBlock(result, normalizeProcessoDetalhe, null);
}

export async function getAudiencias(): Promise<ApiBlock<Audiencia[]>> {
  const result = await safeGetJson(
    "/api/v1/tarefas/audiencias?visaoEscritorio=false&filtroTarefaCompromisso=TAREFA&tipoClassificacao=AUDIENCIA",
  );
  return normalizeBlock(result, normalizeAudiencias, []);
}

export async function getTarefasPendentes(): Promise<ApiBlock<Tarefa[]>> {
  const result = await safeGetJson("/api/v1/tarefas/pendentes?visaoEscritorio=true");
  return normalizeBlock(result, normalizeTarefas, []);
}

export async function getTarefasHoje(): Promise<ApiBlock<Tarefa[]>> {
  const result = await safeGetJson("/api/v1/tarefas/hoje");
  return normalizeBlock(result, normalizeTarefas, []);
}

async function safeGetJson(path: string): Promise<ApiResult<unknown>> {
  if (process.env.DASHBOARD_USE_FIXTURES === "true") {
    const fixture = getFixture(path);
    return fixture === null ? { data: null, empty: true } : { data: fixture, empty: false };
  }

  const localApiError = await getLocalApiUnavailableMessage(API_BASE_URL);
  if (localApiError) {
    return {
      data: null,
      empty: false,
      error: localApiError,
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const body = await readBody(response);

    if (!response.ok) {
      if (isEmptyResponse(response.status, body)) return { data: null, empty: true };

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
      error: formatFetchError(error, path),
    };
  }
}

function normalizeBlock<T>(
  result: ApiResult<unknown>,
  normalize: (raw: unknown) => T,
  emptyValue: T,
): ApiBlock<T> {
  if (result.empty) return block(emptyValue);
  if (result.error) return block(emptyValue, result.error);
  return block(normalize(result.data));
}

function block<T>(data: T, error?: string): ApiBlock<T> {
  return { data, error };
}

function formatFetchError(error: unknown, path: string): string {
  if (isConnectionRefused(error)) return getApiConnectionMessage(API_BASE_URL);
  return error instanceof Error ? error.message : `Falha ao carregar ${path}.`;
}

function isConnectionRefused(error: unknown): boolean {
  if (!(error instanceof Error)) return false;

  const cause = (error as Error & { cause?: unknown }).cause;
  return (
    typeof cause === "object" &&
    cause !== null &&
    "code" in cause &&
    (cause as { code?: unknown }).code === "ECONNREFUSED"
  );
}

async function getLocalApiUnavailableMessage(baseUrl: string): Promise<string | undefined> {
  const endpoint = parseLocalHttpEndpoint(baseUrl);
  if (!endpoint) return undefined;

  const cacheKey = `${endpoint.hostname}:${endpoint.port}`;
  const cached = localApiChecks.get(cacheKey);
  if (cached && cached.expiresAt > Date.now()) return cached.promise;

  const promise = canConnect(endpoint.hostname, endpoint.port).then((isAvailable) =>
    isAvailable ? undefined : getApiConnectionMessage(baseUrl),
  );

  localApiChecks.set(cacheKey, {
    expiresAt: Date.now() + LOCAL_API_CHECK_TTL_MS,
    promise,
  });

  return promise;
}

function parseLocalHttpEndpoint(baseUrl: string): { hostname: string; port: number } | null {
  try {
    const url = new URL(baseUrl);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    if (!isLocalHostname(url.hostname)) return null;

    return {
      hostname: url.hostname,
      port: Number(url.port || (url.protocol === "https:" ? 443 : 80)),
    };
  } catch {
    return null;
  }
}

function isLocalHostname(hostname: string): boolean {
  return hostname === "localhost" || hostname === "127.0.0.1" || hostname === "::1";
}

function canConnect(hostname: string, port: number): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = net.createConnection({ host: hostname, port });
    let settled = false;

    const finish = (isAvailable: boolean) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      resolve(isAvailable);
    };

    socket.setTimeout(500);
    socket.once("connect", () => finish(true));
    socket.once("timeout", () => finish(false));
    socket.once("error", () => finish(false));
  });
}

function getApiConnectionMessage(baseUrl: string): string {
  return `Backend ADV indisponível em ${baseUrl}. Inicie a API em backend_advs ou ajuste PROJURIS_API_URL.`;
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
