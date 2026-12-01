// Instala este plugin (ou, se já instalado, recarrega o worker e a UI) no Paperclip por caminho local, usando o fluxo
// de aprovação de administrador do próprio Paperclip (cli-auth). Não guarda token.
//
// Uso: node scripts/instalar.mjs [URL do Paperclip] [caminho do plugin visto pelo servidor]
// Padrões: http://localhost:3100 e a pasta deste pacote.
import path from "node:path";
import { fileURLToPath } from "node:url";

const BASE = (process.argv[2] ?? "http://localhost:3100").replace(/\/$/, "") + "/api";
const PLUGIN_PATH = process.argv[3] ?? path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PLUGIN_KEY = "paperclip-kanban-pessoal";
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function json(res) {
  const text = await res.text();
  try { return JSON.parse(text); } catch { return { raw: text }; }
}

const challengeRes = await fetch(`${BASE}/cli-auth/challenges`, {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ command: `instalar plugin ${path.basename(PLUGIN_PATH)}`, clientName: "instalar.mjs", requestedAccess: "instance_admin_required" }),
});
const ch = await json(challengeRes);
if (!challengeRes.ok || !ch.approvalUrl) { console.error("Falha ao criar desafio:", challengeRes.status, ch); process.exit(1); }
console.log(`Aprove no navegador (expira em alguns minutos):\n  ${ch.approvalUrl}\n`);

for (;;) {
  const r = await fetch(`${BASE}${ch.pollPath}?token=${encodeURIComponent(ch.token)}`);
  const j = await json(r);
  if (j.status === "approved") break;
  if (j.status && j.status !== "pending") { console.error(`Desafio ${j.status}. Rode de novo.`); process.exit(1); }
  await sleep(2500);
}

const H = { authorization: `Bearer ${ch.boardApiToken}`, "content-type": "application/json" };
let ok = false;
try {
  // Já instalado? Então só recarrega: desativar + ativar reinicia o worker com o dist/ atual.
  const listRes = await fetch(`${BASE}/plugins`, { headers: H });
  const list = await json(listRes);
  const plugins = Array.isArray(list) ? list : Array.isArray(list?.plugins) ? list.plugins : [];
  const existing = plugins.find((p) => p.pluginKey === PLUGIN_KEY || p.plugin_key === PLUGIN_KEY);

  if (existing) {
    console.log(`Plugin já instalado (${existing.id}, status ${existing.status}); recarregando worker e UI…`);
    if (existing.status === "ready") {
      const off = await fetch(`${BASE}/plugins/${existing.id}/disable`, { method: "POST", headers: H, body: JSON.stringify({ reason: "reload" }) });
      if (!off.ok) throw new Error(`disable falhou (${off.status}): ${JSON.stringify(await json(off))}`);
    }
    const on = await fetch(`${BASE}/plugins/${existing.id}/enable`, { method: "POST", headers: H, body: "{}" });
    const body = await json(on);
    if (!on.ok) throw new Error(`enable falhou (${on.status}): ${JSON.stringify(body)}`);
    console.log("Recarregado:", JSON.stringify({ id: body.id, status: body.status, version: body.version }));
    ok = true;
  } else {
    const inst = await fetch(`${BASE}/plugins/install`, { method: "POST", headers: H, body: JSON.stringify({ packageName: PLUGIN_PATH, isLocalPath: true }) });
    const body = await json(inst);
    console.log(inst.ok ? "Instalado:" : `Erro ${inst.status}:`, JSON.stringify(body, null, 2).slice(0, 1500));
    ok = inst.ok;
  }
} catch (err) {
  console.error("Erro:", err instanceof Error ? err.message : String(err));
} finally {
  await fetch(`${BASE}/cli-auth/revoke-current`, { method: "POST", headers: H }).catch(() => {});
}
process.exit(ok ? 0 : 1);
