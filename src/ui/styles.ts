// Cores vêm das variáveis CSS do host (o Paperclip troca os valores no modo escuro).
export const CSS = `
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
