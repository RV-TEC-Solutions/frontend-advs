import {
  getAudiencias,
  getTarefasPendentes,
  getTarefasHoje,
  getVisaoEscritorio,
} from "@/src/lib/projuris-api";
import { aniversariantes, frases, institucional } from "@/src/lib/mock-data";
import type {
  Aniversariante,
  ApiBlock,
  Audiencia,
  ConteudoInstitucional,
  Frase,
  ProjurisOfficeOverview,
  Tarefa,
} from "@/src/types";

export type TvPresentationData = {
  visaoEscritorio: ApiBlock<ProjurisOfficeOverview>;
  audiencias: ApiBlock<Audiencia[]>;
  tarefasPendentes: ApiBlock<Tarefa[]>;
  tarefasHoje: ApiBlock<Tarefa[]>;
  aniversariantes: Aniversariante[];
  institucional: ConteudoInstitucional;
  frases: Frase[];
};

export async function getTvPresentationData(): Promise<TvPresentationData> {
  const [visaoEscritorio, audiencias, tarefasPendentes, tarefasHoje] = await Promise.all([
    getVisaoEscritorio(),
    getAudiencias(),
    getTarefasPendentes(),
    getTarefasHoje(),
  ]);

  return {
    visaoEscritorio,
    audiencias,
    tarefasPendentes,
    tarefasHoje,
    aniversariantes,
    institucional,
    frases,
  };
}
