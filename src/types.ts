export type Accent = "accent" | "blue" | "amber" | "red" | "neutral";

export interface MetricaDashboard {
  id: string;
  title: string;
  value: number;
  description: string;
  detail: string;
  href: string;
  accent: Accent;
}

export type ApiBlock<T> = {
  data: T;
  error?: string;
};

export type ProjurisIndicatorSegment = {
  id: string;
  label: string;
  value: number;
};

export type ProjurisIndicator = {
  id: "TAREFA" | "INTIMACAO" | "ANDAMENTO" | "AUDIENCIA" | "COMPROMISSO";
  title: string;
  total: number | null;
  segments: ProjurisIndicatorSegment[];
};

export type ProjurisOfficeOverview = {
  dataBase: string;
  indicators: ProjurisIndicator[];
};

export interface Audiencia {
  id: string;
  time: string;
  fatalTime?: string;
  vinculo: string;
  processNumber: string;
  client: string;
  type: string;
  description: string;
  format: "Presencial" | "Virtual";
  status: "Atrasada" | "Hoje" | "Agendada" | "Em andamento" | "Concluída" | "Pendente" | string;
  court: string;
  lawyer: string;
  location?: string;
  owners: string[];
  ownerInitials: string[];
}

export interface Tarefa {
  id: string;
  overdueDays: number;
  title: string;
  owner: string;
  owners: string[];
  category: string;
  description: string;
  expectedDate: string;
  processNumber?: string;
  client?: string;
  priority: "Crítica" | "Alta" | "Média";
  status: "Atrasada" | "Em andamento" | "Concluída";
}

export type ProcessoStatus = "Movimentado" | "Parado" | "Encerrado" | "Ativo";
export type ProcessoTipo = "Judicial" | "Extrajudicial";

export interface ProcessoResumo {
  codigoProcesso: number;
  cliente: string;
  envolvimentoCliente: string;
  envolvido?: string;
  envolvimentoEnvolvido?: string;
  numeroProcesso: string;
  assunto: string;
  orgaoJulgador: string;
  tipoOrgaoJulgador: string;
  status: ProcessoStatus;
  tipo: ProcessoTipo;
  responsaveis: string[];
  ultimaModificacao?: string;
  ultimaModificacaoTimestamp?: number;
  hasDetails: boolean;
}

export interface ProcessoParte {
  nome: string;
  papel: string;
  cliente: boolean;
}

export interface ProcessoHistorico {
  tipo: string;
  usuario: string;
  data: string;
}

export interface ProcessoDetalhe {
  codigoProcesso: number;
  cliente: string;
  numeroProcesso: string;
  situacao: ProcessoStatus;
  assunto: string;
  orgao: string;
  orgaoJulgador: string;
  tipoOrgaoJulgador: string;
  area: string;
  valorAcao: string;
  dataEncerramento: string;
  unidadeOrganizacionalAtual: string;
  envolvidos: ProcessoParte[];
  responsaveis: string[];
  historico: ProcessoHistorico[];
}

export interface HomeDashboard {
  metricas: ApiBlock<MetricaDashboard[]>;
  audiencias: ApiBlock<Audiencia[]>;
  tarefas: ApiBlock<Tarefa[]>;
}

export interface ProcessosDashboard {
  metricas: ApiBlock<MetricaDashboard[]>;
  processos: ApiBlock<ProcessoResumo[]>;
  destaque: ApiBlock<ProcessoDetalhe | null>;
}

export interface Aniversariante {
  id: string;
  name: string;
  role: string;
  day: number;
  month: number;
  initials: string;
}

export interface Frase {
  id: string;
  text: string;
  author: string;
}

export interface ConteudoInstitucional {
  mission: string;
  principles: string;
  values: string[];
  cards: Array<{
    id: string;
    title: string;
    body: string;
  }>;
}
