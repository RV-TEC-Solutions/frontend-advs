import type { Audiencia, ProcessoResumo, Tarefa } from "@/src/types";

export type CountDatum = {
  label: string;
  value: number;
};

export function countBy<T>(items: T[], getKey: (item: T) => string): CountDatum[] {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = getKey(item) || "Não informado";
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts, ([label, value]) => ({ label, value })).sort(
    (a, b) => b.value - a.value || a.label.localeCompare(b.label, "pt-BR"),
  );
}

export function processStatusDistribution(processos: ProcessoResumo[]): CountDatum[] {
  return countBy(processos, (processo) => processo.status);
}

export function taskPriorityDistribution(tarefas: Tarefa[]): CountDatum[] {
  return countBy(tarefas, (tarefa) => tarefa.priority);
}

export function hearingStatusDistribution(audiencias: Audiencia[]): CountDatum[] {
  return countBy(audiencias, (audiencia) => audiencia.status);
}

export function workloadByOwner(tarefas: Tarefa[]): CountDatum[] {
  const counts = new Map<string, number>();

  for (const tarefa of tarefas) {
    const owners = tarefa.owners.length > 0 ? tarefa.owners : [tarefa.owner];
    for (const owner of owners) {
      counts.set(owner, (counts.get(owner) ?? 0) + 1);
    }
  }

  return Array.from(counts, ([label, value]) => ({ label, value })).sort(
    (a, b) => b.value - a.value || a.label.localeCompare(b.label, "pt-BR"),
  );
}

export function topRiskScore(tarefas: Tarefa[], processos: ProcessoResumo[]): number {
  const criticalTasks = tarefas.filter((tarefa) => tarefa.priority === "Crítica").length;
  const stoppedProcesses = processos.filter((processo) => processo.status === "Parado").length;
  return criticalTasks * 3 + stoppedProcesses * 2 + tarefas.length;
}
