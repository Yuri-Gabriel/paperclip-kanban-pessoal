import { definePlugin, runWorker } from "@paperclipai/plugin-sdk";
import {
  ISSUE_LIST_LIMIT,
  normalizeBoard,
  type Board,
  type BoardScopeInfo,
  type IssueLite,
  type IssuesResponse,
  type ProjectLite,
  type SaveBoardResult,
} from "./shared/types.js";

const PLUGIN_NAME = "kanban-pessoal";

type Params = Record<string, unknown>;

function str(params: Params, key: string): string {
  const value = params[key];
  return typeof value === "string" ? value.trim() : "";
}

function strList(params: Params, key: string, max: number): string[] {
  const value = params[key];
  if (!Array.isArray(value)) return [];
  return value.filter((v): v is string => typeof v === "string" && v.length > 0 && v.length <= 64).slice(0, max);
}

function requireCompany(params: Params): string {
  const companyId = str(params, "companyId");
  if (!companyId) throw new Error("companyId é obrigatório.");
  return companyId;
}

const plugin = definePlugin({
  async setup(ctx) {
    ctx.logger.info(`${PLUGIN_NAME}: setup`);

    async function boardMode(companyId: string): Promise<BoardScopeInfo["mode"]> {
      const config: Record<string, unknown> = await ctx.config.get(companyId).catch(() => ({}));
      return config.sharedBoard === true ? "shared" : "user";
    }

    /** Um quadro por usuário (padrão) ou um por empresa, conforme a configuração. */
    async function scopeKey(companyId: string, userId: string) {
      const mode = await boardMode(companyId);
      return {
        key: {
          scopeKind: "company" as const,
          scopeId: companyId,
          namespace: mode === "shared" ? "shared" : `user:${userId || "anon"}`,
          stateKey: "board",
        },
        mode,
      };
    }

    async function readBoard(companyId: string, userId: string): Promise<{ board: Board; mode: BoardScopeInfo["mode"] }> {
      const { key, mode } = await scopeKey(companyId, userId);
      const raw = await ctx.state.get(key);
      return { board: normalizeBoard(raw), mode };
    }

    async function nameMaps(companyId: string) {
      const [agents, projects] = await Promise.all([
        ctx.agents.list({ companyId, limit: 500 }).catch(() => []),
        ctx.projects.list({ companyId, limit: 500 }).catch(() => []),
      ]);
      return {
        agentName: new Map(agents.map((a) => [a.id, a.name])),
        projectName: new Map(projects.map((p) => [p.id, p.name])),
      };
    }

    function toLite(
      issue: {
        id: string;
        identifier: string | null;
        title: string;
        status: string;
        priority: string;
        assigneeAgentId: string | null;
        projectId: string | null;
        parentId: string | null;
        updatedAt: Date | string | null;
      },
      names: { agentName: Map<string, string>; projectName: Map<string, string> },
    ): IssueLite {
      const updatedAt =
        issue.updatedAt instanceof Date ? issue.updatedAt.toISOString() : typeof issue.updatedAt === "string" ? issue.updatedAt : null;
      return {
        id: issue.id,
        identifier: issue.identifier,
        title: issue.title,
        status: issue.status,
        priority: issue.priority,
        assigneeAgentId: issue.assigneeAgentId,
        assigneeName: issue.assigneeAgentId ? (names.agentName.get(issue.assigneeAgentId) ?? null) : null,
        projectId: issue.projectId,
        projectName: issue.projectId ? (names.projectName.get(issue.projectId) ?? null) : null,
        parentId: issue.parentId,
        updatedAt,
      };
    }

    ctx.data.register("board", async (params): Promise<Board & { mode: BoardScopeInfo["mode"] }> => {
      const companyId = requireCompany(params);
      const { board, mode } = await readBoard(companyId, str(params, "userId"));
      return { ...board, mode };
    });

    ctx.data.register("issues", async (params): Promise<IssuesResponse> => {
      const companyId = requireCompany(params);
      const [issues, names] = await Promise.all([
        ctx.issues.list({ companyId, limit: ISSUE_LIST_LIMIT }),
        nameMaps(companyId),
      ]);
      issues.sort((a, b) => {
        const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
        const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
        return tb - ta;
      });
      return {
        issues: issues.map((issue) => toLite(issue, names)),
        fetchedAt: new Date().toISOString(),
        truncated: issues.length >= ISSUE_LIST_LIMIT,
      };
    });

    ctx.data.register("projects", async (params): Promise<ProjectLite[]> => {
      const companyId = requireCompany(params);
      const projects = await ctx.projects.list({ companyId, limit: 500 });
      return projects
        .map((p) => ({ id: p.id, name: p.name, status: String(p.status ?? ""), color: p.color ?? null }))
        .sort((a, b) => a.name.localeCompare(b.name, "pt-BR"));
    });

    /** Resolve issues ligadas que não vieram na listagem (antigas ou além do teto). */
    ctx.data.register("linked-issues", async (params): Promise<IssueLite[]> => {
      const companyId = requireCompany(params);
      const ids = strList(params, "ids", 200);
      if (ids.length === 0) return [];
      const names = await nameMaps(companyId);
      const found = await Promise.all(ids.map((id) => ctx.issues.get(id, companyId).catch(() => null)));
      return found.filter((issue): issue is NonNullable<typeof issue> => issue != null).map((issue) => toLite(issue, names));
    });

    ctx.actions.register("save-board", async (params): Promise<SaveBoardResult> => {
      const companyId = requireCompany(params);
      const userId = str(params, "userId");
      const baseRevision = typeof params.baseRevision === "number" ? params.baseRevision : -1;
      const incoming = normalizeBoard(params.board);
      const { key } = await scopeKey(companyId, userId);
      const current = normalizeBoard(await ctx.state.get(key));
      // Alguém gravou depois da última leitura deste cliente: devolve o quadro atual sem sobrescrever.
      if (current.updatedAt !== null && current.revision !== baseRevision) {
        return { ok: false, conflict: true, board: current };
      }
      const next: Board = {
        ...incoming,
        revision: current.revision + 1,
        updatedAt: new Date().toISOString(),
      };
      await ctx.state.set(key, next);
      return { ok: true, board: next };
    });
  },
});

runWorker(plugin, import.meta.url);
export default plugin;
