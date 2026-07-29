"use client";

import { useMemo, useState } from "react";
import type {
  Aniversariante,
  Audiencia,
  ProcessoResumo,
  Tarefa,
} from "@/src/types";
import { getMonthName } from "@/src/lib/date";
import {
  BirthdayCard,
  EmptyState,
  FilterButton,
  PageHeading,
  ProcessRow,
  QuoteBlock,
  RefreshIcon,
  TaskItem,
} from "@/src/components/ui";
import type { Frase } from "@/src/types";

const hearingFilters = ["Todas", "Presenciais", "Virtuais", "Concluídas", "Próximas"] as const;
type HearingFilter = (typeof hearingFilters)[number];

export function AudienciasView({ audiencias }: { audiencias: Audiencia[] }) {
  const [filter, setFilter] = useState<HearingFilter>("Todas");
  const filtered = audiencias.filter((hearing) => {
    if (filter === "Presenciais") return hearing.format === "Presencial";
    if (filter === "Virtuais") return hearing.format === "Virtual";
    if (filter === "Concluídas") return hearing.status === "Concluída";
    if (filter === "Próximas") return hearing.status !== "Concluída";
    return true;
  });

  return (
    <>
      <div className="mb-8 flex flex-wrap gap-3">
        {hearingFilters.map((item) => (
          <FilterButton key={item} active={item === filter} onClick={() => setFilter(item)}>
            {item}
          </FilterButton>
        ))}
      </div>

      {audiencias.length === 0 && (
        <EmptyState title="Agenda vazia" description="Nenhuma audiência foi retornada pela API." />
      )}
      {audiencias.length > 0 && filtered.length === 0 && (
        <EmptyState title="Filtro sem resultado" description="Ajuste o filtro para visualizar outras audiências." />
      )}
      {filtered.length > 0 && (
        <div className="border-t border-line">
          {filtered.map((hearing) => (
            <article key={hearing.id} className="grid gap-5 border-b border-line py-6 md:grid-cols-[7rem_1fr_auto] md:items-center">
              <p className="font-serif text-4xl font-bold text-paper">{hearing.time}</p>
              <div>
                <h2 className="font-serif text-2xl font-bold text-paper">
                  Processo nº {hearing.processNumber}
                </h2>
                <p className="mt-2 text-sm leading-6 text-muted">
                  {hearing.court} · {hearing.lawyer} · {hearing.type}
                </p>
              </div>
              <div className="flex flex-wrap gap-2 md:justify-end">
                <span className="border border-gold px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-gold">
                  {hearing.format}
                </span>
                <span className="border border-line px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted">
                  {hearing.status}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

export function PendenciasView({ tarefas }: { tarefas: Tarefa[] }) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());
  const [reassignedIds, setReassignedIds] = useState<Set<string>>(new Set());
  const [selectedTask, setSelectedTask] = useState<Tarefa | null>(null);

  const visibleTasks = useMemo(
    () =>
      tarefas.map((task) => ({
        ...task,
        owner: reassignedIds.has(task.id) ? "Coordenação jurídica" : task.owner,
        status: completedIds.has(task.id) ? "Concluída" : task.status,
      })),
    [completedIds, reassignedIds, tarefas],
  );

  return (
    <>
      {selectedTask && (
        <div className="mb-6 border border-gold bg-gold/10 p-5 text-sm leading-6 text-muted">
          <strong className="text-paper">Detalhes:</strong> {selectedTask.title} está sob responsabilidade de {selectedTask.owner}, com prioridade {selectedTask.priority.toLowerCase()}.
        </div>
      )}

      {visibleTasks.length === 0 && (
        <EmptyState title="Sem pendências" description="Nenhuma tarefa pendente foi retornada pela API." />
      )}
      {visibleTasks.length > 0 && (
        <div className="grid gap-4">
          {visibleTasks.map((task) => (
            <TaskItem
              key={task.id}
              task={task}
              onComplete={(id) => setCompletedIds((current) => new Set(current).add(id))}
              onReassign={(id) => setReassignedIds((current) => new Set(current).add(id))}
              onDetails={setSelectedTask}
            />
          ))}
        </div>
      )}
    </>
  );
}

const processFilters = ["Todos", "Movimentados", "Parados", "Encerrados"] as const;
type ProcessFilter = (typeof processFilters)[number];

export function ProcessosView({ processos }: { processos: ProcessoResumo[] }) {
  const [filter, setFilter] = useState<ProcessFilter>("Todos");
  const filtered = processos.filter((process) => {
    if (filter === "Movimentados") return process.status === "Movimentado";
    if (filter === "Parados") return process.status === "Parado";
    if (filter === "Encerrados") return process.status === "Encerrado";
    return true;
  });

  return (
    <>
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-3">
          {processFilters.map((item) => (
            <FilterButton key={item} active={item === filter} onClick={() => setFilter(item)}>
              {item}
            </FilterButton>
          ))}
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-quiet">
          {filtered.length} nesta amostra
        </p>
      </div>

      {processos.length === 0 && (
        <EmptyState title="Sem processos" description="Nenhum processo foi retornado pela API." />
      )}
      {processos.length > 0 && filtered.length === 0 && (
        <EmptyState title="Filtro sem resultado" description="Ajuste o filtro para visualizar outros processos." />
      )}
      {filtered.length > 0 && (
        <div className="border-t border-line">
          {filtered.map((process) => (
            <ProcessRow key={process.codigoProcesso} process={process} />
          ))}
        </div>
      )}
    </>
  );
}

export function AniversariantesView({
  aniversariantes,
}: {
  aniversariantes: Aniversariante[];
}) {
  const [month, setMonth] = useState(4);
  const months = Array.from({ length: 12 }, (_, index) => index + 1);
  const filtered = aniversariantes.filter((birthday) => birthday.month === month);

  return (
    <section>
      <PageHeading
        eyebrow={`Aniversariantes · ${getMonthName(month)}`}
        title="Felicitações"
        aside={`${filtered.length} colaboradores`}
      >
        Que o mês seja celebrado com presença, reconhecimento e bons encontros.
      </PageHeading>

      <label className="mb-8 inline-grid gap-2 text-xs uppercase tracking-[0.22em] text-quiet">
        Mês
        <select
          className="border border-line bg-panel px-4 py-3 text-sm normal-case tracking-normal text-muted"
          value={month}
          onChange={(event) => setMonth(Number(event.target.value))}
        >
          {months.map((item) => (
            <option key={item} value={item}>
              {getMonthName(item)}
            </option>
          ))}
        </select>
      </label>

      {filtered.length === 0 && (
        <EmptyState title="Nenhum aniversariante" description="Não há aniversariantes cadastrados para este mês." />
      )}
      {filtered.length > 0 && (
        <div className="grid gap-5 lg:grid-cols-2">
          {filtered.map((birthday) => (
            <BirthdayCard key={birthday.id} birthday={birthday} />
          ))}
        </div>
      )}
    </section>
  );
}

export function InspiracaoView({ frases }: { frases: Frase[] }) {
  const [index, setIndex] = useState(0);
  const quote = frases[index % frases.length];

  if (!quote) {
    return <EmptyState title="Sem citações" description="Nenhuma citação demonstrativa foi carregada." />;
  }

  return (
    <section className="grid min-h-[58vh] place-items-center">
      <div className="w-full">
        <QuoteBlock quote={quote} />
        <button
          type="button"
          className="mx-auto mt-10 flex items-center gap-3 border border-line px-5 py-3 text-xs uppercase tracking-[0.18em] text-muted transition hover:border-gold hover:text-gold"
          onClick={() => setIndex((current) => current + 1)}
        >
          <RefreshIcon />
          Outra frase
        </button>
      </div>
    </section>
  );
}
