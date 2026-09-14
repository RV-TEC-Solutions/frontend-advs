const now = Date.now();
const day = 86_400_000;

const responsaveis = [
  { nomeCompleto: "Aline Moreira" },
  { nomeCompleto: "Kaline Bessa" },
  { nomeCompleto: "Juliana Lacerda" },
  { nomeCompleto: "Felipe Guerra" },
  { nomeCompleto: "Beatriz Santiago" },
  { nomeCompleto: "Gabriel Marquart" },
  { nomeCompleto: "Natália Candice" },
];

export function getFixture(path: string): unknown | null {
  if (path.startsWith("/api/v1/escritorio/visao")) return visaoEscritorioFixture;
  if (path.startsWith("/api/v1/indicadores")) return indicadoresFixture;
  if (path.startsWith("/api/v1/consultas")) return processosFixture;
  if (path.startsWith("/api/v1/processo/")) {
    const code = Number(path.split("/").at(-1));
    return processoDetalheFixture(code);
  }
  if (path.startsWith("/api/v1/tarefas/audiencias")) return audienciasFixture;
  if (path.startsWith("/api/v1/tarefas/pendentes")) return tarefasPendentesFixture;
  if (path.startsWith("/api/v1/tarefas/hoje")) return tarefasHojeFixture;
  return null;
}

const visaoEscritorioFixture = {
  dataBase: new Date().toISOString().slice(0, 10),
  indicadorTypeWs: [
    indicador("TAREFA", 1480, [
      [166, "tarefa-atrasada"],
      [48, "tarefa-hoje"],
      [1266, "tarefa-futura"],
    ]),
    indicador("INTIMACAO", 618, [[618, "intimacao-pendente"]]),
    indicador("ANDAMENTO", 320, [
      [209, "andamento-nao-lidos"],
      [111, "andamento-lidos"],
    ]),
    indicador("AUDIENCIA", 40, [
      [6, "audiencia-atrasada"],
      [1, "audiencia-hoje"],
      [33, "audiencia-futura"],
    ]),
    indicador("COMPROMISSO", 7, [
      [3, "compromisso-atrasada"],
      [0, "compromisso-hoje"],
      [4, "compromisso-futura"],
    ]),
  ],
};

function indicador(tipoIndicador: string, total: number, indicadores: Array<[number, string]>) {
  return {
    tipoIndicador,
    total,
    indicadores: indicadores.map(([chave, valor]) => ({ chave, valor })),
  };
}

const indicadoresFixture = {
  totalIndicadorTodos: 1486,
  totalIndicadorMovimentados: 214,
  totalIndicadorParados: 37,
  totalIndicadorIncompletos: 18,
};

const processosFixture = {
  processoConsultaResumoWs: [
    processoResumo(10482, "Hospital São Miguel", "0007812-45.2026.8.20.0001", "Plano de saúde", "Movimentado", false, 0),
    processoResumo(10477, "Condomínio Parque das Dunas", "0812432-21.2025.8.20.5001", "Recuperação de crédito", "Parado", false, 1),
    processoResumo(10453, "Indústria Potiguar S/A", "PRO.2024.01872", "Consultivo trabalhista", "Ativo", true, 2),
    processoResumo(10388, "Município de Natal", "0800991-34.2023.8.20.0001", "Administrativo e público", "Encerrado", false, 3),
    processoResumo(10354, "Clínica Horizonte", "0002231-19.2024.8.20.0101", "Direito médico", "Movimentado", false, 4),
    processoResumo(10212, "Banco Nordeste", "0817741-60.2022.8.20.5001", "Bancário", "Parado", false, 5),
  ],
};

const audienciasFixture = {
  tarefaConsultaResumoResultadoWs: [
    audiencia(4101, now - day, "09:00", "Atrasada", "Hospital São Miguel", "0007812-45.2026.8.20.0001", [responsaveis[1], responsaveis[2]]),
    audiencia(4102, now, "10:30", "Hoje", "Clínica Horizonte", "0002231-19.2024.8.20.0101", [responsaveis[4]]),
    audiencia(4103, now, "14:00", "Hoje", "Condomínio Parque das Dunas", "0812432-21.2025.8.20.5001", [responsaveis[0], responsaveis[5], responsaveis[6], responsaveis[2]], true),
    audiencia(4104, now + day, "08:45", "Pendente", "Banco Nordeste", "0817741-60.2022.8.20.5001", [responsaveis[3]]),
    audiencia(4105, now + day * 2, "16:00", "Agendada", "Município de Natal", "0800991-34.2023.8.20.0001", [responsaveis[2]]),
  ],
};

const tarefasPendentesFixture = {
  tarefaConsultaResumoResultadoWs: [
    tarefa(5501, "Protocolar manifestação sobre tutela", "Pendente", now - day * 5, "Crítica", [responsaveis[1]], "Hospital São Miguel", "0007812-45.2026.8.20.0001"),
    tarefa(5502, "Revisar cálculos de execução", "Pendente", now - day * 3, "Alta", [responsaveis[0]], "Banco Nordeste", "0817741-60.2022.8.20.5001"),
    tarefa(5503, "Validar documentos enviados pelo cliente", "Pendente", now - day * 2, "Média", [responsaveis[4], responsaveis[5]], "Indústria Potiguar S/A", "PRO.2024.01872"),
    tarefa(5504, "Atualizar histórico processual interno", "Em andamento", now - day, "Alta", [responsaveis[2]], "Condomínio Parque das Dunas", "0812432-21.2025.8.20.5001"),
  ],
};

const tarefasHojeFixture = {
  tarefaConsultaResumoResultadoWs: [
    tarefa(6501, "Reunião de alinhamento de estratégia", "Pendente", now, "Alta", [responsaveis[0], responsaveis[1]], "Hospital São Miguel", "0007812-45.2026.8.20.0001"),
    tarefa(6502, "Conferir pauta de acordos", "Pendente", now, "Média", [responsaveis[1]], "Clínica Horizonte", "0002231-19.2024.8.20.0101"),
    tarefa(6503, "Preparar relatório para gestor", "Pendente", now, "Crítica", [responsaveis[2]], "Município de Natal", "0800991-34.2023.8.20.0001"),
    tarefa(6504, "Enviar documentos ao correspondente", "Pendente", now, "Alta", [responsaveis[3], responsaveis[6]], "Banco Nordeste", "0817741-60.2022.8.20.5001"),
    tarefa(6505, "Checar movimentação no tribunal", "Pendente", now, "Média", [responsaveis[4]], "Indústria Potiguar S/A", "PRO.2024.01872"),
    tarefa(6506, "Revisar minuta de contestação", "Pendente", now, "Alta", [responsaveis[5]], "Condomínio Parque das Dunas", "0812432-21.2025.8.20.5001"),
    tarefa(6507, "Atualizar cliente sobre audiência", "Pendente", now, "Média", [responsaveis[6]], "Clínica Horizonte", "0002231-19.2024.8.20.0101"),
    tarefa(6508, "Validar providências de urgência", "Pendente", now, "Crítica", [responsaveis[1], responsaveis[2]], "Hospital São Miguel", "0007812-45.2026.8.20.0001"),
  ],
};

function processoResumo(
  codigoProcesso: number,
  nomeCliente: string,
  numeroProcesso: string,
  assunto: string,
  status: "Movimentado" | "Parado" | "Encerrado" | "Ativo",
  extrajudicial: boolean,
  ownerIndex: number,
) {
  return {
    codigoProcesso,
    nomeCliente,
    envolvimentoCliente: "Cliente",
    nomeEnvolvido: "Parte contrária",
    envolvimentoEnvolvido: "Requerido",
    numeroProcesso,
    assunto,
    orgaoJulgador: extrajudicial ? "Câmara privada" : "TJRN - 3ª Vara Cível",
    tipoOrgaoJulgador: extrajudicial ? "Extrajudicial" : "Judicial",
    flEncerrado: status === "Encerrado",
    flParado: status === "Parado",
    flMovimentado: status === "Movimentado",
    flProcessoTipo: extrajudicial ? "E" : "J",
    responsaveis: [responsaveis[ownerIndex % responsaveis.length]],
    dataUltimaModificacao: now - day * ownerIndex,
  };
}

function audiencia(
  codigoTarefa: number,
  dataPrevista: number,
  hora: string,
  nomeSituacao: string,
  cliente: string,
  numeroProcesso: string,
  owners: Array<{ nomeCompleto: string }>,
  virtual = false,
) {
  return {
    codigoTarefa,
    dataPrevista,
    horaPrevista: hourToMs(hora),
    dataFatal: dataPrevista,
    horaFatal: hourToMs(hora) + 3_600_000,
    nomeSituacao,
    nomeTarefaTipo: virtual ? "Audiência virtual de conciliação" : "Audiência de instrução",
    descricao: `Acompanhamento estratégico do processo ${numeroProcesso}.`,
    local: virtual ? "Sala virtual do tribunal" : "Fórum Miguel Seabra Fagundes",
    identificadorModulo: `PRO.${codigoTarefa}`,
    numeroProcesso,
    clientes: [cliente],
    responsaveis: owners,
  };
}

function tarefa(
  codigoTarefa: number,
  titulo: string,
  nomeSituacao: string,
  dataPrevista: number,
  prioridade: string,
  owners: Array<{ nomeCompleto: string }>,
  cliente: string,
  numeroProcesso: string,
) {
  return {
    codigoTarefa,
    titulo,
    nomeSituacao,
    dataPrevista,
    prioridade,
    descricao:
      "Providência operacional vinculada ao acompanhamento processual, com impacto na rotina da equipe responsável.",
    nomeTarefaTipo: "Providência processual",
    clientes: [cliente],
    numeroProcesso,
    responsavel: owners[0],
    responsaveis: owners,
  };
}

function processoDetalheFixture(codigoProcesso: number) {
  const resumo = processosFixture.processoConsultaResumoWs.find(
    (processo) => processo.codigoProcesso === codigoProcesso,
  ) ?? processosFixture.processoConsultaResumoWs[0];

  return {
    ...resumo,
    area: "Contencioso estratégico",
    orgao: "Tribunal de Justiça do Rio Grande do Norte",
    valorAcao: 385000,
    dataEncerramento: resumo.flEncerrado ? now - day * 20 : undefined,
    unidadeOrganizacionalAtual: { valor: "Núcleo de controle processual" },
    envolvidos: [
      { nomeCompleto: resumo.nomeCliente, envolvimento: "Cliente", flagCliente: true },
      { nomeCompleto: "Parte contrária", envolvimento: "Requerido", flagCliente: false },
    ],
    operacoesAuditoria: [
      {
        tipo: "ATUALIZACAO_PROCESSUAL",
        data: now - day * 2,
        usuario: responsaveis[0],
      },
      {
        tipo: "ANALISE_DOCUMENTAL",
        data: now - day * 5,
        usuario: responsaveis[1],
      },
      {
        tipo: "CADASTRO_INICIAL",
        data: now - day * 90,
        usuario: responsaveis[2],
      },
    ],
  };
}

function hourToMs(hora: string): number {
  const [hours, minutes] = hora.split(":").map(Number);
  return hours * 3_600_000 + minutes * 60_000;
}
