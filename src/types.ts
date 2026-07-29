export type Accent = "gold" | "amber" | "coral" | "neutral";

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

export interface Audiencia {
  id: string;
  time: string;
  processNumber: string;
  court: string;
  lawyer: string;
  type: string;
  format: "Presencial" | "Virtual";
  status: "Agendada" | "Em andamento" | "Concluida" | "Concluída";
  location?: string;
}

export interface Tarefa {
  id: string;
  overdueDays: number;
  title: string;
  owner: string;
  category: string;
  expectedDate: string;
  priority: "Critica" | "Crítica" | "Alta" | "Media" | "Média";
  status: "Atrasada" | "Em andamento" | "Concluida" | "Concluída";
}

export interface PrazoProcessual {
  id: string;
  title: string;
  owner: string;
  category: string;
  processCode?: number;
  processIdentifier?: string;
  processNumber?: string;
  dataBase: string;
  dataPrevista: string;
  dataFatal: string;
  daysUntilDue: number | null;
  urgency: string;
  priority: "Crítica" | "Alta" | "Média";
  status: string;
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
  prazos: PrazoProcessual[];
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
