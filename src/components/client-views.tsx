"use client";

import { useEffect, useMemo, useState } from "react";
import { Check, RotateCcw, Search, Shuffle, UserRoundCog } from "lucide-react";
import type { Aniversariante, Audiencia, Frase, ProcessoResumo, Tarefa } from "@/src/types";
import { getMonthName } from "@/src/lib/date";
import {
  DistributionBars,
  EmptyState,
  FilterButton,
  HearingItem,
  OwnerChips,
  ProcessRow,
  SectionHeader,
  StatusBadge,
  Surface,
} from "@/src/components/ui";
import { countBy, workloadByOwner } from "@/src/lib/insights";

const hearingFilters = ["Todas", "Atrasadas", "Hoje", "Futuras"] as const;
type HearingFilter = (typeof hearingFilters)[number];

export function AudienciasView({ audiencias }: { audiencias: Audiencia[] }) {
  const [filter, setFilter] = useState<HearingFilter>("Todas");
  const filtered = audiencias.filter((hearing) => {
    if (filter === "Atrasadas") return hearing.status === "Atrasada";
    if (filter === "Hoje") return hearing.status === "Hoje";
    if (filter === "Futuras") return hearing.status === "Agendada" || hearing.status === "Pendente";
    return true;
  });

  return (
    <div className="view-stack">
      <div className="filter-strip">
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
        <EmptyState title="Filtro sem resultado" description="Não há audiências neste recorte." />
      )}
      {filtered.length > 0 && (
        <div className="list-stack">
          {filtered.map((hearing) => (
            <HearingItem key={hearing.id} hearing={hearing} />
          ))}
        </div>
      )}
    </div>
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
        owners: reassignedIds.has(task.id) ? ["Coordenação jurídica"] : task.owners,
        status: completedIds.has(task.id) ? "Concluída" : task.status,
      })),
    [completedIds, reassignedIds, tarefas],
  );

  if (visibleTasks.length === 0) {
    return <EmptyState title="Sem pendências" description="Nenhuma tarefa pendente foi retornada pela API." />;
  }

  return (
    <div className="view-stack">
      {selectedTask && (
        <div className="notice notice-info" role="status">
          <Search size={18} aria-hidden="true" />
          <span>
            {selectedTask.title} está sob responsabilidade de {selectedTask.owner}, com prioridade{" "}
            {selectedTask.priority.toLowerCase()}.
          </span>
        </div>
      )}

      <div className="task-action-list">
        {visibleTasks.map((task) => (
          <article className="task-action-row" key={task.id}>
            <div className="overdue-meter">
              <strong>{task.overdueDays}</strong>
              <span>dias</span>
            </div>
            <div className="task-body">
              <div className="item-title-row">
                <h3>{task.title}</h3>
                <div>
                  <StatusBadge>{task.priority}</StatusBadge>
                  <StatusBadge>{task.status}</StatusBadge>
                </div>
              </div>
              <p>{task.description}</p>
              <div className="item-meta-grid">
                <span>{task.category}</span>
                <span>{task.expectedDate}</span>
                {task.client && <span>{task.client}</span>}
                {task.processNumber && <span>{task.processNumber}</span>}
              </div>
              <OwnerChips owners={task.owners.length > 0 ? task.owners : [task.owner]} />
            </div>
            <div className="row-actions">
              <button type="button" className="icon-button" onClick={() => setSelectedTask(task)} title="Detalhes">
                <Search size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => setReassignedIds((current) => new Set(current).add(task.id))}
                title="Reatribuir"
              >
                <UserRoundCog size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="icon-button"
                onClick={() => setCompletedIds((current) => new Set(current).add(task.id))}
                title="Concluir"
              >
                <Check size={17} aria-hidden="true" />
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

const RESPONSAVEIS_VISIBLE_TASKS = 4;
const RESPONSAVEIS_COLUMNS_PER_PAGE = 6;
const RESPONSAVEIS_PAGE_INTERVAL_MS = 15_000;

type OwnerTaskGroup = {
  owner: string;
  tasks: Tarefa[];
};

export function ResponsaveisView({ tarefas }: { tarefas: Tarefa[] }) {
  const groups = useMemo(() => groupTasksByOwner(tarefas), [tarefas]);
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(groups.length / RESPONSAVEIS_COLUMNS_PER_PAGE));
  const currentPage = Math.min(page, totalPages - 1);
  const visibleGroups = groups.slice(
    currentPage * RESPONSAVEIS_COLUMNS_PER_PAGE,
    currentPage * RESPONSAVEIS_COLUMNS_PER_PAGE + RESPONSAVEIS_COLUMNS_PER_PAGE,
  );

  useEffect(() => {
    if (totalPages <= 1) return;
    const timer = window.setInterval(() => {
      setPage((current) => (current + 1) % totalPages);
    }, RESPONSAVEIS_PAGE_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [totalPages]);

  if (tarefas.length === 0) {
    return <EmptyState title="Sem tarefas para hoje" description="Nenhuma tarefa foi retornada com filtro do dia." />;
  }

  return (
    <div className="responsaveis-stage">
      <div className="responsaveis-summary">
        <Surface tone="soft">
          <SectionHeader title="Maior carga do dia">Três responsáveis com mais tarefas atribuídas.</SectionHeader>
          <DistributionBars data={workloadByOwner(tarefas).slice(0, 3)} />
        </Surface>
        <Surface tone="soft">
          <SectionHeader title="Prioridade">Distribuição local das tarefas carregadas.</SectionHeader>
          <DistributionBars data={countBy(tarefas, (task) => task.priority)} />
        </Surface>
      </div>

      <div className="responsaveis-board" aria-label="Tarefas de hoje agrupadas por responsável">
        {visibleGroups.map((group) => {
          const visibleTasks = group.tasks.slice(0, RESPONSAVEIS_VISIBLE_TASKS);
          const hiddenCount = group.tasks.length - visibleTasks.length;

          return (
            <section className="responsavel-lane" key={group.owner}>
              <header>
                <div>
                  <span>Responsável</span>
                  <h2>{group.owner}</h2>
                </div>
                <strong>{group.tasks.length}</strong>
              </header>

              <div className="lane-task-list">
                {visibleTasks.map((task) => (
                  <article className="lane-task" key={`${group.owner}-${task.id}`}>
                    <StatusBadge>{task.priority}</StatusBadge>
                    <h3>{task.title}</h3>
                    <p>{firstWords(task.description, 18)}</p>
                    <span>{task.processNumber ? `Processo ${task.processNumber}` : `Prazo ${task.expectedDate}`}</span>
                    {task.client && <small>{task.client}</small>}
                  </article>
                ))}
              </div>

              {hiddenCount > 0 && <footer>+{hiddenCount} tarefas</footer>}
            </section>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="pager-dots" aria-label={`Página ${currentPage + 1} de ${totalPages}`}>
          <span>
            {currentPage + 1}/{totalPages}
          </span>
          {Array.from({ length: totalPages }, (_, index) => (
            <button
              key={index}
              type="button"
              data-active={index === currentPage ? "true" : "false"}
              onClick={() => setPage(index)}
              aria-label={`Ir para página ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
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
    <div className="view-stack">
      <div className="filter-toolbar">
        <div className="filter-strip">
          {processFilters.map((item) => (
            <FilterButton key={item} active={item === filter} onClick={() => setFilter(item)}>
              {item}
            </FilterButton>
          ))}
        </div>
        <span>{filtered.length} nesta amostra</span>
      </div>

      {processos.length === 0 && (
        <EmptyState title="Sem processos" description="Nenhum processo foi retornado pela API." />
      )}
      {processos.length > 0 && filtered.length === 0 && (
        <EmptyState title="Filtro sem resultado" description="Não há processos neste recorte." />
      )}
      {filtered.length > 0 && (
        <div className="process-list">
          {filtered.map((process) => (
            <ProcessRow key={process.codigoProcesso} process={process} />
          ))}
        </div>
      )}
    </div>
  );
}

export function AniversariantesView({ aniversariantes }: { aniversariantes: Aniversariante[] }) {
  const [month, setMonth] = useState(4);
  const months = Array.from({ length: 12 }, (_, index) => index + 1);
  const filtered = aniversariantes.filter((birthday) => birthday.month === month);

  return (
    <div className="view-stack">
      <div className="month-selector">
        <label htmlFor="birthday-month">Mês</label>
        <select id="birthday-month" value={month} onChange={(event) => setMonth(Number(event.target.value))}>
          {months.map((item) => (
            <option key={item} value={item}>
              {getMonthName(item)}
            </option>
          ))}
        </select>
      </div>

      {filtered.length === 0 && (
        <EmptyState title="Nenhum aniversariante" description="Não há aniversariantes cadastrados para este mês." />
      )}
      {filtered.length > 0 && (
        <div className="birthday-grid">
          {filtered.map((birthday) => (
            <article className="birthday-card" key={birthday.id}>
              <div>{birthday.initials}</div>
              <span>Dia {birthday.day}</span>
              <h2>{birthday.name}</h2>
              <p>{birthday.role}</p>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function InspiracaoView({ frases }: { frases: Frase[] }) {
  const [index, setIndex] = useState(0);
  const quote = frases[index % frases.length];

  if (!quote) {
    return <EmptyState title="Sem citações" description="Nenhuma citação demonstrativa foi carregada." />;
  }

  return (
    <section className="quote-stage">
      <blockquote>
        <p>{quote.text}</p>
        <footer>{quote.author}</footer>
      </blockquote>
      <button type="button" className="quiet-button" onClick={() => setIndex((current) => current + 1)}>
        <Shuffle size={17} aria-hidden="true" />
        Outra frase
      </button>
    </section>
  );
}

export function ResetLocalStateButton({ onReset }: { onReset: () => void }) {
  return (
    <button type="button" className="quiet-button" onClick={onReset}>
      <RotateCcw size={16} aria-hidden="true" />
      Restaurar
    </button>
  );
}

function groupTasksByOwner(tarefas: Tarefa[]): OwnerTaskGroup[] {
  const groups = new Map<string, Tarefa[]>();

  for (const task of tarefas) {
    const owners = task.owners.length > 0 ? task.owners : [task.owner];
    for (const owner of owners) {
      const tasks = groups.get(owner) ?? [];
      tasks.push(task);
      groups.set(owner, tasks);
    }
  }

  return Array.from(groups, ([owner, tasks]) => ({
    owner,
    tasks: [...tasks].sort(compareTasks),
  })).sort((a, b) => b.tasks.length - a.tasks.length || a.owner.localeCompare(b.owner, "pt-BR"));
}

function compareTasks(a: Tarefa, b: Tarefa): number {
  return (
    b.overdueDays - a.overdueDays ||
    priorityRank(b.priority) - priorityRank(a.priority) ||
    a.title.localeCompare(b.title, "pt-BR")
  );
}

function priorityRank(priority: Tarefa["priority"]): number {
  if (priority === "Crítica") return 3;
  if (priority === "Alta") return 2;
  return 1;
}

function firstWords(value: string, limit: number): string {
  const words = value.trim().split(/\s+/).filter(Boolean);
  if (words.length <= limit) return words.join(" ");
  return `${words.slice(0, limit).join(" ")}...`;
}
