// src/manifest.ts
var PLUGIN_ID = "paperclip-kanban-pessoal";
var ROUTE_PATH = "minhas-tarefas";
var manifest = {
  id: PLUGIN_ID,
  apiVersion: 1,
  version: "0.1.0",
  displayName: "Minhas tarefas (kanban)",
  description: "Kanban pessoal dentro do Paperclip: cart\xF5es pr\xF3prios do usu\xE1rio, organizados em colunas, com liga\xE7\xE3o a tasks do Paperclip e status delas ao vivo.",
  author: "Yuri Gabriel",
  categories: ["ui"],
  capabilities: [
    "ui.sidebar.register",
    "ui.page.register",
    "plugin.state.read",
    "plugin.state.write",
    "issues.read",
    "agents.read",
    "projects.read"
  ],
  instanceConfigSchema: {
    type: "object",
    properties: {
      sharedBoard: {
        type: "boolean",
        title: "Quadro compartilhado",
        description: "Quando ligado, todos os usu\xE1rios da empresa veem e editam o mesmo quadro. Desligado, cada usu\xE1rio tem o seu pr\xF3prio quadro.",
        default: false
      }
    }
  },
  entrypoints: {
    worker: "./dist/worker.js",
    ui: "./dist/ui"
  },
  ui: {
    slots: [
      {
        type: "sidebar",
        id: "kanban-sidebar",
        displayName: "Minhas tarefas",
        exportName: "SidebarLink",
        order: 36
      },
      {
        type: "page",
        id: "kanban-page",
        displayName: "Minhas tarefas",
        exportName: "KanbanPage",
        routePath: ROUTE_PATH
      }
    ]
  }
};
var manifest_default = manifest;
export {
  PLUGIN_ID,
  ROUTE_PATH,
  manifest_default as default
};
//# sourceMappingURL=manifest.js.map
