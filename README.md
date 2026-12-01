# Minhas tarefas (kanban pessoal) para o Paperclip

Plugin de UI para o Paperclip que adiciona a página **Minhas tarefas** (`/<empresa>/minhas-tarefas`)
com um kanban de cartões próprios do usuário, ligados a tasks do Paperclip.

- Cartões com título, notas, prioridade, data limite e etiquetas.
- Colunas configuráveis (padrão: A fazer, Em andamento, Aguardando, Concluído); colunas marcadas
  como "concluída" riscam o cartão e registram a data de conclusão.
- Cada cartão pode ligar várias tasks do Paperclip. O chip mostra código, status (bolinha colorida)
  e agente responsável, atualizados a cada minuto, e abre a task ao clicar.
- "+ Nova tarefa" também aceita começar por uma task (busca por código, título, agente ou projeto).
- Cada cartão pode ser associado a um **projeto** do Paperclip. A etiqueta do projeto aparece no
  cartão (com a cor do projeto) e abre a página do projeto ao clicar. Ao ligar uma task, o cartão
  herda o projeto dela se ainda não tiver um. Filtro por projeto no cabeçalho (inclui "Sem projeto").
- Arrastar e soltar entre colunas e para reordenar.
- Filtro por texto (inclui código da task, ex. `SIM-404`), ocultar concluídas, exportar JSON.
- Um quadro por usuário e por empresa. A configuração "Quadro compartilhado" troca para um único
  quadro por empresa.

Os dados ficam no estado de plugin do próprio Paperclip (`plugin_state`), sem serviço externo.

## Capacidades pedidas

`ui.sidebar.register`, `ui.page.register`, `plugin.state.read`, `plugin.state.write`,
`issues.read`, `agents.read`, `projects.read`.

## Build

```sh
npm install
npm run build      # gera dist/manifest.js, dist/worker.js e dist/ui/index.js
npm run typecheck
```

## Instalação por caminho local

A pasta precisa estar visível pelo servidor do Paperclip (neste host, dentro de
`/home/storage/var/www/html`, que é montado no container). Depois, com sessão de administrador:

```sh
curl -sS -X POST "$PAPERCLIP_URL/api/plugins/install" \
  -H "Authorization: Bearer $TOKEN" -H "content-type: application/json" \
  -d '{"packageName":"/home/storage/var/www/html/paperclip-kanban-pessoal","isLocalPath":true}'
```

Ou use `node scripts/instalar.mjs` (pede aprovação de administrador no navegador).

Para atualizar após mudar o código: `npm run build` e rode de novo `node scripts/instalar.mjs`.
Com o plugin já instalado, o script desativa e reativa o plugin (o Paperclip rejeita reinstalar pelo
mesmo caminho, e esta versão não tem botão de reload), o que reinicia o worker com o `dist/` novo.
O mesmo pode ser feito na tela de Plugins: **Disable** e depois **Enable**. Depois, atualize a página no navegador.

## Licença

Apache-2.0.
