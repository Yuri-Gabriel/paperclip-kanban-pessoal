import type { PaperclipPluginManifestV1 } from "@paperclipai/plugin-sdk";

export const PLUGIN_ID = "paperclip-kanban-pessoal";
export const ROUTE_PATH = "minhas-tarefas";

const manifest: PaperclipPluginManifestV1 = {
  id: PLUGIN_ID,
  apiVersion: 1,
  version: "0.1.0",
  displayName: "Minhas tarefas (kanban)",
  description:
    "Kanban pessoal dentro do Paperclip: cartões próprios do usuário, organizados em colunas, com ligação a tasks do Paperclip e status delas ao vivo.",
  author: "Yuri Gabriel",
  categories: ["ui"],
  capabilities: [
    "ui.sidebar.register",
    "ui.page.register",
    "plugin.state.read",
    "plugin.state.write",
    "issues.read",
    "agents.read",
    "projects.read",
  ],
  instanceConfigSchema: {
    type: "object",
    properties: {
      sharedBoard: {
        type: "boolean",
        title: "Quadro compartilhado",
        description:
          "Quando ligado, todos os usuários da empresa veem e editam o mesmo quadro. Desligado, cada usuário tem o seu próprio quadro.",
        default: false,
      },
    },
  },
  entrypoints: {
    worker: "./dist/worker.js",
    ui: "./dist/ui",
  },
  ui: {
    slots: [
      {
        type: "sidebar",
        id: "kanban-sidebar",
        displayName: "Minhas tarefas",
        exportName: "SidebarLink",
        order: 36,
      },
      {
        type: "page",
        id: "kanban-page",
        displayName: "Minhas tarefas",
        exportName: "KanbanPage",
        routePath: ROUTE_PATH,
      },
    ],
  },
};

export default manifest;
