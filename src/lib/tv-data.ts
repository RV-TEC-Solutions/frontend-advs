import {
  getIndicadores,
  getProcessos,
  getAudiencias,
  getTarefasPendentes,
  getTarefasHoje,
} from "@/src/lib/projuris-api";
import { aniversariantes, frases, institucional } from "@/src/lib/mock-data";
import type {
  Aniversariante,
  ApiBlock,
  Audiencia,
  ConteudoInstitucional,
  Frase,
  MetricaDashboard,
  ProcessoResumo,
  Tarefa,
} from "@/src/types";

export type TvPresentationData = {
  indicadores: ApiBlock<MetricaDashboard[]>;
  processos: ApiBlock<ProcessoResumo[]>;
  audiencias: ApiBlock<Audiencia[]>;
  tarefasPendentes: ApiBlock<Tarefa[]>;
  tarefasHoje: ApiBlock<Tarefa[]>;
  aniversariantes: Aniversariante[];
  institucional: ConteudoInstitucional;
  frases: Frase[];
};

export async function getTvPresentationData(): Promise<TvPresentationData> {
  const [indicadores, processos, audiencias, tarefasPendentes, tarefasHoje] = await Promise.all([
    getIndicadores(),
    getProcessos(),
    getAudiencias(),
    getTarefasPendentes(),
    getTarefasHoje(),
  ]);

  return {
    indicadores,
    processos,
    audiencias,
    tarefasPendentes,
    tarefasHoje,
    aniversariantes,
    institucional,
    frases,
  };
}
