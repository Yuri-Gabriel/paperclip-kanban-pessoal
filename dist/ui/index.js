// src/ui/SidebarLink.tsx
import { useHostNavigation } from "@paperclipai/plugin-sdk/ui";

// src/manifest.ts
var ROUTE_PATH = "minhas-tarefas";

// src/ui/useInjectedStyles.ts
import { useEffect } from "react";

// src/ui/styles.ts
var CSS = `
.kp-root { color: var(--foreground); font-size: 13px; display: flex; flex-direction: column; gap: 10px; padding: 16px 20px 24px; min-width: 0; }
.kp-root * { box-sizing: border-box; }
.kp-header { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
.kp-title { font-size: 18px; font-weight: 600; margin: 0 8px 0 0; }
.kp-grow { flex: 1 1 160px; min-width: 120px; }
.kp-input, .kp-select, .kp-btn, .kp-textarea {
  font: inherit; font-size: 13px; color: var(--foreground); background: var(--background);
  border: 1px solid var(--input); border-radius: var(--radius); padding: 0 8px; height: 30px;
}
.kp-input { width: 100%; }
.kp-textarea { height: auto; min-height: 90px; padding: 6px 8px; width: 100%; resize: vertical; font-family: inherit; }
.kp-btn { cursor: pointer; white-space: nowrap; display: inline-flex; align-items: center; gap: 6px; }
.kp-btn:hover:not([disabled]) { background: var(--accent); }
.kp-btn[disabled] { opacity: 0.55; cursor: default; }
.kp-btn.primary { background: var(--primary); color: var(--primary-foreground); border-color: var(--primary); }
.kp-btn.danger { color: var(--destructive); border-color: var(--destructive); }
.kp-btn.small { height: 24px; padding: 0 6px; font-size: 12px; }
.kp-btn.ghost { border-color: transparent; background: transparent; }
.kp-check { display: inline-flex; align-items: center; gap: 6px; cursor: pointer; white-space: nowrap; }
.kp-status { color: var(--muted-foreground); font-size: 12px; min-height: 16px; display: flex; gap: 12px; flex-wrap: wrap; align-items: center; }
.kp-error { color: var(--destructive); }
.kp-board { display: flex; gap: 12px; align-items: flex-start; overflow-x: auto; padding-bottom: 8px; min-height: 60vh; }
.kp-col { flex: 0 0 290px; width: 290px; background: var(--muted); border: 1px solid var(--border); border-radius: calc(var(--radius) + 2px); display: flex; flex-direction: column; max-height: calc(100vh - 170px); }
.kp-col.drop { outline: 2px dashed var(--primary); outline-offset: -2px; }
.kp-col-head { display: flex; align-items: center; gap: 6px; padding: 8px 10px; font-weight: 600; border-bottom: 1px solid var(--border); }
.kp-col-count { color: var(--muted-foreground); font-weight: 400; font-size: 12px; }
.kp-col-body { padding: 8px; display: flex; flex-direction: column; gap: 8px; overflow-y: auto; min-height: 60px; flex: 1 1 auto; }
.kp-card { background: var(--card); color: var(--card-foreground); border: 1px solid var(--border); border-radius: var(--radius); padding: 8px 10px; cursor: grab; display: flex; flex-direction: column; gap: 6px; }
.kp-card:hover { border-color: var(--ring); }
.kp-card.dragging { opacity: 0.45; }
.kp-card.done .kp-card-title { text-decoration: line-through; color: var(--muted-foreground); }
.kp-card-title { font-weight: 500; line-height: 1.3; word-break: break-word; }
.kp-card-meta { display: flex; flex-wrap: wrap; gap: 4px 6px; align-items: center; font-size: 11px; color: var(--muted-foreground); }
.kp-badge { display: inline-flex; align-items: center; gap: 4px; padding: 1px 6px; border-radius: 999px; font-size: 11px; line-height: 16px; border: 1px solid transparent; white-space: nowrap; max-width: 100%; }
.kp-badge.project { background: var(--background); color: var(--foreground); border-color: var(--border); text-decoration: none; font-weight: 500; }
.kp-badge.project:hover { border-color: var(--ring); background: var(--accent); }
.kp-badge.project .kp-swatch { width: 8px; height: 8px; border-radius: 2px; display: inline-block; background: var(--muted-foreground); flex: none; }
.kp-badge.project.missing { color: var(--muted-foreground); border-style: dashed; }
.kp-badge.tag { background: var(--secondary); color: var(--secondary-foreground); }
.kp-badge.due { background: var(--secondary); color: var(--secondary-foreground); }
.kp-badge.due.late { background: oklch(0.6 0.2 25 / 0.15); color: oklch(0.55 0.2 25); border-color: oklch(0.6 0.2 25 / 0.4); }
.kp-badge.due.soon { background: oklch(0.75 0.15 70 / 0.18); color: oklch(0.5 0.15 60); border-color: oklch(0.75 0.15 70 / 0.5); }
.kp-badge.prio-alta { background: oklch(0.75 0.15 70 / 0.18); color: oklch(0.5 0.15 60); }
.kp-badge.prio-urgente { background: oklch(0.6 0.2 25 / 0.15); color: oklch(0.55 0.2 25); }
.kp-badge.prio-baixa { background: var(--secondary); color: var(--muted-foreground); }
.kp-placeholder { height: 3px; border-radius: 2px; background: var(--primary); margin: -4px 0; }
.kp-issue { display: inline-flex; align-items: center; gap: 5px; padding: 2px 7px 2px 5px; border-radius: 999px; font-size: 11px; line-height: 16px; border: 1px solid var(--border); background: var(--background); color: var(--foreground); text-decoration: none; max-width: 100%; }
.kp-issue:hover { border-color: var(--ring); background: var(--accent); }
.kp-issue .kp-id { font-weight: 600; font-variant-numeric: tabular-nums; }
.kp-issue .kp-who { color: var(--muted-foreground); }
.kp-issue .kp-ititle { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 150px; color: var(--muted-foreground); }
.kp-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; background: var(--muted-foreground); flex: none; }
.kp-dot.st-todo, .kp-dot.st-backlog { background: oklch(0.6 0.17 250); }
.kp-dot.st-in_progress { background: oklch(0.58 0.18 280); }
.kp-dot.st-in_review { background: oklch(0.6 0.17 305); }
.kp-dot.st-blocked { background: oklch(0.6 0.21 25); }
.kp-dot.st-done { background: oklch(0.65 0.16 145); }
.kp-dot.st-cancelled { background: var(--muted-foreground); }
.kp-dot.st-missing { background: transparent; border: 1px dashed var(--muted-foreground); }
.kp-issues { display: flex; flex-wrap: wrap; gap: 4px; }
.kp-overlay { position: fixed; inset: 0; background: oklch(0 0 0 / 0.45); display: flex; align-items: flex-start; justify-content: center; padding: 6vh 16px; z-index: 60; overflow-y: auto; }
.kp-modal { background: var(--popover); color: var(--popover-foreground); border: 1px solid var(--border); border-radius: calc(var(--radius) + 4px); width: 100%; max-width: 720px; padding: 18px 20px 16px; display: flex; flex-direction: column; gap: 12px; box-shadow: 0 20px 50px oklch(0 0 0 / 0.35); }
.kp-modal h2 { margin: 0; font-size: 16px; }
.kp-field { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.kp-field label { font-size: 12px; color: var(--muted-foreground); }
.kp-row { display: flex; gap: 10px; flex-wrap: wrap; }
.kp-row > .kp-field { flex: 1 1 140px; }
.kp-modal-actions { display: flex; gap: 8px; justify-content: flex-end; flex-wrap: wrap; }
.kp-modal-actions .kp-left { margin-right: auto; }
.kp-picker { border: 1px solid var(--border); border-radius: var(--radius); max-height: 260px; overflow-y: auto; background: var(--background); }
.kp-pick { display: flex; gap: 8px; align-items: center; padding: 6px 8px; cursor: pointer; border-bottom: 1px solid var(--border); }
.kp-pick:last-child { border-bottom: 0; }
.kp-pick:hover { background: var(--accent); }
.kp-pick .kp-id { font-weight: 600; min-width: 64px; }
.kp-pick .kp-t { flex: 1 1 auto; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.kp-pick .kp-who { color: var(--muted-foreground); font-size: 11px; white-space: nowrap; }
.kp-pick.selected { opacity: 0.5; cursor: default; }
.kp-linked { display: flex; flex-direction: column; gap: 4px; }
.kp-linked-row { display: flex; gap: 8px; align-items: center; }
.kp-linked-row .kp-issue { flex: 1 1 auto; justify-content: flex-start; }
.kp-cols-list { display: flex; flex-direction: column; gap: 6px; }
.kp-cols-row { display: flex; gap: 6px; align-items: center; }
.kp-cols-row .kp-input { flex: 1 1 auto; }
.kp-empty { color: var(--muted-foreground); font-size: 12px; padding: 10px; text-align: center; border: 1px dashed var(--border); border-radius: var(--radius); }
.kp-sidebar-link { display: flex; align-items: center; gap: 10px; padding: 8px 12px; font-size: 13px; font-weight: 500; color: var(--foreground); opacity: 0.85; text-decoration: none; border-radius: var(--radius); }
.kp-sidebar-link:hover { background: var(--accent); opacity: 1; }
.kp-muted { color: var(--muted-foreground); }
.kp-notes { white-space: pre-wrap; font-size: 12px; color: var(--muted-foreground); max-height: 60px; overflow: hidden; }
@media (max-width: 767px) { .kp-root { padding: 12px; } .kp-col { flex-basis: 260px; width: 260px; max-height: none; } }
`;

// src/ui/useInjectedStyles.ts
var STYLE_ID = "kp-styles";
function useInjectedStyles() {
  useEffect(() => {
    if (typeof document === "undefined" || document.getElementById(STYLE_ID)) return;
    const style = document.createElement("style");
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }, []);
}

// src/ui/SidebarLink.tsx
import { jsx, jsxs } from "react/jsx-runtime";
function KanbanIcon() {
  return /* @__PURE__ */ jsxs("svg", { width: "16", height: "16", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "2", strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": "true", children: [
    /* @__PURE__ */ jsx("rect", { x: "3", y: "3", width: "5", height: "18", rx: "1" }),
    /* @__PURE__ */ jsx("rect", { x: "10", y: "3", width: "5", height: "12", rx: "1" }),
    /* @__PURE__ */ jsx("rect", { x: "17", y: "3", width: "4", height: "8", rx: "1" })
  ] });
}
function SidebarLink(_props) {
  useInjectedStyles();
  const nav = useHostNavigation();
  return /* @__PURE__ */ jsxs("a", { ...nav.linkProps(`/${ROUTE_PATH}`), className: "kp-sidebar-link", children: [
    /* @__PURE__ */ jsx(KanbanIcon, {}),
    /* @__PURE__ */ jsx("span", { children: "Minhas tarefas" })
  ] });
}

// src/ui/KanbanPage.tsx
import { useHostNavigation as useHostNavigation2, usePluginAction, usePluginData, usePluginToast } from "@paperclipai/plugin-sdk/ui";
import { useCallback, useEffect as useEffect2, useMemo, useRef, useState } from "react";

// src/shared/types.ts
var PRIORITIES = ["baixa", "normal", "alta", "urgente"];
var MAX_CARDS = 2e3;
var MAX_COLUMNS = 20;
var MAX_TITLE = 300;
var MAX_NOTES = 2e4;
var MAX_ISSUES_PER_CARD = 50;
function newId(prefix) {
  const rand = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID().slice(0, 8) : Math.random().toString(36).slice(2, 10);
  return `${prefix}_${Date.now().toString(36)}${rand}`;
}
function defaultColumns() {
  return [
    { id: "col_todo", title: "A fazer", isDone: false },
    { id: "col_doing", title: "Em andamento", isDone: false },
    { id: "col_waiting", title: "Aguardando", isDone: false },
    { id: "col_done", title: "Conclu\xEDdo", isDone: true }
  ];
}
function emptyBoard() {
  return { version: 1, revision: 0, columns: defaultColumns(), cards: [], updatedAt: null };
}
function asString(value, max, fallback = "") {
  return typeof value === "string" ? value.slice(0, max) : fallback;
}
function asStringArray(value, maxItems, maxLen) {
  if (!Array.isArray(value)) return [];
  const out = [];
  for (const item of value) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim().slice(0, maxLen);
    if (trimmed && !out.includes(trimmed)) out.push(trimmed);
    if (out.length >= maxItems) break;
  }
  return out;
}
function asPriority(value) {
  return typeof value === "string" && PRIORITIES.includes(value) ? value : "normal";
}
function asDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) ? value : null;
}
function asIso(value, fallback) {
  return typeof value === "string" && !Number.isNaN(Date.parse(value)) ? value : fallback;
}
function normalizeBoard(raw) {
  const now = (/* @__PURE__ */ new Date()).toISOString();
  if (!raw || typeof raw !== "object") return emptyBoard();
  const input = raw;
  const columns = [];
  if (Array.isArray(input.columns)) {
    for (const item of input.columns) {
      if (!item || typeof item !== "object") continue;
      const col = item;
      const id = asString(col.id, 64);
      const title = asString(col.title, 80).trim();
      if (!id || !title || columns.some((c) => c.id === id)) continue;
      columns.push({ id, title, isDone: col.isDone === true });
      if (columns.length >= MAX_COLUMNS) break;
    }
  }
  if (columns.length === 0) columns.push(...defaultColumns());
  const firstColumnId = columns[0].id;
  const cards = [];
  if (Array.isArray(input.cards)) {
    for (const item of input.cards) {
      if (!item || typeof item !== "object") continue;
      const card = item;
      const id = asString(card.id, 64);
      const title = asString(card.title, MAX_TITLE).trim();
      if (!id || !title || cards.some((c) => c.id === id)) continue;
      const columnId = columns.some((c) => c.id === card.columnId) ? card.columnId : firstColumnId;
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
        completedAt: typeof card.completedAt === "string" && !Number.isNaN(Date.parse(card.completedAt)) ? card.completedAt : null
      });
      if (cards.length >= MAX_CARDS) break;
    }
  }
  return {
    version: 1,
    revision: typeof input.revision === "number" && Number.isFinite(input.revision) ? Math.max(0, Math.floor(input.revision)) : 0,
    columns,
    cards,
    updatedAt: typeof input.updatedAt === "string" ? input.updatedAt : null
  };
}

// src/ui/format.ts
var STATUS_LABEL = {
  backlog: "Backlog",
  todo: "A fazer",
  in_progress: "Em andamento",
  in_review: "Em revis\xE3o",
  blocked: "Bloqueada",
  done: "Conclu\xEDda",
  cancelled: "Cancelada"
};
var PRIORITY_LABEL = {
  baixa: "Baixa",
  normal: "Normal",
  alta: "Alta",
  urgente: "Urgente"
};
function statusLabel(status) {
  return STATUS_LABEL[status] ?? status;
}
function todayIso() {
  const d = /* @__PURE__ */ new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
function formatDue(iso) {
  const [y, m, d] = iso.split("-");
  const year = (/* @__PURE__ */ new Date()).getFullYear();
  return Number(y) === year ? `${d}/${m}` : `${d}/${m}/${y}`;
}
function dueClass(iso, isDone) {
  if (!iso || isDone) return "";
  const today = todayIso();
  if (iso < today) return "late";
  const diff = (Date.parse(iso) - Date.parse(today)) / 864e5;
  return diff <= 2 ? "soon" : "";
}
function relativeTime(iso) {
  if (!iso) return "";
  const diff = Date.now() - Date.parse(iso);
  const min = Math.round(diff / 6e4);
  if (min < 1) return "agora";
  if (min < 60) return `h\xE1 ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `h\xE1 ${h} h`;
  const d = Math.round(h / 24);
  return `h\xE1 ${d} d`;
}
function parseTags(text) {
  return Array.from(new Set(text.split(/[,;]/).map((t) => t.trim()).filter(Boolean))).slice(0, 20);
}

// src/ui/KanbanPage.tsx
import { Fragment, jsx as jsx2, jsxs as jsxs2 } from "react/jsx-runtime";
var ISSUES_REFRESH_MS = 6e4;
var EMPTY_IDS = [];
function sameIds(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}
function moveCard(board, cardId, columnId, beforeCardId) {
  const card = board.cards.find((c) => c.id === cardId);
  if (!card || cardId === beforeCardId) return board;
  const column = board.columns.find((c) => c.id === columnId);
  if (!column) return board;
  const rest = board.cards.filter((c) => c.id !== cardId);
  const now = (/* @__PURE__ */ new Date()).toISOString();
  const moved = {
    ...card,
    columnId,
    updatedAt: card.columnId === columnId ? card.updatedAt : now,
    completedAt: column.isDone ? card.completedAt ?? now : null
  };
  let insertAt = rest.length;
  if (beforeCardId) {
    const idx = rest.findIndex((c) => c.id === beforeCardId);
    if (idx >= 0) insertAt = idx;
  } else {
    for (let i = rest.length - 1; i >= 0; i -= 1) {
      if (rest[i].columnId === columnId) {
        insertAt = i + 1;
        break;
      }
    }
  }
  rest.splice(insertAt, 0, moved);
  return { ...board, cards: rest };
}
function cardMatches(card, query, issuesById, projectsById) {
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
function downloadJson(filename, value) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function KanbanPage({ context }) {
  useInjectedStyles();
  const toast = usePluginToast();
  const companyId = context.companyId ?? "";
  const userId = context.userId ?? "";
  const boardParams = useMemo(() => ({ companyId, userId }), [companyId, userId]);
  const remote = usePluginData("board", boardParams);
  const issuesParams = useMemo(() => ({ companyId }), [companyId]);
  const issuesData = usePluginData("issues", issuesParams);
  const projectsData = usePluginData("projects", issuesParams);
  const saveAction = usePluginAction("save-board");
  const [board, setBoard] = useState(null);
  const [mode, setMode] = useState("user");
  const [saveState, setSaveState] = useState({ kind: "idle" });
  const [query, setQuery] = useState("");
  const [hideDone, setHideDone] = useState(false);
  const [projectFilter, setProjectFilter] = useState("");
  const [editing, setEditing] = useState(null);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [dragging, setDragging] = useState(null);
  const [dropTarget, setDropTarget] = useState(null);
  const revisionRef = useRef(0);
  const dirtyRef = useRef(false);
  const pendingRef = useRef(null);
  const timerRef = useRef(null);
  const savingRef = useRef(false);
  useEffect2(() => {
    if (!remote.data || dirtyRef.current) return;
    const { mode: remoteMode, ...rest } = remote.data;
    setBoard(normalizeBoard(rest));
    setMode(remoteMode);
    revisionRef.current = rest.revision;
  }, [remote.data]);
  useEffect2(() => {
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
      const result = await saveAction({ companyId, userId, baseRevision: revisionRef.current, board: next });
      if (result.ok) {
        revisionRef.current = result.board.revision;
        if (!pendingRef.current) {
          dirtyRef.current = false;
          setSaveState({ kind: "saved", at: result.board.updatedAt ?? (/* @__PURE__ */ new Date()).toISOString() });
        }
      } else {
        pendingRef.current = null;
        dirtyRef.current = false;
        revisionRef.current = result.board.revision;
        setBoard(result.board);
        setSaveState({ kind: "idle" });
        toast({ title: "Quadro atualizado por outra sess\xE3o", body: "Sua \xFAltima altera\xE7\xE3o n\xE3o foi gravada. O quadro foi recarregado.", tone: "warn" });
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
    (updater) => {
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
    [flush]
  );
  useEffect2(() => () => {
    if (timerRef.current) window.clearTimeout(timerRef.current);
  }, []);
  const listedById = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const issue of issuesData.data?.issues ?? []) map.set(issue.id, issue);
    return map;
  }, [issuesData.data]);
  const missingIds = useMemo(() => {
    if (!board || !issuesData.data) return EMPTY_IDS;
    const ids = /* @__PURE__ */ new Set();
    for (const card of board.cards) for (const id of card.issueIds) if (!listedById.has(id)) ids.add(id);
    return Array.from(ids).sort();
  }, [board, issuesData.data, listedById]);
  const stableMissingRef = useRef(EMPTY_IDS);
  if (!sameIds(stableMissingRef.current, missingIds)) stableMissingRef.current = missingIds;
  const linkedParams = useMemo(() => ({ companyId, ids: stableMissingRef.current }), [companyId, stableMissingRef.current]);
  const linked = usePluginData("linked-issues", linkedParams);
  const issuesById = useMemo(() => {
    const map = new Map(listedById);
    for (const issue of linked.data ?? []) map.set(issue.id, issue);
    return map;
  }, [listedById, linked.data]);
  const projectsById = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    for (const project of projectsData.data ?? []) map.set(project.id, project);
    return map;
  }, [projectsData.data]);
  const visibleColumns = useMemo(() => board ? board.columns.filter((c) => !(hideDone && c.isDone)) : [], [board, hideDone]);
  const cardsByColumn = useMemo(() => {
    const map = /* @__PURE__ */ new Map();
    if (!board) return map;
    for (const column of board.columns) map.set(column.id, []);
    for (const card of board.cards) {
      if (projectFilter === "none" ? card.projectId !== null : projectFilter !== "" && card.projectId !== projectFilter) continue;
      if (!cardMatches(card, query.trim(), issuesById, projectsById)) continue;
      map.get(card.columnId)?.push(card);
    }
    return map;
  }, [board, query, issuesById, projectsById, projectFilter]);
  const onDragStart = (card) => (event) => {
    event.dataTransfer.setData("text/plain", card.id);
    event.dataTransfer.effectAllowed = "move";
    setDragging(card.id);
  };
  const onDragEnd = () => {
    setDragging(null);
    setDropTarget(null);
  };
  const onDragOverCard = (columnId, card) => (event) => {
    if (!dragging) return;
    event.preventDefault();
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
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
  const onDragOverColumn = (columnId) => (event) => {
    if (!dragging) return;
    event.preventDefault();
    if (!dropTarget || dropTarget.columnId !== columnId) setDropTarget({ columnId, beforeCardId: null });
  };
  const onDrop = (columnId) => (event) => {
    event.preventDefault();
    const cardId = event.dataTransfer.getData("text/plain") || dragging;
    const target = dropTarget && dropTarget.columnId === columnId ? dropTarget : { columnId, beforeCardId: null };
    if (cardId) commit((current) => moveCard(current, cardId, target.columnId, target.beforeCardId));
    setDragging(null);
    setDropTarget(null);
  };
  const openNew = (columnId, issue) => {
    if (!board) return;
    const now = (/* @__PURE__ */ new Date()).toISOString();
    const first = columnId ?? board.columns.find((c) => !c.isDone)?.id ?? board.columns[0].id;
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
        completedAt: null
      }
    });
  };
  const saveCard = (card) => {
    commit((current) => {
      const column = current.columns.find((c) => c.id === card.columnId) ?? current.columns[0];
      const now = (/* @__PURE__ */ new Date()).toISOString();
      const next = {
        ...card,
        columnId: column.id,
        updatedAt: now,
        completedAt: column.isDone ? card.completedAt ?? now : null
      };
      const exists = current.cards.some((c) => c.id === card.id);
      if (!exists) {
        return moveCard({ ...current, cards: [...current.cards, next] }, next.id, next.columnId, null);
      }
      const previous = current.cards.find((c) => c.id === card.id);
      const replaced = { ...current, cards: current.cards.map((c) => c.id === card.id ? next : c) };
      return previous.columnId === next.columnId ? replaced : moveCard(replaced, next.id, next.columnId, null);
    });
    setEditing(null);
  };
  const deleteCard = (cardId) => {
    commit((current) => ({ ...current, cards: current.cards.filter((c) => c.id !== cardId) }));
    setEditing(null);
  };
  const saveColumns = (columns, moveCardsFrom) => {
    commit((current) => {
      const ids = new Set(columns.map((c) => c.id));
      const fallback = columns[0].id;
      const cards = current.cards.map((card) => {
        if (ids.has(card.columnId)) return card;
        const target = moveCardsFrom[card.columnId] && ids.has(moveCardsFrom[card.columnId]) ? moveCardsFrom[card.columnId] : fallback;
        return { ...card, columnId: target };
      });
      return { ...current, columns, cards };
    });
    setColumnsOpen(false);
  };
  if (!companyId) return /* @__PURE__ */ jsx2("div", { className: "kp-root kp-muted", children: "Selecione uma empresa para ver o quadro." });
  if (remote.error) {
    return /* @__PURE__ */ jsx2("div", { className: "kp-root", children: /* @__PURE__ */ jsxs2("span", { className: "kp-error", children: [
      "N\xE3o foi poss\xEDvel carregar o quadro: ",
      remote.error.message
    ] }) });
  }
  if (!board) return /* @__PURE__ */ jsx2("div", { className: "kp-root kp-muted", children: "Carregando quadro\u2026" });
  const totalCards = board.cards.length;
  const openCards = board.cards.filter((c) => !board.columns.find((col) => col.id === c.columnId)?.isDone).length;
  return /* @__PURE__ */ jsxs2("div", { className: "kp-root", children: [
    /* @__PURE__ */ jsxs2("div", { className: "kp-header", children: [
      /* @__PURE__ */ jsx2("h1", { className: "kp-title", children: "Minhas tarefas" }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn primary", onClick: () => openNew(), children: "+ Nova tarefa" }),
      /* @__PURE__ */ jsx2("div", { className: "kp-grow", children: /* @__PURE__ */ jsx2(
        "input",
        {
          className: "kp-input",
          placeholder: "Filtrar por t\xEDtulo, nota, etiqueta ou task (ex.: SIM-404)",
          value: query,
          onChange: (e) => setQuery(e.target.value)
        }
      ) }),
      /* @__PURE__ */ jsxs2("select", { className: "kp-select", value: projectFilter, onChange: (e) => setProjectFilter(e.target.value), title: "Filtrar por projeto", children: [
        /* @__PURE__ */ jsx2("option", { value: "", children: "Todos os projetos" }),
        /* @__PURE__ */ jsx2("option", { value: "none", children: "Sem projeto" }),
        (projectsData.data ?? []).map((p) => /* @__PURE__ */ jsx2("option", { value: p.id, children: p.name }, p.id))
      ] }),
      /* @__PURE__ */ jsxs2("label", { className: "kp-check", children: [
        /* @__PURE__ */ jsx2("input", { type: "checkbox", checked: hideDone, onChange: (e) => setHideDone(e.target.checked) }),
        " ocultar conclu\xEDdas"
      ] }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn", onClick: () => setColumnsOpen(true), children: "Colunas" }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn ghost", title: "Baixar uma c\xF3pia do quadro em JSON", onClick: () => downloadJson(`minhas-tarefas-${todayIso()}.json`, board), children: "Exportar" })
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "kp-status", children: [
      /* @__PURE__ */ jsxs2("span", { children: [
        openCards,
        " em aberto \xB7 ",
        totalCards,
        " no total \xB7 quadro ",
        mode === "shared" ? "compartilhado da empresa" : "pessoal"
      ] }),
      /* @__PURE__ */ jsx2(SaveIndicator, { state: saveState, onRetry: () => void flush() }),
      issuesData.error ? /* @__PURE__ */ jsxs2("span", { className: "kp-error", children: [
        "Tasks do Paperclip indispon\xEDveis: ",
        issuesData.error.message
      ] }) : null,
      issuesData.data?.truncated ? /* @__PURE__ */ jsx2("span", { children: "Lista de tasks truncada; tasks antigas podem n\xE3o aparecer na busca." }) : null,
      projectsData.error ? /* @__PURE__ */ jsxs2("span", { className: "kp-error", children: [
        "Projetos indispon\xEDveis: ",
        projectsData.error.message
      ] }) : null
    ] }),
    /* @__PURE__ */ jsx2("div", { className: "kp-board", children: visibleColumns.map((column) => {
      const cards = cardsByColumn.get(column.id) ?? [];
      const isDropHere = dragging != null && dropTarget?.columnId === column.id;
      return /* @__PURE__ */ jsxs2(
        "section",
        {
          className: `kp-col${isDropHere ? " drop" : ""}`,
          onDragOver: onDragOverColumn(column.id),
          onDrop: onDrop(column.id),
          children: [
            /* @__PURE__ */ jsxs2("header", { className: "kp-col-head", children: [
              /* @__PURE__ */ jsx2("span", { children: column.title }),
              /* @__PURE__ */ jsx2("span", { className: "kp-col-count", children: cards.length }),
              /* @__PURE__ */ jsx2("span", { style: { flex: 1 } }),
              /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small ghost", title: "Nova tarefa nesta coluna", onClick: () => openNew(column.id), children: "+" })
            ] }),
            /* @__PURE__ */ jsxs2("div", { className: "kp-col-body", children: [
              cards.length === 0 && !isDropHere ? /* @__PURE__ */ jsx2("div", { className: "kp-empty", children: "Sem tarefas" }) : null,
              cards.map((card) => /* @__PURE__ */ jsx2(
                CardView,
                {
                  card,
                  isDone: column.isDone,
                  isDragging: dragging === card.id,
                  showPlaceholderBefore: isDropHere && dropTarget?.beforeCardId === card.id,
                  issuesById,
                  projectsById,
                  onOpen: () => setEditing({ card, isNew: false }),
                  onDragStart: onDragStart(card),
                  onDragEnd,
                  onDragOver: onDragOverCard(column.id, card)
                },
                card.id
              )),
              isDropHere && dropTarget?.beforeCardId === null ? /* @__PURE__ */ jsx2("div", { className: "kp-placeholder" }) : null
            ] })
          ]
        },
        column.id
      );
    }) }),
    editing ? /* @__PURE__ */ jsx2(
      CardEditor,
      {
        card: editing.card,
        isNew: editing.isNew,
        columns: board.columns,
        issues: issuesData.data?.issues ?? [],
        issuesById,
        projects: projectsData.data ?? [],
        projectsById,
        onCancel: () => setEditing(null),
        onSave: saveCard,
        onDelete: () => deleteCard(editing.card.id)
      },
      editing.card.id
    ) : null,
    columnsOpen ? /* @__PURE__ */ jsx2(
      ColumnsEditor,
      {
        columns: board.columns,
        cardCount: (id) => board.cards.filter((c) => c.columnId === id).length,
        onCancel: () => setColumnsOpen(false),
        onSave: saveColumns
      }
    ) : null
  ] });
}
function SaveIndicator({ state, onRetry }) {
  if (state.kind === "saving") return /* @__PURE__ */ jsx2("span", { children: "Salvando\u2026" });
  if (state.kind === "saved") return /* @__PURE__ */ jsxs2("span", { children: [
    "Salvo ",
    relativeTime(state.at)
  ] });
  if (state.kind === "error") {
    return /* @__PURE__ */ jsxs2("span", { className: "kp-error", children: [
      "Falha ao salvar: ",
      state.message,
      " ",
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small", onClick: onRetry, children: "tentar de novo" })
    ] });
  }
  return null;
}
function IssueChip({ issueId, issue, full }) {
  const nav = useHostNavigation2();
  if (!issue) {
    return /* @__PURE__ */ jsxs2("span", { className: "kp-issue", title: `Task ${issueId} n\xE3o encontrada nesta empresa`, children: [
      /* @__PURE__ */ jsx2("span", { className: "kp-dot st-missing" }),
      /* @__PURE__ */ jsx2("span", { className: "kp-id", children: "?" })
    ] });
  }
  const label = issue.identifier ?? issue.id.slice(0, 8);
  const tip = `${label} \xB7 ${statusLabel(issue.status)}${issue.assigneeName ? ` \xB7 ${issue.assigneeName}` : ""}
${issue.title}`;
  return /* @__PURE__ */ jsxs2(
    "a",
    {
      ...nav.linkProps(`/issues/${encodeURIComponent(issue.identifier ?? issue.id)}`),
      className: "kp-issue",
      title: tip,
      onClickCapture: (e) => e.stopPropagation(),
      draggable: false,
      children: [
        /* @__PURE__ */ jsx2("span", { className: `kp-dot st-${issue.status}` }),
        /* @__PURE__ */ jsx2("span", { className: "kp-id", children: label }),
        issue.assigneeName ? /* @__PURE__ */ jsx2("span", { className: "kp-who", children: issue.assigneeName }) : null,
        full ? /* @__PURE__ */ jsx2("span", { className: "kp-ititle", children: issue.title }) : null
      ]
    }
  );
}
function ProjectBadge({ projectId, project }) {
  const nav = useHostNavigation2();
  if (!project) {
    return /* @__PURE__ */ jsxs2("span", { className: "kp-badge project missing", title: `Projeto ${projectId} n\xE3o encontrado nesta empresa`, children: [
      /* @__PURE__ */ jsx2("span", { className: "kp-swatch" }),
      "projeto?"
    ] });
  }
  return /* @__PURE__ */ jsxs2(
    "a",
    {
      ...nav.linkProps(`/projects/${encodeURIComponent(project.id)}`),
      className: "kp-badge project",
      title: `Projeto: ${project.name}`,
      onClickCapture: (e) => e.stopPropagation(),
      draggable: false,
      children: [
        /* @__PURE__ */ jsx2("span", { className: "kp-swatch", style: project.color ? { background: project.color } : void 0 }),
        project.name
      ]
    }
  );
}
function CardView(props) {
  const { card, isDone, issuesById, projectsById } = props;
  const due = dueClass(card.dueDate, isDone);
  return /* @__PURE__ */ jsxs2(Fragment, { children: [
    props.showPlaceholderBefore ? /* @__PURE__ */ jsx2("div", { className: "kp-placeholder" }) : null,
    /* @__PURE__ */ jsxs2(
      "article",
      {
        className: `kp-card${props.isDragging ? " dragging" : ""}${isDone ? " done" : ""}`,
        draggable: true,
        onDragStart: props.onDragStart,
        onDragEnd: props.onDragEnd,
        onDragOver: props.onDragOver,
        onClick: props.onOpen,
        title: "Clique para editar; arraste para mover",
        children: [
          /* @__PURE__ */ jsx2("div", { className: "kp-card-title", children: card.title }),
          card.notes ? /* @__PURE__ */ jsx2("div", { className: "kp-notes", children: card.notes }) : null,
          card.issueIds.length > 0 ? /* @__PURE__ */ jsx2("div", { className: "kp-issues", children: card.issueIds.map((id) => /* @__PURE__ */ jsx2(IssueChip, { issueId: id, issue: issuesById.get(id) }, id)) }) : null,
          card.projectId || card.priority !== "normal" || card.dueDate || card.tags.length > 0 ? /* @__PURE__ */ jsxs2("div", { className: "kp-card-meta", children: [
            card.projectId ? /* @__PURE__ */ jsx2(ProjectBadge, { projectId: card.projectId, project: projectsById.get(card.projectId) }) : null,
            card.priority !== "normal" ? /* @__PURE__ */ jsx2("span", { className: `kp-badge prio-${card.priority}`, children: PRIORITY_LABEL[card.priority] }) : null,
            card.dueDate ? /* @__PURE__ */ jsxs2("span", { className: `kp-badge due ${due}`, title: due === "late" ? "Atrasada" : "Data limite", children: [
              due === "late" ? "Atrasou " : "",
              formatDue(card.dueDate)
            ] }) : null,
            card.tags.map((tag) => /* @__PURE__ */ jsx2("span", { className: "kp-badge tag", children: tag }, tag))
          ] }) : null
        ]
      }
    )
  ] });
}
function Modal({ title, children, onClose }) {
  useEffect2(() => {
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return /* @__PURE__ */ jsx2("div", { className: "kp-overlay", onMouseDown: (e) => e.target === e.currentTarget && onClose(), children: /* @__PURE__ */ jsxs2("div", { className: "kp-modal", role: "dialog", "aria-modal": "true", "aria-label": title, children: [
    /* @__PURE__ */ jsx2("h2", { children: title }),
    children
  ] }) });
}
function CardEditor(props) {
  const [title, setTitle] = useState(props.card.title);
  const [notes, setNotes] = useState(props.card.notes);
  const [priority, setPriority] = useState(props.card.priority);
  const [dueDate, setDueDate] = useState(props.card.dueDate ?? "");
  const [columnId, setColumnId] = useState(props.card.columnId);
  const [tagsText, setTagsText] = useState(props.card.tags.join(", "));
  const [issueIds, setIssueIds] = useState(props.card.issueIds);
  const [projectId, setProjectId] = useState(props.card.projectId ?? "");
  const [confirmDelete, setConfirmDelete] = useState(false);
  const unknownProject = projectId && !props.projectsById.has(projectId) ? projectId : null;
  const suggestedProject = useMemo(() => {
    if (projectId) return null;
    for (const id of issueIds) {
      const issue = props.issuesById.get(id);
      if (issue?.projectId && props.projectsById.has(issue.projectId)) return props.projectsById.get(issue.projectId);
    }
    return null;
  }, [projectId, issueIds, props.issuesById, props.projectsById]);
  const changeIssues = (ids) => {
    setIssueIds(ids);
    if (projectId) return;
    const added = ids.find((id) => !issueIds.includes(id));
    const issue = added ? props.issuesById.get(added) : void 0;
    if (issue?.projectId && props.projectsById.has(issue.projectId)) setProjectId(issue.projectId);
  };
  const titleRef = useRef(null);
  useEffect2(() => {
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
      projectId: projectId || null
    });
  };
  return /* @__PURE__ */ jsxs2(Modal, { title: props.isNew ? "Nova tarefa" : "Editar tarefa", onClose: props.onCancel, children: [
    /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
      /* @__PURE__ */ jsx2("label", { children: "T\xEDtulo" }),
      /* @__PURE__ */ jsx2(
        "input",
        {
          ref: titleRef,
          className: "kp-input",
          value: title,
          onChange: (e) => setTitle(e.target.value),
          onKeyDown: (e) => {
            if (e.key === "Enter") submit();
          },
          placeholder: "O que precisa ser feito"
        }
      )
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "kp-row", children: [
      /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
        /* @__PURE__ */ jsx2("label", { children: "Coluna" }),
        /* @__PURE__ */ jsx2("select", { className: "kp-select", value: columnId, onChange: (e) => setColumnId(e.target.value), children: props.columns.map((c) => /* @__PURE__ */ jsx2("option", { value: c.id, children: c.title }, c.id)) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
        /* @__PURE__ */ jsx2("label", { children: "Prioridade" }),
        /* @__PURE__ */ jsx2("select", { className: "kp-select", value: priority, onChange: (e) => setPriority(e.target.value), children: PRIORITIES.map((p) => /* @__PURE__ */ jsx2("option", { value: p, children: PRIORITY_LABEL[p] }, p)) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
        /* @__PURE__ */ jsx2("label", { children: "Data limite" }),
        /* @__PURE__ */ jsx2("input", { className: "kp-input", type: "date", value: dueDate, onChange: (e) => setDueDate(e.target.value) })
      ] }),
      /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
        /* @__PURE__ */ jsx2("label", { children: "Projeto" }),
        /* @__PURE__ */ jsxs2("select", { className: "kp-select", value: projectId, onChange: (e) => setProjectId(e.target.value), children: [
          /* @__PURE__ */ jsx2("option", { value: "", children: "Sem projeto" }),
          unknownProject ? /* @__PURE__ */ jsxs2("option", { value: unknownProject, children: [
            "(projeto n\xE3o encontrado: ",
            unknownProject.slice(0, 8),
            "\u2026)"
          ] }) : null,
          props.projects.map((p) => /* @__PURE__ */ jsxs2("option", { value: p.id, children: [
            p.name,
            p.status === "completed" ? " (conclu\xEDdo)" : p.status === "cancelled" ? " (cancelado)" : ""
          ] }, p.id))
        ] }),
        suggestedProject ? /* @__PURE__ */ jsxs2("button", { type: "button", className: "kp-btn small ghost", style: { alignSelf: "flex-start" }, onClick: () => setProjectId(suggestedProject.id), children: [
          "usar \u201C",
          suggestedProject.name,
          "\u201D (da task ligada)"
        ] }) : null
      ] }),
      /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
        /* @__PURE__ */ jsx2("label", { children: "Etiquetas (separe por v\xEDrgula)" }),
        /* @__PURE__ */ jsx2("input", { className: "kp-input", value: tagsText, onChange: (e) => setTagsText(e.target.value), placeholder: "cliente, urgente, banco" })
      ] })
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
      /* @__PURE__ */ jsx2("label", { children: "Notas" }),
      /* @__PURE__ */ jsx2("textarea", { className: "kp-textarea", value: notes, onChange: (e) => setNotes(e.target.value), placeholder: "Contexto, pr\xF3ximos passos, links\u2026" })
    ] }),
    /* @__PURE__ */ jsx2(IssueLinker, { issues: props.issues, issuesById: props.issuesById, selected: issueIds, onChange: changeIssues }),
    /* @__PURE__ */ jsxs2("div", { className: "kp-modal-actions", children: [
      !props.isNew ? confirmDelete ? /* @__PURE__ */ jsxs2("span", { className: "kp-left", style: { display: "inline-flex", gap: 6, alignItems: "center" }, children: [
        /* @__PURE__ */ jsx2("span", { className: "kp-muted", children: "Excluir esta tarefa?" }),
        /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small danger", onClick: props.onDelete, children: "Sim, excluir" }),
        /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small", onClick: () => setConfirmDelete(false), children: "N\xE3o" })
      ] }) : /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn ghost kp-left", onClick: () => setConfirmDelete(true), children: "Excluir" }) : null,
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn", onClick: props.onCancel, children: "Cancelar" }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn primary", disabled: !canSave, onClick: submit, children: props.isNew ? "Criar" : "Salvar" })
    ] })
  ] });
}
function IssueLinker(props) {
  const [search, setSearch] = useState("");
  const [includeDone, setIncludeDone] = useState(false);
  const q = search.trim().toLowerCase();
  const results = useMemo(() => {
    const out = [];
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
  const add = (id) => {
    if (props.selected.includes(id) || props.selected.length >= MAX_ISSUES_PER_CARD) return;
    props.onChange([...props.selected, id]);
  };
  const remove = (id) => props.onChange(props.selected.filter((x) => x !== id));
  return /* @__PURE__ */ jsxs2("div", { className: "kp-field", children: [
    /* @__PURE__ */ jsxs2("label", { children: [
      "Tasks do Paperclip ligadas (",
      props.selected.length,
      ")"
    ] }),
    props.selected.length > 0 ? /* @__PURE__ */ jsx2("div", { className: "kp-linked", children: props.selected.map((id) => /* @__PURE__ */ jsxs2("div", { className: "kp-linked-row", children: [
      /* @__PURE__ */ jsx2(IssueChip, { issueId: id, issue: props.issuesById.get(id), full: true }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small ghost", title: "Desligar", onClick: () => remove(id), children: "\u2715" })
    ] }, id)) }) : null,
    /* @__PURE__ */ jsxs2("div", { className: "kp-row", style: { alignItems: "center" }, children: [
      /* @__PURE__ */ jsx2("div", { className: "kp-field", style: { flex: "1 1 200px" }, children: /* @__PURE__ */ jsx2("input", { className: "kp-input", value: search, onChange: (e) => setSearch(e.target.value), placeholder: "Buscar task por c\xF3digo, t\xEDtulo, agente ou projeto" }) }),
      /* @__PURE__ */ jsxs2("label", { className: "kp-check", children: [
        /* @__PURE__ */ jsx2("input", { type: "checkbox", checked: includeDone, onChange: (e) => setIncludeDone(e.target.checked) }),
        " incluir conclu\xEDdas"
      ] })
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "kp-picker", children: [
      results.length === 0 ? /* @__PURE__ */ jsx2("div", { className: "kp-empty", children: "Nenhuma task encontrada" }) : null,
      results.map((issue) => {
        const selected = props.selected.includes(issue.id);
        return /* @__PURE__ */ jsxs2(
          "div",
          {
            className: `kp-pick${selected ? " selected" : ""}`,
            onClick: () => !selected && add(issue.id),
            title: issue.title,
            children: [
              /* @__PURE__ */ jsx2("span", { className: `kp-dot st-${issue.status}` }),
              /* @__PURE__ */ jsx2("span", { className: "kp-id", children: issue.identifier ?? issue.id.slice(0, 8) }),
              /* @__PURE__ */ jsx2("span", { className: "kp-t", children: issue.title }),
              /* @__PURE__ */ jsxs2("span", { className: "kp-who", children: [
                statusLabel(issue.status),
                issue.assigneeName ? ` \xB7 ${issue.assigneeName}` : ""
              ] })
            ]
          },
          issue.id
        );
      })
    ] })
  ] });
}
function ColumnsEditor(props) {
  const [columns, setColumns] = useState(props.columns.map((c) => ({ ...c })));
  const [removed, setRemoved] = useState({});
  const [newTitle, setNewTitle] = useState("");
  const update = (id, patch) => setColumns((cur) => cur.map((c) => c.id === id ? { ...c, ...patch } : c));
  const move = (id, delta) => setColumns((cur) => {
    const idx = cur.findIndex((c) => c.id === id);
    const next = idx + delta;
    if (idx < 0 || next < 0 || next >= cur.length) return cur;
    const copy = cur.slice();
    const [item] = copy.splice(idx, 1);
    copy.splice(next, 0, item);
    return copy;
  });
  const remove = (id) => {
    if (columns.length <= 1) return;
    const remaining = columns.filter((c) => c.id !== id);
    setColumns(remaining);
    if (props.cardCount(id) > 0) setRemoved((cur) => ({ ...cur, [id]: remaining[0].id }));
  };
  const add = () => {
    const title = newTitle.trim();
    if (!title) return;
    setColumns((cur) => [...cur, { id: newId("col"), title, isDone: false }]);
    setNewTitle("");
  };
  const valid = columns.length > 0 && columns.every((c) => c.title.trim().length > 0);
  return /* @__PURE__ */ jsxs2(Modal, { title: "Colunas do quadro", onClose: props.onCancel, children: [
    /* @__PURE__ */ jsx2("div", { className: "kp-cols-list", children: columns.map((c, i) => /* @__PURE__ */ jsxs2("div", { className: "kp-cols-row", children: [
      /* @__PURE__ */ jsx2("input", { className: "kp-input", value: c.title, onChange: (e) => update(c.id, { title: e.target.value }) }),
      /* @__PURE__ */ jsxs2("label", { className: "kp-check", title: "Cart\xF5es nesta coluna contam como conclu\xEDdos", children: [
        /* @__PURE__ */ jsx2("input", { type: "checkbox", checked: c.isDone, onChange: (e) => update(c.id, { isDone: e.target.checked }) }),
        " conclu\xEDda"
      ] }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small", disabled: i === 0, onClick: () => move(c.id, -1), title: "Mover para a esquerda", children: "\u2190" }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small", disabled: i === columns.length - 1, onClick: () => move(c.id, 1), title: "Mover para a direita", children: "\u2192" }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn small danger", disabled: columns.length <= 1, onClick: () => remove(c.id), title: "Remover coluna", children: "\u2715" })
    ] }, c.id)) }),
    Object.keys(removed).length > 0 ? /* @__PURE__ */ jsx2("div", { className: "kp-cols-list", children: Object.entries(removed).map(([fromId, toId]) => {
      const from = props.columns.find((c) => c.id === fromId);
      return /* @__PURE__ */ jsxs2("div", { className: "kp-cols-row", children: [
        /* @__PURE__ */ jsxs2("span", { className: "kp-muted", children: [
          "Os ",
          props.cardCount(fromId),
          " cart\xF5es de \u201C",
          from?.title,
          "\u201D v\xE3o para"
        ] }),
        /* @__PURE__ */ jsx2("select", { className: "kp-select", value: toId, onChange: (e) => setRemoved((cur) => ({ ...cur, [fromId]: e.target.value })), children: columns.map((c) => /* @__PURE__ */ jsx2("option", { value: c.id, children: c.title }, c.id)) })
      ] }, fromId);
    }) }) : null,
    /* @__PURE__ */ jsxs2("div", { className: "kp-cols-row", children: [
      /* @__PURE__ */ jsx2(
        "input",
        {
          className: "kp-input",
          value: newTitle,
          onChange: (e) => setNewTitle(e.target.value),
          placeholder: "Nova coluna",
          onKeyDown: (e) => {
            if (e.key === "Enter") add();
          }
        }
      ),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn", onClick: add, disabled: !newTitle.trim(), children: "Adicionar" })
    ] }),
    /* @__PURE__ */ jsxs2("div", { className: "kp-modal-actions", children: [
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn", onClick: props.onCancel, children: "Cancelar" }),
      /* @__PURE__ */ jsx2("button", { type: "button", className: "kp-btn primary", disabled: !valid, onClick: () => props.onSave(columns.map((c) => ({ ...c, title: c.title.trim() })), removed), children: "Salvar colunas" })
    ] })
  ] });
}
export {
  KanbanPage,
  SidebarLink
};
//# sourceMappingURL=index.js.map
