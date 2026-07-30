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
  StatusBadge,
  TaskItem,
} from "@/src/components/ui";
import type { Frase } from "@/src/types";

const hearingFilters = ["Todas", "Atrasadas", "Hoje", "Futuras"] as const;
type HearingFilter = (typeof hearingFilters)[number];

export function AudienciasView({ audiencias }: { audiencias: Audiencia[] }) {
  const [filter, setFilter] = useState<HearingFilter>("Todas");
  
  // Basic filtering mock (can be adjusted with real dates if needed)
  const filtered = audiencias.filter((hearing) => {
    if (filter === "Atrasadas") return hearing.status === "Atrasada";
    if (filter === "Hoje") return hearing.status === "Hoje";
    if (filter === "Futuras") return hearing.status === "Agendada" || hearing.status === "Pendente";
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
        <div className="flex flex-col gap-5">
          {filtered.map((hearing) => {
            const owners =
              hearing.owners.length > 0
                ? hearing.owners
                : [hearing.lawyer || "Responsável não informado"];
            const visibleOwners = owners.slice(0, 3);

            return (
            <article 
              key={hearing.id} 
              className="grid gap-6 border border-line bg-panel/90 p-6 shadow-[var(--shadow-panel)] backdrop-blur-md transition-all duration-300 hover:border-gold/60 lg:grid-cols-[13rem_0.7fr_1fr_22rem] lg:items-start"
            >
              <div className="grid gap-4">
                <div>
                  <span className="block text-sm font-semibold uppercase tracking-[0.1em] text-gold">Prevista</span>
                  <strong className="tabular-nums mt-1 block text-4xl font-bold leading-tight text-paper">
                    {hearing.time}
                  </strong>
                </div>
                {hearing.fatalTime && (
                  <div>
                    <span className="block text-sm font-semibold uppercase tracking-[0.1em] text-alert">Fatal</span>
                    <strong className="tabular-nums mt-1 block text-2xl font-bold text-paper">{hearing.fatalTime}</strong>
                  </div>
                )}
              </div>

              <div className="grid gap-4">
                <div>
                  <span className="block text-sm font-semibold uppercase tracking-[0.1em] text-muted">Processo</span>
                  <strong className="tabular-nums mt-1 block text-2xl font-bold leading-snug text-paper">
                    {hearing.processNumber}
                  </strong>
                </div>
                <div>
                  <span className="block text-sm font-semibold uppercase tracking-[0.1em] text-muted">Cliente</span>
                  <strong className="mt-1 block text-xl font-semibold leading-snug text-paper">{hearing.client}</strong>
                </div>
                <p className="text-base leading-7 text-muted">{hearing.vinculo}</p>
              </div>

              <div className="grid gap-4">
                <div>
                  <span className="block text-sm font-semibold uppercase tracking-[0.1em] text-muted">Tipo de tarefa</span>
                  <strong className="mt-1 block text-xl font-semibold text-paper">{hearing.type}</strong>
                </div>
                <div>
                  <span className="block text-sm font-semibold uppercase tracking-[0.1em] text-muted">Descrição</span>
                  <span className="mt-1 block text-lg leading-8 text-muted" title={hearing.description}>
                    {hearing.description}
                  </span>
                </div>
              </div>

              <div className="grid gap-4 lg:justify-items-end">
                <div className="flex flex-wrap gap-2 lg:justify-end">
                  <StatusBadge>{hearing.status}</StatusBadge>
                  <StatusBadge tone={hearing.format === "Virtual" ? "amber" : "gold"}>
                    {hearing.format}
                  </StatusBadge>
                </div>
                <div className="w-full lg:text-right">
                  <span className="block text-base font-semibold uppercase tracking-[0.1em] text-muted">
                    Responsável
                  </span>
                  <div className="mt-2 grid gap-2">
                    {visibleOwners.map((owner, idx) => {
                      const initials = hearing.ownerInitials[idx];

                      return (
                        <div key={`${owner}-${idx}`} className="flex items-center gap-3 lg:justify-end">
                          <strong className="min-w-0 text-lg font-medium leading-snug text-paper">
                            {owner}
                          </strong>
                          {initials && (
                            <div
                              className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-amber text-sm font-bold text-[#0d1c31] ring-2 ring-panel"
                              title={owner}
                            >
                              {initials}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    {owners.length > 3 && (
                      <div className="flex items-center gap-3 text-paper lg:justify-end">
                        <span className="text-base font-semibold text-muted">
                          +{owners.length - 3} responsáveis
                        </span>
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-panel-soft text-sm font-bold text-paper ring-2 ring-panel">
                          +{owners.length - 3}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </article>
          );
          })}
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

      <label className="mb-8 inline-grid gap-2 text-sm font-semibold uppercase tracking-[0.1em] text-muted">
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
          className="mx-auto mt-10 flex min-h-11 items-center gap-3 border border-line px-5 py-3 text-sm font-semibold uppercase tracking-[0.1em] text-muted transition hover:border-gold hover:text-gold"
          onClick={() => setIndex((current) => current + 1)}
        >
          <RefreshIcon />
          Outra frase
        </button>
      </div>
    </section>
  );
}
