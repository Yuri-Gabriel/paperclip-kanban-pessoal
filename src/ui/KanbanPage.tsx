import type { PluginPageProps } from "@paperclipai/plugin-sdk/ui";
import { useHostNavigation, usePluginAction, usePluginData, usePluginToast } from "@paperclipai/plugin-sdk/ui";
import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent, type ReactNode } from "react";
import {
  MAX_ISSUES_PER_CARD,
  PRIORITIES,
  newId,
  normalizeBoard,
  type Board,
  type Card,
  type Column,
  type IssueLite,
  type IssuesResponse,
  type Priority,
  type ProjectLite,
  type SaveBoardResult,
} from "../shared/types.js";
import { PRIORITY_LABEL, dueClass, formatDue, parseTags, relativeTime, statusLabel, todayIso } from "./format.js";
import { useInjectedStyles } from "./useInjectedStyles.js";

type BoardData = Board & { mode: "user" | "shared" };
type DropTarget = { columnId: string; beforeCardId: string | null };
type SaveState = { kind: "idle" } | { kind: "saving" } | { kind: "saved"; at: string } | { kind: "error"; message: string } | { kind: "offline" };

const ISSUES_REFRESH_MS = 60_000;
const EMPTY_IDS: string[] = [];

function sameIds(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

/** Move um cartão para `columnId`, antes de `beforeCardId` (ou para o fim da coluna). */
function moveCard(board: Board, cardId: string, columnId: string, beforeCardId: string | null): Board {
  const card = board.cards.find((c) => c.id === cardId);
  if (!card || cardId === beforeCardId) return board;
  const column = board.columns.find((c) => c.id === columnId);
  if (!column) return board;
  const rest = board.cards.filter((c) => c.id !== cardId);
  const now = new Date().toISOString();
  const moved: Card = {
    ...card,
    columnId,
    updatedAt: card.columnId === columnId ? card.updatedAt : now,
    completedAt: column.isDone ? (card.completedAt ?? now) : null,
  };
  let insertAt = rest.length;
  if (beforeCardId) {
    const idx = rest.findIndex((c) => c.id === beforeCardId);
    if (idx >= 0) insertAt = idx;
  } else {
    // Depois do último cartão desta coluna.
    for (let i = rest.length - 1; i >= 0; i -= 1) {
      if (rest[i]!.columnId === columnId) {
        insertAt = i + 1;
        break;
      }
    }
  }
  rest.splice(insertAt, 0, moved);
  return { ...board, cards: rest };
}

function cardMatches(card: Card, query: string, issuesById: Map<string, IssueLite>, projectsById: Map<string, ProjectLite>): boolean {
  if (!query) return true;
  const q = query.toLowerCase();
  if (card.title.toLowerCase().includes(q) || card.notes.toLowerCase().includes(q)) return true;
  if (card.projectId && projectsById.get(card.projectId)?.name.toLowerCase().includes(q)) return true;
  if (card.tags.some((t) => t.toLowerCase().includes(q))) return true;
  return card.issueIds.some((id) => {
    const issue = issuesById.get(id);
    return issue ? `${issue.identifier ?? ""} ${issue.title}`.toLowerCase().includes(q) : false;
  });
}

function downloadJson(filename: string, value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// ---------------------------------------------------------------------------
// Página
// ---------------------------------------------------------------------------

export function KanbanPage({ context }: PluginPageProps) {
  useInjectedStyles();
  const toast = usePluginToast();
  const companyId = context.companyId ?? "";
  const userId = context.userId ?? "";

  const boardParams = useMemo(() => ({ companyId, userId }), [companyId, userId]);
  const remote = usePluginData<BoardData>("board", boardParams);
  const issuesParams = useMemo(() => ({ companyId }), [companyId]);
  const issuesData = usePluginData<IssuesResponse>("issues", issuesParams);
  const projectsData = usePluginData<ProjectLite[]>("projects", issuesParams);
  const saveAction = usePluginAction("save-board");

  const [board, setBoard] = useState<Board | null>(null);
  const [mode, setMode] = useState<"user" | "shared">("user");
  const [saveState, setSaveState] = useState<SaveState>({ kind: "idle" });
  const [query, setQuery] = useState("");
  const [hideDone, setHideDone] = useState(false);
  /** "" = todos os projetos; "none" = sem projeto; senão o id do projeto. */
  const [projectFilter, setProjectFilter] = useState("");
  const [editing, setEditing] = useState<{ card: Card; isNew: boolean } | null>(null);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [dragging, setDragging] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget | null>(null);

  // Revisão do último quadro confirmado pelo servidor (base para a próxima gravação).
  const revisionRef = useRef(0);
  const dirtyRef = useRef(false);
  const pendingRef = useRef<Board | null>(null);
  const timerRef = useRef<number | null>(null);
  const savingRef = useRef(false);

  // Carrega o quadro remoto quando não há edição local pendente.
  useEffect(() => {
    if (!remote.data || dirtyRef.current) return;
    const { mode: remoteMode, ...rest } = remote.data;
    setBoard(normalizeBoard(rest));
    setMode(remoteMode);
    revisionRef.current = rest.revision;
  }, [remote.data]);

  // Atualiza status das issues periodicamente.
  useEffect(() => {
    const handle = window.setInterval(() => issuesData.refresh(), ISSUES_REFRESH_MS);
    return () => window.clearInterval(handle);
  }, [issuesData.refresh]);

  const flush = useCallback(async () => {
    if (savingRef.current) return;
    const next = pendingRef.current;
    if (!next) return;
    pendingRef.current = null;
    savingRef.current = true;
    setSaveState({ kind: "saving" });
    try {
      const result = (await saveAction({ companyId, userId, baseRevision: revisionRef.current, board: next })) as SaveBoardResult;
      if (result.ok) {
        revisionRef.current = result.board.revision;
        if (!pendingRef.current) {
          dirtyRef.current = false;
          setSaveState({ kind: "saved", at: result.board.updatedAt ?? new Date().toISOString() });
        }
      } else {
        // Outra aba ou usuário gravou antes: adota a versão do servidor.
        pendingRef.current = null;
        dirtyRef.current = false;
        revisionRef.current = result.board.revision;
        setBoard(result.board);
        setSaveState({ kind: "idle" });
        toast({ title: "Quadro atualizado por outra sessão", body: "Sua última alteração não foi gravada. O quadro foi recarregado.", tone: "warn" });
      }
    } catch (err) {
      pendingRef.current = pendingRef.current ?? next;
      setSaveState({ kind: "error", message: err instanceof Error ? err.message : String(err) });
    } finally {
      savingRef.current = false;
      if (pendingRef.current) {
        timerRef.current = window.setTimeout(() => void flush(), 500);
      }
    }
  }, [companyId, userId, saveAction, toast]);

  const commit = useCallback(
    (updater: (current: Board) => Board) => {
      setBoard((current) => {
        if (!current) return current;
        const next = updater(current);
        if (next === current) return current;
        dirtyRef.current = true;
        pendingRef.current = next;
        if (timerRef.current) window.clearTimeout(timerRef.current);
        timerRef.current = window.setTimeout(() => void flush(), 400);
        return next;
      });
    },
    [flush],
  );

  useEffect(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);

  // Issues por id (listagem + as ligadas que não vieram na listagem).
  const listedById = useMemo(() => {
    const map = new Map<string, IssueLite>();
    for (const issue of issuesData.data?.issues ?? []) map.set(issue.id, issue);
    return map;
  }, [issuesData.data]);

  const missingIds = useMemo(() => {
    if (!board || !issuesData.data) return EMPTY_IDS;
    const ids = new Set<string>();
    for (const card of board.cards) for (const id of card.issueIds) if (!listedById.has(id)) ids.add(id);
    return Array.from(ids).sort();
  }, [board, issuesData.data, listedById]);
  const stableMissingRef = useRef<string[]>(EMPTY_IDS);
  if (!sameIds(stableMissingRef.current, missingIds)) stableMissingRef.current = missingIds;
  const linkedParams = useMemo(() => ({ companyId, ids: stableMissingRef.current }), [companyId, stableMissingRef.current]);
  const linked = usePluginData<IssueLite[]>("linked-issues", linkedParams);

  const issuesById = useMemo(() => {
    const map = new Map(listedById);
    for (const issue of linked.data ?? []) map.set(issue.id, issue);
    return map;
  }, [listedById, linked.data]);

  const projectsById = useMemo(() => {
    const map = new Map<string, ProjectLite>();
    for (const project of projectsData.data ?? []) map.set(project.id, project);
    return map;
  }, [projectsData.data]);

  const visibleColumns = useMemo(() => (board ? board.columns.filter((c) => !(hideDone && c.isDone)) : []), [board, hideDone]);
  const cardsByColumn = useMemo(() => {
    const map = new Map<string, Card[]>();
    if (!board) return map;
    for (const column of board.columns) map.set(column.id, []);
    for (const card of board.cards) {
      if (projectFilter === "none" ? card.projectId !== null : projectFilter !== "" && card.projectId !== projectFilter) continue;
      if (!cardMatches(card, query.trim(), issuesById, projectsById)) continue;
      map.get(card.columnId)?.push(card);
    }
    return map;
  }, [board, query, issuesById, projectsById, projectFilter]);

  // --- Drag and drop -------------------------------------------------------
  const onDragStart = (card: Card) => (event: DragEvent) => {
    event.dataTransfer.setData("text/plain", card.id);
    event.dataTransfer.effectAllowed = "move";
    setDragging(card.id);
  };
  const onDragEnd = () => {
    setDragging(null);
    setDropTarget(null);
  };
  const onDragOverCard = (columnId: string, card: Card) => (event: DragEvent) => {
    if (!dragging) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
    const before = event.clientY < rect.top + rect.height / 2;
    if (before) {
      setDropTarget({ columnId, beforeCardId: card.id });
    } else {
      const list = cardsByColumn.get(columnId) ?? [];
      const idx = list.findIndex((c) => c.id === card.id);
      const next = list[idx + 1];
      setDropTarget({ columnId, beforeCardId: next ? next.id : null });
    }
  };
  const onDragOverColumn = (columnId: string) => (event: DragEvent) => {
    if (!dragging) return;
    event.preventDefault();
    if (!dropTarget || dropTarget.columnId !== columnId) setDropTarget({ columnId, beforeCardId: null });
  };
  const onDrop = (columnId: string) => (event: DragEvent) => {
    event.preventDefault();
    const cardId = event.dataTransfer.getData("text/plain") || dragging;
    const target = dropTarget && dropTarget.columnId === columnId ? dropTarget : { columnId, beforeCardId: null };
    if (cardId) commit((current) => moveCard(current, cardId, target.columnId, target.beforeCardId));
    setDragging(null);
    setDropTarget(null);
  };

  // --- Edição de cartões ---------------------------------------------------
  const openNew = (columnId?: string, issue?: IssueLite) => {
    if (!board) return;
    const now = new Date().toISOString();
    const first = columnId ?? board.columns.find((c) => !c.isDone)?.id ?? board.columns[0]!.id;
    setEditing({
      isNew: true,
      card: {
        id: newId("card"),
        title: issue ? `${issue.identifier ? `${issue.identifier} ` : ""}${issue.title}` : "",
        notes: "",
        priority: "normal",
        dueDate: null,
        columnId: first,
        tags: [],
        issueIds: issue ? [issue.id] : [],
        projectId: issue?.projectId ?? (projectFilter && projectFilter !== "none" ? projectFilter : null),
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      },
    });
  };

  const saveCard = (card: Card) => {
    commit((current) => {
      const column = current.columns.find((c) => c.id === card.columnId) ?? current.columns[0]!;
      const now = new Date().toISOString();
      const next: Card = {
        ...card,
        columnId: column.id,
        updatedAt: now,
        completedAt: column.isDone ? (card.completedAt ?? now) : null,
      };
      const exists = current.cards.some((c) => c.id === card.id);
      if (!exists) {
        // Novo cartão entra no fim da coluna escolhida.
        return moveCard({ ...current, cards: [...current.cards, next] }, next.id, next.columnId, null);
      }
      const previous = current.cards.find((c) => c.id === card.id)!;
      const replaced = { ...current, cards: current.cards.map((c) => (c.id === card.id ? next : c)) };
      return previous.columnId === next.columnId ? replaced : moveCard(replaced, next.id, next.columnId, null);
    });
    setEditing(null);
  };

  const deleteCard = (cardId: string) => {
    commit((current) => ({ ...current, cards: current.cards.filter((c) => c.id !== cardId) }));
    setEditing(null);
  };

  const saveColumns = (columns: Column[], moveCardsFrom: Record<string, string>) => {
    commit((current) => {
      const ids = new Set(columns.map((c) => c.id));
      const fallback = columns[0]!.id;
      const cards = current.cards.map((card) => {
        if (ids.has(card.columnId)) return card;
        const target = moveCardsFrom[card.columnId] && ids.has(moveCardsFrom[card.columnId]!) ? moveCardsFrom[card.columnId]! : fallback;
        return { ...card, columnId: target };
      });
      return { ...current, columns, cards };
    });
    setColumnsOpen(false);
  };

  // --- Render ---------------------------------------------------------------
  if (!companyId) return <div className="kp-root kp-muted">Selecione uma empresa para ver o quadro.</div>;
  if (remote.error) {
    return (
      <div className="kp-root">
        <span className="kp-error">Não foi possível carregar o quadro: {remote.error.message}</span>
      </div>
    );
  }
  if (!board) return <div className="kp-root kp-muted">Carregando quadro…</div>;

  const totalCards = board.cards.length;
  const openCards = board.cards.filter((c) => !board.columns.find((col) => col.id === c.columnId)?.isDone).length;

  return (
    <div className="kp-root">
      <div className="kp-header">
        <h1 className="kp-title">Minhas tarefas</h1>
        <button type="button" className="kp-btn primary" onClick={() => openNew()}>
          + Nova tarefa
        </button>
        <div className="kp-grow">
          <input
            className="kp-input"
            placeholder="Filtrar por título, nota, etiqueta ou task (ex.: SIM-404)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>
        <select className="kp-select" value={projectFilter} onChange={(e) => setProjectFilter(e.target.value)} title="Filtrar por projeto">
          <option value="">Todos os projetos</option>
          <option value="none">Sem projeto</option>
          {(projectsData.data ?? []).map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
        <label className="kp-check">
          <input type="checkbox" checked={hideDone} onChange={(e) => setHideDone(e.target.checked)} /> ocultar concluídas
        </label>
        <button type="button" className="kp-btn" onClick={() => setColumnsOpen(true)}>
          Colunas
        </button>
        <button type="button" className="kp-btn ghost" title="Baixar uma cópia do quadro em JSON" onClick={() => downloadJson(`minhas-tarefas-${todayIso()}.json`, board)}>
          Exportar
        </button>
      </div>
      <div className="kp-status">
        <span>
          {openCards} em aberto · {totalCards} no total · quadro {mode === "shared" ? "compartilhado da empresa" : "pessoal"}
        </span>
        <SaveIndicator state={saveState} onRetry={() => void flush()} />
        {issuesData.error ? <span className="kp-error">Tasks do Paperclip indisponíveis: {issuesData.error.message}</span> : null}
        {issuesData.data?.truncated ? <span>Lista de tasks truncada; tasks antigas podem não aparecer na busca.</span> : null}
        {projectsData.error ? <span className="kp-error">Projetos indisponíveis: {projectsData.error.message}</span> : null}
      </div>

      <div className="kp-board">
        {visibleColumns.map((column) => {
          const cards = cardsByColumn.get(column.id) ?? [];
          const isDropHere = dragging != null && dropTarget?.columnId === column.id;
          return (
            <section
              key={column.id}
              className={`kp-col${isDropHere ? " drop" : ""}`}
              onDragOver={onDragOverColumn(column.id)}
              onDrop={onDrop(column.id)}
            >
              <header className="kp-col-head">
                <span>{column.title}</span>
                <span className="kp-col-count">{cards.length}</span>
                <span style={{ flex: 1 }} />
                <button type="button" className="kp-btn small ghost" title="Nova tarefa nesta coluna" onClick={() => openNew(column.id)}>
                  +
                </button>
              </header>
              <div className="kp-col-body">
                {cards.length === 0 && !isDropHere ? <div className="kp-empty">Sem tarefas</div> : null}
                {cards.map((card) => (
                  <CardView
                    key={card.id}
                    card={card}
                    isDone={column.isDone}
                    isDragging={dragging === card.id}
                    showPlaceholderBefore={isDropHere && dropTarget?.beforeCardId === card.id}
                    issuesById={issuesById}
                    projectsById={projectsById}
                    onOpen={() => setEditing({ card, isNew: false })}
                    onDragStart={onDragStart(card)}
                    onDragEnd={onDragEnd}
                    onDragOver={onDragOverCard(column.id, card)}
                  />
                ))}
                {isDropHere && dropTarget?.beforeCardId === null ? <div className="kp-placeholder" /> : null}
              </div>
            </section>
          );
        })}
      </div>

      {editing ? (
        <CardEditor
          key={editing.card.id}
          card={editing.card}
          isNew={editing.isNew}
          columns={board.columns}
          issues={issuesData.data?.issues ?? []}
          issuesById={issuesById}
          projects={projectsData.data ?? []}
          projectsById={projectsById}
          onCancel={() => setEditing(null)}
          onSave={saveCard}
          onDelete={() => deleteCard(editing.card.id)}
        />
      ) : null}
      {columnsOpen ? (
        <ColumnsEditor
          columns={board.columns}
          cardCount={(id) => board.cards.filter((c) => c.columnId === id).length}
          onCancel={() => setColumnsOpen(false)}
          onSave={saveColumns}
        />
      ) : null}
    </div>
  );
}

function SaveIndicator({ state, onRetry }: { state: SaveState; onRetry: () => void }) {
  if (state.kind === "saving") return <span>Salvando…</span>;
  if (state.kind === "saved") return <span>Salvo {relativeTime(state.at)}</span>;
  if (state.kind === "error") {
    return (
      <span className="kp-error">
        Falha ao salvar: {state.message}{" "}
        <button type="button" className="kp-btn small" onClick={onRetry}>
          tentar de novo
        </button>
      </span>
    );
  }
  return null;
}

// ---------------------------------------------------------------------------
// Cartão
// ---------------------------------------------------------------------------

function IssueChip({ issueId, issue, full }: { issueId: string; issue: IssueLite | undefined; full?: boolean }) {
  const nav = useHostNavigation();
  if (!issue) {
    return (
      <span className="kp-issue" title={`Task ${issueId} não encontrada nesta empresa`}>
        <span className="kp-dot st-missing" />
        <span className="kp-id">?</span>
      </span>
    );
  }
  const label = issue.identifier ?? issue.id.slice(0, 8);
  const tip = `${label} · ${statusLabel(issue.status)}${issue.assigneeName ? ` · ${issue.assigneeName}` : ""}\n${issue.title}`;
  return (
    <a
      {...nav.linkProps(`/issues/${encodeURIComponent(issue.identifier ?? issue.id)}`)}
      className="kp-issue"
      title={tip}
      onClickCapture={(e) => e.stopPropagation()}
      draggable={false}
    >
      <span className={`kp-dot st-${issue.status}`} />
      <span className="kp-id">{label}</span>
      {issue.assigneeName ? <span className="kp-who">{issue.assigneeName}</span> : null}
      {full ? <span className="kp-ititle">{issue.title}</span> : null}
    </a>
  );
}

function ProjectBadge({ projectId, project }: { projectId: string; project: ProjectLite | undefined }) {
  const nav = useHostNavigation();
  if (!project) {
    return (
      <span className="kp-badge project missing" title={`Projeto ${projectId} não encontrado nesta empresa`}>
        <span className="kp-swatch" />
        projeto?
      </span>
    );
  }
  return (
    <a
      {...nav.linkProps(`/projects/${encodeURIComponent(project.id)}`)}
      className="kp-badge project"
      title={`Projeto: ${project.name}`}
      onClickCapture={(e) => e.stopPropagation()}
      draggable={false}
    >
      <span className="kp-swatch" style={project.color ? { background: project.color } : undefined} />
      {project.name}
    </a>
  );
}

function CardView(props: {
  card: Card;
  isDone: boolean;
  isDragging: boolean;
  showPlaceholderBefore: boolean;
  issuesById: Map<string, IssueLite>;
  projectsById: Map<string, ProjectLite>;
  onOpen: () => void;
  onDragStart: (event: DragEvent) => void;
  onDragEnd: () => void;
  onDragOver: (event: DragEvent) => void;
}) {
  const { card, isDone, issuesById, projectsById } = props;
  const due = dueClass(card.dueDate, isDone);
  return (
    <>
      {props.showPlaceholderBefore ? <div className="kp-placeholder" /> : null}
      <article
        className={`kp-card${props.isDragging ? " dragging" : ""}${isDone ? " done" : ""}`}
        draggable
        onDragStart={props.onDragStart}
        onDragEnd={props.onDragEnd}
        onDragOver={props.onDragOver}
        onClick={props.onOpen}
        title="Clique para editar; arraste para mover"
      >
        <div className="kp-card-title">{card.title}</div>
        {card.notes ? <div className="kp-notes">{card.notes}</div> : null}
        {card.issueIds.length > 0 ? (
          <div className="kp-issues">
            {card.issueIds.map((id) => (
              <IssueChip key={id} issueId={id} issue={issuesById.get(id)} />
            ))}
          </div>
        ) : null}
        {(card.projectId || card.priority !== "normal" || card.dueDate || card.tags.length > 0) ? (
          <div className="kp-card-meta">
            {card.projectId ? <ProjectBadge projectId={card.projectId} project={projectsById.get(card.projectId)} /> : null}
            {card.priority !== "normal" ? <span className={`kp-badge prio-${card.priority}`}>{PRIORITY_LABEL[card.priority]}</span> : null}
            {card.dueDate ? (
              <span className={`kp-badge due ${due}`} title={due === "late" ? "Atrasada" : "Data limite"}>
                {due === "late" ? "Atrasou " : ""}
                {formatDue(card.dueDate)}
              </span>
            ) : null}
            {card.tags.map((tag) => (
              <span key={tag} className="kp-badge tag">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </article>
    </>
  );
}

// ---------------------------------------------------------------------------
// Editor de cartão
// ---------------------------------------------------------------------------

function Modal({ title, children, onClose }: { title: string; children: ReactNode; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="kp-overlay" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="kp-modal" role="dialog" aria-modal="true" aria-label={title}>
        <h2>{title}</h2>
        {children}
      </div>
    </div>
  );
}

function CardEditor(props: {
  card: Card;
  isNew: boolean;
  columns: Column[];
  issues: IssueLite[];
  issuesById: Map<string, IssueLite>;
  projects: ProjectLite[];
  projectsById: Map<string, ProjectLite>;
  onCancel: () => void;
  onSave: (card: Card) => void;
  onDelete: () => void;
}) {
  const [title, setTitle] = useState(props.card.title);
  const [notes, setNotes] = useState(props.card.notes);
  const [priority, setPriority] = useState<Priority>(props.card.priority);
  const [dueDate, setDueDate] = useState(props.card.dueDate ?? "");
  const [columnId, setColumnId] = useState(props.card.columnId);
  const [tagsText, setTagsText] = useState(props.card.tags.join(", "));
  const [issueIds, setIssueIds] = useState<string[]>(props.card.issueIds);
  const [projectId, setProjectId] = useState<string>(props.card.projectId ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Projeto gravado no cartão que não existe mais (ou não está na lista): mantém como opção para não perder o vínculo.
  const unknownProject = projectId && !props.projectsById.has(projectId) ? projectId : null;
  // Projeto sugerido pelas tasks ligadas quando o cartão ainda não tem projeto.
  const suggestedProject = useMemo(() => {
    if (projectId) return null;
    for (const id of issueIds) {
      const issue = props.issuesById.get(id);
      if (issue?.projectId && props.projectsById.has(issue.projectId)) return props.projectsById.get(issue.projectId)!;
    }
    return null;
  }, [projectId, issueIds, props.issuesById, props.projectsById]);

  /** Ao ligar uma task, se o cartão ainda não tem projeto, herda o da task. */
  const changeIssues = (ids: string[]) => {
    setIssueIds(ids);
    if (projectId) return;
    const added = ids.find((id) => !issueIds.includes(id));
    const issue = added ? props.issuesById.get(added) : undefined;
    if (issue?.projectId && props.projectsById.has(issue.projectId)) setProjectId(issue.projectId);
  };
  const titleRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  const canSave = title.trim().length > 0;
  const submit = () => {
    if (!canSave) return;
    props.onSave({
      ...props.card,
      title: title.trim(),
      notes,
      priority,
      dueDate: /^\d{4}-\d{2}-\d{2}$/.test(dueDate) ? dueDate : null,
      columnId,
      tags: parseTags(tagsText),
      issueIds,
      projectId: projectId || null,
    });
  };

  return (
    <Modal title={props.isNew ? "Nova tarefa" : "Editar tarefa"} onClose={props.onCancel}>
      <div className="kp-field">
        <label>Título</label>
        <input
          ref={titleRef}
          className="kp-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") submit();
          }}
          placeholder="O que precisa ser feito"
        />
      </div>
      <div className="kp-row">
        <div className="kp-field">
          <label>Coluna</label>
          <select className="kp-select" value={columnId} onChange={(e) => setColumnId(e.target.value)}>
            {props.columns.map((c) => (
              <option key={c.id} value={c.id}>
                {c.title}
              </option>
            ))}
          </select>
        </div>
        <div className="kp-field">
          <label>Prioridade</label>
          <select className="kp-select" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {PRIORITY_LABEL[p]}
              </option>
            ))}
          </select>
        </div>
        <div className="kp-field">
          <label>Data limite</label>
          <input className="kp-input" type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
        <div className="kp-field">
          <label>Projeto</label>
          <select className="kp-select" value={projectId} onChange={(e) => setProjectId(e.target.value)}>
            <option value="">Sem projeto</option>
            {unknownProject ? <option value={unknownProject}>(projeto não encontrado: {unknownProject.slice(0, 8)}…)</option> : null}
            {props.projects.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
                {p.status === "completed" ? " (concluído)" : p.status === "cancelled" ? " (cancelado)" : ""}
              </option>
            ))}
          </select>
          {suggestedProject ? (
            <button type="button" className="kp-btn small ghost" style={{ alignSelf: "flex-start" }} onClick={() => setProjectId(suggestedProject.id)}>
              usar “{suggestedProject.name}” (da task ligada)
            </button>
          ) : null}
        </div>
        <div className="kp-field">
          <label>Etiquetas (separe por vírgula)</label>
          <input className="kp-input" value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="cliente, urgente, banco" />
        </div>
      </div>
      <div className="kp-field">
        <label>Notas</label>
        <textarea className="kp-textarea" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Contexto, próximos passos, links…" />
      </div>
      <IssueLinker issues={props.issues} issuesById={props.issuesById} selected={issueIds} onChange={changeIssues} />
      <div className="kp-modal-actions">
        {!props.isNew ? (
          confirmDelete ? (
            <span className="kp-left" style={{ display: "inline-flex", gap: 6, alignItems: "center" }}>
              <span className="kp-muted">Excluir esta tarefa?</span>
              <button type="button" className="kp-btn small danger" onClick={props.onDelete}>
                Sim, excluir
              </button>
              <button type="button" className="kp-btn small" onClick={() => setConfirmDelete(false)}>
                Não
              </button>
            </span>
          ) : (
            <button type="button" className="kp-btn ghost kp-left" onClick={() => setConfirmDelete(true)}>
              Excluir
            </button>
          )
        ) : null}
        <button type="button" className="kp-btn" onClick={props.onCancel}>
          Cancelar
        </button>
        <button type="button" className="kp-btn primary" disabled={!canSave} onClick={submit}>
          {props.isNew ? "Criar" : "Salvar"}
        </button>
      </div>
    </Modal>
  );
}

function IssueLinker(props: {
  issues: IssueLite[];
  issuesById: Map<string, IssueLite>;
  selected: string[];
  onChange: (ids: string[]) => void;
}) {
  const [search, setSearch] = useState("");
  const [includeDone, setIncludeDone] = useState(false);
  const q = search.trim().toLowerCase();
  const results = useMemo(() => {
    const out: IssueLite[] = [];
    for (const issue of props.issues) {
      if (!includeDone && (issue.status === "done" || issue.status === "cancelled")) continue;
      if (q) {
        const hay = `${issue.identifier ?? ""} ${issue.title} ${issue.assigneeName ?? ""} ${issue.projectName ?? ""}`.toLowerCase();
        if (!hay.includes(q)) continue;
      }
      out.push(issue);
      if (out.length >= 60) break;
    }
    return out;
  }, [props.issues, q, includeDone]);

  const add = (id: string) => {
    if (props.selected.includes(id) || props.selected.length >= MAX_ISSUES_PER_CARD) return;
    props.onChange([...props.selected, id]);
  };
  const remove = (id: string) => props.onChange(props.selected.filter((x) => x !== id));

  return (
    <div className="kp-field">
      <label>Tasks do Paperclip ligadas ({props.selected.length})</label>
      {props.selected.length > 0 ? (
        <div className="kp-linked">
          {props.selected.map((id) => (
            <div key={id} className="kp-linked-row">
              <IssueChip issueId={id} issue={props.issuesById.get(id)} full />
              <button type="button" className="kp-btn small ghost" title="Desligar" onClick={() => remove(id)}>
                ✕
              </button>
            </div>
          ))}
        </div>
      ) : null}
      <div className="kp-row" style={{ alignItems: "center" }}>
        <div className="kp-field" style={{ flex: "1 1 200px" }}>
          <input className="kp-input" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Buscar task por código, título, agente ou projeto" />
        </div>
        <label className="kp-check">
          <input type="checkbox" checked={includeDone} onChange={(e) => setIncludeDone(e.target.checked)} /> incluir concluídas
        </label>
      </div>
      <div className="kp-picker">
        {results.length === 0 ? <div className="kp-empty">Nenhuma task encontrada</div> : null}
        {results.map((issue) => {
          const selected = props.selected.includes(issue.id);
          return (
            <div
              key={issue.id}
              className={`kp-pick${selected ? " selected" : ""}`}
              onClick={() => !selected && add(issue.id)}
              title={issue.title}
            >
              <span className={`kp-dot st-${issue.status}`} />
              <span className="kp-id">{issue.identifier ?? issue.id.slice(0, 8)}</span>
              <span className="kp-t">{issue.title}</span>
              <span className="kp-who">
                {statusLabel(issue.status)}
                {issue.assigneeName ? ` · ${issue.assigneeName}` : ""}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Editor de colunas
// ---------------------------------------------------------------------------

function ColumnsEditor(props: {
  columns: Column[];
  cardCount: (columnId: string) => number;
  onCancel: () => void;
  onSave: (columns: Column[], moveCardsFrom: Record<string, string>) => void;
}) {
  const [columns, setColumns] = useState<Column[]>(props.columns.map((c) => ({ ...c })));
  const [removed, setRemoved] = useState<Record<string, string>>({});
  const [newTitle, setNewTitle] = useState("");

  const update = (id: string, patch: Partial<Column>) => setColumns((cur) => cur.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  const move = (id: string, delta: number) =>
    setColumns((cur) => {
      const idx = cur.findIndex((c) => c.id === id);
      const next = idx + delta;
      if (idx < 0 || next < 0 || next >= cur.length) return cur;
      const copy = cur.slice();
      const [item] = copy.splice(idx, 1);
      copy.splice(next, 0, item!);
      return copy;
    });
  const remove = (id: string) => {
    if (columns.length <= 1) return;
    const remaining = columns.filter((c) => c.id !== id);
    setColumns(remaining);
    if (props.cardCount(id) > 0) setRemoved((cur) => ({ ...cur, [id]: remaining[0]!.id }));
  };
  const add = () => {
    const title = newTitle.trim();
    if (!title) return;
    setColumns((cur) => [...cur, { id: newId("col"), title, isDone: false }]);
    setNewTitle("");
  };
  const valid = columns.length > 0 && columns.every((c) => c.title.trim().length > 0);

  return (
    <Modal title="Colunas do quadro" onClose={props.onCancel}>
      <div className="kp-cols-list">
        {columns.map((c, i) => (
          <div key={c.id} className="kp-cols-row">
            <input className="kp-input" value={c.title} onChange={(e) => update(c.id, { title: e.target.value })} />
            <label className="kp-check" title="Cartões nesta coluna contam como concluídos">
              <input type="checkbox" checked={c.isDone} onChange={(e) => update(c.id, { isDone: e.target.checked })} /> concluída
            </label>
            <button type="button" className="kp-btn small" disabled={i === 0} onClick={() => move(c.id, -1)} title="Mover para a esquerda">
              ←
            </button>
            <button type="button" className="kp-btn small" disabled={i === columns.length - 1} onClick={() => move(c.id, 1)} title="Mover para a direita">
              →
            </button>
            <button type="button" className="kp-btn small danger" disabled={columns.length <= 1} onClick={() => remove(c.id)} title="Remover coluna">
              ✕
            </button>
          </div>
        ))}
      </div>
      {Object.keys(removed).length > 0 ? (
        <div className="kp-cols-list">
          {Object.entries(removed).map(([fromId, toId]) => {
            const from = props.columns.find((c) => c.id === fromId);
            return (
              <div key={fromId} className="kp-cols-row">
                <span className="kp-muted">
                  Os {props.cardCount(fromId)} cartões de “{from?.title}” vão para
                </span>
                <select className="kp-select" value={toId} onChange={(e) => setRemoved((cur) => ({ ...cur, [fromId]: e.target.value }))}>
                  {columns.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      ) : null}
      <div className="kp-cols-row">
        <input
          className="kp-input"
          value={newTitle}
          onChange={(e) => setNewTitle(e.target.value)}
          placeholder="Nova coluna"
          onKeyDown={(e) => {
            if (e.key === "Enter") add();
          }}
        />
        <button type="button" className="kp-btn" onClick={add} disabled={!newTitle.trim()}>
          Adicionar
        </button>
      </div>
      <div className="kp-modal-actions">
        <button type="button" className="kp-btn" onClick={props.onCancel}>
          Cancelar
        </button>
        <button type="button" className="kp-btn primary" disabled={!valid} onClick={() => props.onSave(columns.map((c) => ({ ...c, title: c.title.trim() })), removed)}>
          Salvar colunas
        </button>
      </div>
    </Modal>
  );
}
