// Tipos compartilhados entre o worker (Node) e a UI (navegador).
// Tudo aqui atravessa a ponte do plugin, então precisa ser serializável em JSON.

export type Priority = "baixa" | "normal" | "alta" | "urgente";
export const PRIORITIES: Priority[] = ["baixa", "normal", "alta", "urgente"];

export interface Column {
  id: string;
  title: string;
  /** Cartões movidos para esta coluna recebem `completedAt`. */
  isDone: boolean;
}

export interface Card {
  id: string;
  title: string;
  notes: string;
  priority: Priority;
  /** Data limite no formato YYYY-MM-DD, ou null. */
  dueDate: string | null;
  columnId: string;
  tags: string[];
  /** IDs (UUID) de issues do Paperclip ligadas a este cartão. */
  issueIds: string[];
  /** ID (UUID) do projeto do Paperclip ao qual o cartão está associado, ou null. */
  projectId: string | null;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
}

export interface Board {
  version: 1;
  /** Incrementa a cada gravação; usado para detectar gravações concorrentes. */
  revision: number;
  columns: Column[];
  /** A ordem do array é a ordem dos cartões dentro de cada coluna. */
  cards: Card[];
  updatedAt: string | null;
}

export interface IssueLite {
  id: string;
  identifier: string | null;
  title: string;
  status: string;
  priority: string;
  assigneeAgentId: string | null;
  assigneeName: string | null;
  projectId: string | null;
  projectName: string | null;
  parentId: string | null;
  updatedAt: string | null;
}

export interface ProjectLite {
  id: string;
  name: string;
  status: string;
  color: string | null;
}

export interface IssuesResponse {
  issues: IssueLite[];
  fetchedAt: string;
  /** true quando a lista bateu no teto e pode estar incompleta. */
  truncated: boolean;
}

export interface BoardScopeInfo {
  /** "user" = um quadro por usuário; "shared" = um quadro por empresa. */
  mode: "user" | "shared";
}

export type SaveBoardResult =
  | { ok: true; board: Board }
  | { ok: false; conflict: true; board: Board };

export const MAX_CARDS = 2000;
export const MAX_COLUMNS = 20;
export const MAX_TITLE = 300;
export const MAX_NOTES = 20000;
export const MAX_ISSUES_PER_CARD = 50;
export const ISSUE_LIST_LIMIT = 3000;

export function newId(prefix: string): string {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${rand}`;
}

export function defaultColumns(): Column[] {
  return [
    { id: "col_todo", title: "A fazer", isDone: false },
    { id: "col_doing", title: "Em andamento", isDone: false },
    { id: "col_waiting", title: "Aguardando", isDone: false },
    { id: "col_done", title: "Concluído", isDone: true },
  ];
}

export function emptyBoard(): Board {
  return { version: 1, revision: 0, columns: defaultColumns(), cards: [], updatedAt: null };
}

function asString(value: unknown, max: number, fallback = ""): string {
  return typeof value === "string" ? value.slice(0, max) : fallback;
}

function asStringArray(value: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(value)) return [];
  const out: string[] = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (trimmed && !out.includes(trimmed)) out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}

function asPriority(value: unknown): Priority {
  return typeof value === "string" && (PRIORITIES as string[]).includes(value) ? (value as Priority) : "normal";
}

function asDate(value: unknown): string | null {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}

function asIso(value: unknown, fallback: string): string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : fallback;
}

/** Aceita qualquer JSON e devolve um quadro válido; nunca lança. */
export function normalizeBoard(raw: unknown): Board {
  const now = new Date().toISOString();
  if (!raw || typeof raw !== "object") return emptyBoard();
  const input = raw as Record<string, unknown>;

  const columns: Column[] = [];
  if (Array.isArray(input.columns)) {
    for (const item of input.columns) {
      if (!item || typeof item !== "object") continue;
      const col = item as Record<string, unknown>;
      const id = asString(col.id, 64);
      const title = asString(col.title, 80).trim();
      if (!id || !title || columns.some((c) => c.id === id)) continue;
      columns.push({ id, title, isDone: col.isDone === true });
      if (columns.length >= MAX_COLUMNS) break;
    }
  }
  if (columns.length === 0) columns.push(...defaultColumns());
  const firstColumnId = columns[0]!.id;

  const cards: Card[] = [];
  if (Array.isArray(input.cards)) {
    for (const item of input.cards) {
      if (!item || typeof item !== "object") continue;
      const card = item as Record<string, unknown>;
      const id = asString(card.id, 64);
      const title = asString(card.title, MAX_TITLE).trim();
      if (!id || !title || cards.some((c) => c.id === id)) continue;
      const columnId = columns.some((c) => c.id === card.columnId) ? (card.columnId as string) : firstColumnId;
      cards.push({
        id,
        title,
        notes: asString(card.notes, MAX_NOTES),
        priority: asPriority(card.priority),
        dueDate: asDate(card.dueDate),
        columnId,
        tags: asStringArray(card.tags, 20, 40),
        issueIds: asStringArray(card.issueIds, MAX_ISSUES_PER_CARD, 64),
        projectId: typeof card.projectId === "string" && card.projectId.length > 0 && card.projectId.length <= 64 ? card.projectId : null,
        createdAt: asIso(card.createdAt, now),
        updatedAt: asIso(card.updatedAt, now),
        completedAt: typeof card.completedAt === "string" && !Number.isNaN(Date.parse(card.completedAt)) ? card.completedAt : null,
      });
      if (cards.length >= MAX_CARDS) break;
    }
  }

  return {
    version: 1,
    revision: typeof input.revision === "number" && Number.isFinite(input.revision) ? Math.max(0, Math.floor(input.revision)) : 0,
    columns,
    cards,
    updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : null,
  };
}
