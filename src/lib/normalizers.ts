import type {
  Audiencia,
  MetricaDashboard,
  ProcessoDetalhe,
  ProcessoResumo,
  ProcessoStatus,
  ProcessoTipo,
  ProjurisIndicator,
  ProjurisIndicatorSegment,
  ProjurisOfficeOverview,
  Tarefa,
} from "@/src/types";
import { getFortalezaDateParam } from "@/src/lib/date";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Fortaleza",
});

const moneyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function normalizeIndicadores(raw: unknown): MetricaDashboard[] {
  const data = asRecord(raw);

  return [
    {
      id: "processos",
      title: "Processos",
      value: numberField(data, "totalIndicadorTodos"),
      description: "Total monitorado",
      detail: "Carteira geral",
      href: "/processos",
      accent: "accent",
    },
    {
      id: "movimentados",
      title: "Movimentados",
      value: numberField(data, "totalIndicadorMovimentados"),
      description: "Com andamento recente",
      detail: "Em acompanhamento",
      href: "/processos",
      accent: "blue",
    },
    {
      id: "parados",
      title: "Parados",
      value: numberField(data, "totalIndicadorParados"),
      description: "Sem movimentação",
      detail: "Requer triagem",
      href: "/processos",
      accent: "red",
    },
    {
      id: "incompletos",
      title: "Incompletos",
      value: numberField(data, "totalIndicadorIncompletos"),
      description: "Cadastros pendentes",
      detail: "Regularizar",
      href: "/processos",
      accent: "amber",
    },
  ];
}

const PROJURIS_INDICATOR_META: Record<ProjurisIndicator["id"], { title: string; segments: Array<Omit<ProjurisIndicatorSegment, "value">> }> = {
  TAREFA: {
    title: "Tarefas",
    segments: [
      { id: "tarefa-atrasada", label: "atrasadas" },
      { id: "tarefa-hoje", label: "hoje" },
      { id: "tarefa-futura", label: "futuras" },
    ],
  },
  INTIMACAO: {
    title: "Intimações",
    segments: [{ id: "intimacao-pendente", label: "pendentes" }],
  },
  ANDAMENTO: {
    title: "Andamentos",
    segments: [
      { id: "andamento-nao-lidos", label: "não lidos" },
      { id: "andamento-lidos", label: "lidos" },
    ],
  },
  AUDIENCIA: {
    title: "Audiências",
    segments: [
      { id: "audiencia-atrasada", label: "atrasadas" },
      { id: "audiencia-hoje", label: "hoje" },
      { id: "audiencia-futura", label: "futuras" },
    ],
  },
  COMPROMISSO: {
    title: "Compromissos",
    segments: [
      { id: "compromisso-atrasada", label: "atrasados" },
      { id: "compromisso-hoje", label: "hoje" },
      { id: "compromisso-futura", label: "futuros" },
    ],
  },
};

export function normalizeVisaoEscritorio(raw: unknown): ProjurisOfficeOverview {
  const data = asRecord(raw);
  const records = arrayField(data, ["indicadorTypeWs"]);
  const byType = new Map(
    records.map((item) => {
      const record = asRecord(item);
      return [stringField(record, "tipoIndicador"), record] as const;
    }),
  );

  const indicators = (Object.keys(PROJURIS_INDICATOR_META) as ProjurisIndicator["id"][]).map((id) => {
    const record = byType.get(id);
    if (!record) return { id, title: PROJURIS_INDICATOR_META[id].title, total: null, segments: [] };

    const rawTotal = record.total;
    const total =
      typeof rawTotal === "number" && Number.isFinite(rawTotal)
        ? rawTotal
        : typeof rawTotal === "string" && rawTotal.trim() !== "" && Number.isFinite(Number(rawTotal))
          ? Number(rawTotal)
          : null;

    const values = new Map(
      arrayField(record, ["indicadores"]).map((item) => {
        const itemRecord = asRecord(item);
        return [stringField(itemRecord, "valor"), numberField(itemRecord, "chave")] as const;
      }),
    );

    return {
      id,
      title: PROJURIS_INDICATOR_META[id].title,
      total,
      segments: PROJURIS_INDICATOR_META[id].segments.map((segment) => ({
        ...segment,
        value: values.get(segment.id) ?? 0,
      })),
    };
  });

  return { dataBase: stringField(data, "dataBase") || getFortalezaDateParam(), indicators };
}

export function normalizeProcessos(raw: unknown): ProcessoResumo[] {
  const rows = arrayField(raw, [
    "processoConsultaResumoWs",
    "processos",
    "items",
    "content",
    "data",
  ]);

  return rows.map((item) => normalizeProcessoResumo(asRecord(item)));
}

export function normalizeProcessoDetalhe(raw: unknown): ProcessoDetalhe | null {
  const process = asRecord(raw);
  const codigoProcesso = numberField(process, "codigoProcesso");

  if (codigoProcesso === 0) return null;

  return {
    codigoProcesso,
    cliente: textField(process, "nomeCliente", "Cliente não informado"),
    numeroProcesso: textField(process, "numeroProcesso", "Número não informado"),
    situacao: normalizeStatus(process),
    assunto: textField(process, "assunto", "Assunto não informado"),
    orgao: textField(process, "orgao", "Órgão não informado"),
    orgaoJulgador: textField(process, "orgaoJulgador", "Órgão julgador não informado"),
    tipoOrgaoJulgador: textField(process, "tipoOrgaoJulgador", "Tipo não informado"),
    area: textField(process, "area", "Área não informada"),
    valorAcao: formatMoney(process.valorAcao),
    dataEncerramento: formatDate(process.dataEncerramento) ?? "Não informado",
    unidadeOrganizacionalAtual: nestedTextField(
      process.unidadeOrganizacionalAtual,
      "valor",
      "Unidade não informada",
    ),
    envolvidos: arrayField(process.envolvidos, []).map((envolvido) => {
      const record = asRecord(envolvido);
      return {
        nome: textField(record, "nomeCompleto", "Parte não informada"),
        papel: textField(record, "envolvimento", "Parte"),
        cliente: Boolean(record.flagCliente),
      };
    }),
    responsaveis: normalizeResponsaveis(process.responsaveis),
    historico: arrayField(process.operacoesAuditoria, []).map((evento) => {
      const record = asRecord(evento);
      return {
        tipo: humanize(textField(record, "tipo", "Evento")),
        usuario: nestedTextField(record.usuario, "nomeCompleto", "Usuário não informado"),
        data: formatDate(record.data) ?? "Não informado",
      };
    }),
  };
}

export function normalizeAudiencias(raw: unknown): Audiencia[] {
  const rows = arrayField(raw, [
    "tarefaConsultaResumoResultadoWs",
    "audiencias",
    "audienciaConsultaResumoWs",
    "audienciaWs",
    "items",
    "content",
    "data",
  ]);

  return rows.map((item, index) => {
    const record = asRecord(item);
    const processNumber =
      stringField(record, "numeroProcesso") ||
      stringField(record, "processNumber") ||
      stringField(record, "identificador") ||
      extractProcessNumber(stringField(record, "descricao")) ||
      "Não informado";

    const identificadorModulo = stringField(record, "identificadorModulo");
    const vinculo = identificadorModulo ? `${identificadorModulo} · ${processNumber}` : processNumber;
    const rawType =
      stringField(record, "nomeTarefaTipo") ||
      stringField(record, "tipo") ||
      stringField(record, "tipoAudiencia");
    const rawStatus =
      stringField(record, "nomeSituacao") ||
      stringField(record, "status") ||
      stringField(record, "situacao");
    const description = stringField(record, "descricao");
    const rawFormat = `${rawType} ${stringField(record, "formato")} ${stringField(record, "local")} ${description}`;
    const dataPrevista =
      numberField(record, "dataPrevista") ||
      numberField(record, "dataInicio") ||
      numberField(record, "dataAudiencia") ||
      numberField(record, "data");
    const horaPrevista = numberField(record, "horaPrevista");
    const dataFatal = numberField(record, "dataFatal");
    const horaFatal = numberField(record, "horaFatal");
    const clientes = arrayField(record.clientes, []).map(String).map(cleanText).filter(Boolean);
    const responsaveisRaw = arrayField(record.responsaveis, []);
    const responsaveis =
      responsaveisRaw.length > 0
        ? normalizeResponsaveis(record.responsaveis)
        : nestedTextField(record.responsavel, "nomeCompleto", "")
          ? [nestedTextField(record.responsavel, "nomeCompleto", "")]
          : [];

    return {
      id: String(record.codigoTarefaEvento ?? record.codigoAudiencia ?? record.codigoTarefa ?? index),
      time: dataPrevista
        ? horaPrevista
          ? `${formatDate(dataPrevista)} ${formatTimeMs(horaPrevista)}`
          : formatDate(dataPrevista) ?? "--:--"
        : "--:--",
      fatalTime: dataFatal
        ? horaFatal
          ? `${formatDate(dataFatal)} ${formatTimeMs(horaFatal)}`
          : formatDate(dataFatal) ?? undefined
        : undefined,
      vinculo,
      processNumber,
      client: clientes.length > 0 ? clientes.join(", ") : "Cliente não informado",
      court:
        stringField(record, "orgaoJulgador") ||
        stringField(record, "vara") ||
        "Órgão não informado",
      lawyer: responsaveis[0] || "Responsável não informado",
      type: rawType || "Audiência",
      description: description || "Sem descrição",
      format: /virtual|online|remot/i.test(rawFormat) ? "Virtual" : "Presencial",
      status: normalizeAudienciaStatus(rawStatus, dataPrevista),
      location: stringField(record, "local") || undefined,
      owners: responsaveis,
      ownerInitials: responsaveis.map(getInitials),
    };
  });
}

export function normalizeTarefas(raw: unknown): Tarefa[] {
  const rows = arrayField(raw, [
    "tarefas",
    "tarefaConsultaResumoWs",
    "tarefaConsultaResumoResultadoWs",
    "tarefaWs",
    "items",
    "content",
    "data",
  ]);

  return rows.map((item, index) => {
    const record = asRecord(item);
    const expected = record.dataPrazo ?? record.dataPrevista ?? record.dataTarefaFim;
    const owners = getTaskOwners(record);

    return {
      id: String(record.codigoTarefa ?? record.codigoTarefaEvento ?? record.id ?? index),
      overdueDays: calculateOverdueDays(expected),
      title:
        stringField(record, "titulo") ||
        stringField(record, "nomeTarefaTipo") ||
        stringField(record, "descricao") ||
        stringField(record, "nome") ||
        "Tarefa sem título",
      owner: owners[0],
      owners,
      category:
        stringField(record, "categoria") ||
        stringField(record, "nomeTarefaTipo") ||
        stringField(record, "tipoClassificacao") ||
        "Tarefa",
      description: stringField(record, "descricao") || "Sem descrição detalhada",
      expectedDate: formatDate(expected) ?? "Data não informada",
      processNumber: stringField(record, "numeroProcesso") || undefined,
      client: firstText(record.clientes),
      priority: normalizePriority(record),
      status: normalizeTaskStatus(
        stringField(record, "status") ||
          stringField(record, "situacao") ||
          stringField(record, "nomeSituacao"),
      ),
    };
  });
}

function normalizeProcessoResumo(process: Record<string, unknown>): ProcessoResumo {
  const codigoProcesso = numberField(process, "codigoProcesso");
  const ultimaModificacao = toDate(process.dataUltimaModificacao);

  return {
    codigoProcesso,
    cliente: textField(process, "nomeCliente", "Cliente não informado"),
    envolvimentoCliente: textField(process, "envolvimentoCliente", "Cliente"),
    envolvido: stringField(process, "nomeEnvolvido") || undefined,
    envolvimentoEnvolvido: stringField(process, "envolvimentoEnvolvido") || undefined,
    numeroProcesso: textField(process, "numeroProcesso", "Número não informado"),
    assunto: textField(process, "assunto", "Assunto não informado"),
    orgaoJulgador: textField(process, "orgaoJulgador", "Sem órgão julgador informado"),
    tipoOrgaoJulgador: textField(process, "tipoOrgaoJulgador", "Administrativo"),
    status: normalizeStatus(process),
    tipo: normalizeProcessType(process.flProcessoTipo),
    responsaveis: normalizeResponsaveis(process.responsaveis),
    ultimaModificacao: ultimaModificacao ? dateFormatter.format(ultimaModificacao) : undefined,
    ultimaModificacaoTimestamp: ultimaModificacao?.getTime(),
    hasDetails: codigoProcesso > 0,
  };
}

function normalizeStatus(process: Record<string, unknown>): ProcessoStatus {
  if (Boolean(process.flEncerrado) || stringField(process, "situacao") === "Encerrado") {
    return "Encerrado";
  }
  if (Boolean(process.flParado)) return "Parado";
  if (Boolean(process.flMovimentado)) return "Movimentado";
  return "Ativo";
}

function normalizeProcessType(value: unknown): ProcessoTipo {
  return value === "E" || value === "Extrajudicial" ? "Extrajudicial" : "Judicial";
}

function normalizeAudienciaStatus(value: string, dataPrevista: number): Audiencia["status"] {
  const normalized = value.toLowerCase();
  if (normalized.includes("atras") || normalized.includes("vencid")) return "Atrasada";
  if (normalized.includes("hoje")) return "Hoje";
  if (normalized.includes("conclu")) return "Concluída";
  if (normalized.includes("andamento")) return "Em andamento";
  if (normalized.includes("pendente")) return "Pendente";

  const date = toDate(dataPrevista);
  if (date) {
    const today = getFortalezaDateParam();
    const itemDate = getFortalezaDateParam(date);
    if (itemDate === today) return "Hoje";
    if (itemDate < today) return "Atrasada";
  }

  return "Agendada";
}

function normalizeTaskStatus(value: string): Tarefa["status"] {
  const normalized = value.toLowerCase();
  if (normalized.includes("conclu")) return "Concluída";
  if (normalized.includes("andamento")) return "Em andamento";
  return "Atrasada";
}

function normalizePriority(record: Record<string, unknown>): Tarefa["priority"] {
  const value = `${stringField(record, "prioridade")} ${stringField(record, "urgencia")}`.toLowerCase();
  if (value.includes("crit")) return "Crítica";
  if (value.includes("alta")) return "Alta";
  return "Média";
}

function getTaskOwners(record: Record<string, unknown>): string[] {
  const responsaveis = normalizeResponsaveis(record.responsaveis);
  const principal = nestedTextField(record.responsavel, "nomeCompleto", "");
  const usuarioResponsaveis = stringField(record, "usuarioResponsaveis")
    .split(",")
    .map(cleanText)
    .filter(Boolean);
  const owners = [...(principal ? [principal] : []), ...responsaveis, ...usuarioResponsaveis];
  const unique = Array.from(new Set(owners));

  return unique.length > 0 ? unique : ["Responsável não informado"];
}

function normalizeResponsaveis(value: unknown): string[] {
  return arrayField(value, [])
    .map((item) => textField(asRecord(item), "nomeCompleto", ""))
    .filter(Boolean);
}

function firstText(value: unknown): string | undefined {
  return arrayField(value, [])
    .map(String)
    .map(cleanText)
    .find(Boolean);
}

function extractProcessNumber(value: string): string {
  return value.match(/\b(?:PRO\.\d+|\d{7}-\d{2}\.\d{4}\.\d\.\d{2}\.\d{4})\b/)?.[0] ?? "";
}

function arrayField(raw: unknown, keys: string[] | readonly string[]): unknown[] {
  if (Array.isArray(raw)) return raw;

  const record = asRecord(raw);
  for (const key of keys) {
    const value = record[key];
    if (Array.isArray(value)) return value;
  }

  return [];
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function numberField(record: Record<string, unknown>, key: string): number {
  const value = record[key];
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
}

function stringField(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? cleanText(value) : "";
}

function textField(record: Record<string, unknown>, key: string, fallback: string): string {
  return stringField(record, key) || fallback;
}

function nestedTextField(value: unknown, key: string, fallback: string): string {
  return textField(asRecord(value), key, fallback);
}

function formatDate(value: unknown): string | null {
  const date = toDate(value);
  return date ? dateFormatter.format(date) : null;
}

function toDate(value: unknown): Date | null {
  if (typeof value === "number" && Number.isFinite(value)) return new Date(value);
  if (typeof value === "string" && value.trim()) {
    const parsed = new Date(value);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function formatMoney(value: unknown): string {
  return typeof value === "number" && Number.isFinite(value)
    ? moneyFormatter.format(value)
    : "Valor não informado";
}

function calculateOverdueDays(value: unknown): number {
  const date = toDate(value);
  if (!date) return 0;

  const diff = Date.now() - date.getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

function cleanText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function humanize(value: string): string {
  const text = value.toLowerCase().replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function formatTimeMs(timeMs: number): string {
  const hours = Math.floor(timeMs / 3_600_000) % 24;
  const minutes = Math.floor((timeMs % 3_600_000) / 60_000);
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

function getInitials(name: string): string {
  const parts = name.split(" ").filter(Boolean);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
