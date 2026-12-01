import type { Priority } from "../shared/types.js";

export const STATUS_LABEL: Record<string, string> = {
  backlog: "Backlog",
  todo: "A fazer",
  in_progress: "Em andamento",
  in_review: "Em revisão",
  blocked: "Bloqueada",
  done: "Concluída",
  cancelled: "Cancelada",
};

export const PRIORITY_LABEL: Record<Priority, string> = {
  baixa: "Baixa",
  normal: "Normal",
  alta: "Alta",
  urgente: "Urgente",
};

export function statusLabel(status: string): string {
  return STATUS_LABEL[status] ?? status;
}

export function todayIso(): string {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/** "2026-11-24" -> "24/11". Inclui o ano quando difere do atual. */
export function formatDue(iso: string): string {
  const [y, m, d] = iso.split("-");
  const year = new Date().getFullYear();
  return Number(y) === year ? `${d}/${m}` : `${d}/${m}/${y}`;
}

export function dueClass(iso: string | null, isDone: boolean): "late" | "soon" | "" {
  if (!iso || isDone) return "";
  const today = todayIso();
  if (iso < today) return "late";
  const diff = (Date.parse(iso) - Date.parse(today)) / 86_400_000;
  return diff <= 2 ? "soon" : "";
}

export function relativeTime(iso: string | null): string {
  if (!iso) return "";
  const diff = Date.now() - Date.parse(iso);
  const min = Math.round(diff / 60_000);
  if (min < 1) return "agora";
  if (min < 60) return `há ${min} min`;
  const h = Math.round(min / 60);
  if (h < 24) return `há ${h} h`;
  const d = Math.round(h / 24);
  return `há ${d} d`;
}

export function parseTags(text: string): string[] {
  return Array.from(new Set(text.split(/[,;]/).map((t) => t.trim()).filter(Boolean))).slice(0, 20);
}
