import type {
  Audiencia,
  MetricaDashboard,
  PrazoProcessual,
  ProcessoDetalhe,
  ProcessoResumo,
  ProcessoStatus,
  ProcessoTipo,
  Tarefa,
} from "@/src/types";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "America/Fortaleza",
});

const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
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
      accent: "gold",
    },
    {
      id: "movimentados",
      title: "Movimentados",
      value: numberField(data, "totalIndicadorMovimentados"),
      description: "Com andamento recente",
      detail: "Em acompanhamento",
      href: "/processos",
      accent: "amber",
    },
    {
      id: "parados",
      title: "Parados",
      value: numberField(data, "totalIndicadorParados"),
      description: "Sem movimentação",
      detail: "Requer triagem",
      href: "/processos",
      accent: "coral",
    },
    {
      id: "incompletos",
      title: "Incompletos",
      value: numberField(data, "totalIndicadorIncompletos"),
      description: "Cadastros pendentes",
      detail: "Regularizar",
      href: "/processos",
      accent: "neutral",
    },
  ];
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

  if (codigoProcesso === 0) {
    return null;
  }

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
    prazos: [],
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
      "Não informado";
    const rawType = stringField(record, "tipo") || stringField(record, "tipoAudiencia");
    const rawStatus = stringField(record, "status") || stringField(record, "situacao");
    const rawFormat = `${stringField(record, "formato")} ${stringField(record, "local")}`;

    return {
      id: String(record.codigoAudiencia ?? record.codigoTarefa ?? processNumber ?? index),
      time: formatTime(record.dataInicio ?? record.dataAudiencia ?? record.data) ?? "--:--",
      processNumber,
      court:
        stringField(record, "orgaoJulgador") ||
        stringField(record, "vara") ||
        "Órgão não informado",
      lawyer:
        nestedTextField(record.responsavel, "nomeCompleto", "") ||
        normalizeResponsaveis(record.responsaveis)[0] ||
        "Responsável não informado",
      type: rawType || "Audiência",
      format: /virtual|online|remot/i.test(rawFormat) ? "Virtual" : "Presencial",
      status: normalizeAudienciaStatus(rawStatus),
      location: stringField(record, "local") || undefined,
    };
  });
}

export function normalizeTarefas(raw: unknown): Tarefa[] {
  const rows = taskRows(raw);

  return rows.map((item, index) => {
    const record = asRecord(item);
    const expected =
      record.dataPrazo ?? record.dataPrevista ?? record.dataFatal ?? record.dataTarefaFim;

    return {
      id: String(record.codigoTarefaEvento ?? record.codigoTarefa ?? record.id ?? index),
      overdueDays: calculateOverdueDays(expected),
      title:
        stringField(record, "titulo") ||
        stringField(record, "descricao") ||
        stringField(record, "nome") ||
        "Tarefa sem título",
      owner:
        nestedTextField(record.responsavel, "nomeCompleto", "") ||
        normalizeResponsaveis(record.responsaveis)[0] ||
        "Responsável não informado",
      category:
        stringField(record, "categoria") ||
        stringField(record, "tipoClassificacao") ||
        stringField(record, "nomeTarefaTipo") ||
        "Tarefa",
      expectedDate: formatDate(expected) ?? "Data não informada",
      priority: normalizePriority(record),
      status: normalizeTaskStatus(
        stringField(record, "status") ||
          stringField(record, "situacao") ||
          stringField(record, "nomeSituacao"),
      ),
    };
  });
}

export function normalizePrazos(raw: unknown): PrazoProcessual[] {
  return taskRows(raw)
    .map((item, index) => normalizePrazo(asRecord(item), index))
    .filter((prazo) => prazo.dataFatal !== "Data não informada")
    .sort((a, b) => sortPrazo(a.daysUntilDue, b.daysUntilDue));
}

function taskRows(raw: unknown): unknown[] {
  const rows = arrayField(raw, [
    "tarefas",
    "tarefaConsultaWs",
    "tarefaWs",
    "tarefaConsultaResumoResultadoWs",
    "tarefaConsultaResumoWs",
    "tarefaConsultaPendenteExecucaoWs",
    "tarefasPendentesExecucao",
    "items",
    "content",
    "data",
  ]);

  if (rows.length > 0) return rows;

  const groupedRows = arrayField(raw, ["tarefasAgrupadasDataTipoWs"]).flatMap((group) => {
    const groupRecord = asRecord(group);
    return arrayField(groupRecord, ["tarefaConsultaWs", "tarefaWs", "tarefas"]).map((task) => ({
      ...asRecord(task),
      dataTarefaFim: asRecord(task).dataTarefaFim ?? groupRecord.data,
      nomeTarefaTipo: asRecord(task).nomeTarefaTipo ?? groupRecord.nomeTarefaTipo,
    }));
  });

  if (groupedRows.length > 0) return groupedRows;

  const record = asRecord(raw);
  if (record.tarefaEventoWs || record.codigoTarefaEvento || record.codigoTarefa) {
    return [record];
  }

  return [];
}

function normalizeProcessoResumo(process: Record<string, unknown>): ProcessoResumo {
  const codigoProcesso = numberField(process, "codigoProcesso");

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
    ultimaModificacao: formatDate(process.dataUltimaModificacao) ?? undefined,
    hasDetails: codigoProcesso > 0,
  };
}

function normalizePrazo(record: Record<string, unknown>, index: number): PrazoProcessual {
  const event = asRecord(record.tarefaEventoWs);
  const source = Object.keys(event).length > 0 ? event : record;
  const type = asRecord(source.tipoTarefa);
  const status = asRecord(source.tarefaEventoSituacaoWs);
  const dataFatalRaw =
    source.dataFatal ??
    record.dataFatal ??
    source.dataLimite ??
    record.dataLimite ??
    record.dataPrazo ??
    record.dataTarefaFim;
  const dataPrevistaRaw =
    source.dataPrevista ??
    record.dataPrevista ??
    source.dataConclusaoPrevista ??
    record.dataConclusaoPrevista ??
    record.dataTarefaFim;
  const daysUntilDue = calculateDaysUntil(dataFatalRaw);
  const title =
    stringField(source, "titulo") ||
    stringField(source, "descricaoTarefa") ||
    stringField(source, "descricao") ||
    stringField(record, "descricao") ||
    stringField(record, "nome") ||
    nestedTextField(type, "valor", "") ||
    "Prazo sem título";

  return {
    id: String(
      source.codigoTarefaEvento ??
        record.codigoTarefaEvento ??
        source.codigoTarefa ??
        record.codigoTarefa ??
        record.id ??
        index,
    ),
    title,
    owner:
      normalizeResponsaveis(
        source.usuariosResponsaveis ??
          record.usuariosResponsaveis ??
          record.usuarioResponsaveis ??
          record.responsaveis,
      )[0] || "Responsável não informado",
    category:
      nestedTextField(type, "valor", "") ||
      stringField(record, "nomeTarefaTipo") ||
      stringField(record, "categoria") ||
      "Tarefa",
    processCode:
      numberField(record, "codigoProcesso") || numberField(source, "codigoProcesso") || undefined,
    processIdentifier:
      stringField(record, "identificadorModulo") ||
      stringField(source, "identificadorModulo") ||
      undefined,
    processNumber:
      stringField(record, "numeroProcesso") ||
      stringField(source, "numeroProcesso") ||
      undefined,
    dataBase: formatDate(source.dataBase ?? record.dataBase) ?? "Data não informada",
    dataPrevista: formatDate(dataPrevistaRaw) ?? "Data não informada",
    dataFatal: formatDate(dataFatalRaw) ?? "Data não informada",
    daysUntilDue,
    urgency: formatUrgency(daysUntilDue),
    priority: normalizePrazoPriority(daysUntilDue),
    status:
      nestedTextField(status, "situacao", "") ||
      stringField(source, "situacao") ||
      stringField(record, "situacao") ||
      stringField(source, "nomeSituacao") ||
      stringField(record, "nomeSituacao") ||
      "Pendente",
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

function normalizeAudienciaStatus(value: string): Audiencia["status"] {
  const normalized = value.toLowerCase();
  if (normalized.includes("conclu")) return "Concluída";
  if (normalized.includes("andamento")) return "Em andamento";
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

function normalizePrazoPriority(daysUntilDue: number | null): PrazoProcessual["priority"] {
  if (daysUntilDue !== null && daysUntilDue <= 0) return "Crítica";
  if (daysUntilDue !== null && daysUntilDue <= 3) return "Alta";
  return "Média";
}

function normalizeResponsaveis(value: unknown): string[] {
  return arrayField(value, [])
    .map((item) => {
      const record = asRecord(item);
      return (
        stringField(record, "nomeCompleto") ||
        stringField(record, "valor") ||
        stringField(record, "nome")
      );
    })
    .filter(Boolean);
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

function formatTime(value: unknown): string | null {
  const date = toDate(value);
  return date ? timeFormatter.format(date) : null;
}

function toDate(value: unknown): Date | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return new Date(value);
  }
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

  const today = new Date();
  const diff = today.getTime() - date.getTime();
  return Math.max(0, Math.floor(diff / 86_400_000));
}

function calculateDaysUntil(value: unknown): number | null {
  const date = toDate(value);
  if (!date) return null;

  const today = new Date();
  const startOfToday = Date.UTC(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const target = Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  return Math.ceil((target - startOfToday) / 86_400_000);
}

function formatUrgency(daysUntilDue: number | null): string {
  if (daysUntilDue === null) return "Sem data";
  if (daysUntilDue < 0) return `D${daysUntilDue}`;
  return `D+${daysUntilDue}`;
}

function sortPrazo(a: number | null, b: number | null): number {
  if (a === null && b === null) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a - b;
}

function cleanText(value: string): string {
  return value.trim().replace(/\s+/g, " ");
}

function humanize(value: string): string {
  const text = value.toLowerCase().replaceAll("_", " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}
