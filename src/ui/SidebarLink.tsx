import type { PluginSidebarProps } from "@paperclipai/plugin-sdk/ui";
import { useHostNavigation } from "@paperclipai/plugin-sdk/ui";
import { ROUTE_PATH } from "../manifest.js";
import { useInjectedStyles } from "./useInjectedStyles.js";

function KanbanIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="3" y="3" width="5" height="18" rx="1" />
      <rect x="10" y="3" width="5" height="12" rx="1" />
      <rect x="17" y="3" width="4" height="8" rx="1" />
    </svg>
  );
}

export function SidebarLink(_props: PluginSidebarProps) {
  useInjectedStyles();
  const nav = useHostNavigation();
  return (
    <a {...nav.linkProps(`/${ROUTE_PATH}`)} className="kp-sidebar-link">
      <KanbanIcon />
      <span>Minhas tarefas</span>
    </a>
  );
}
