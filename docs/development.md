# Desenvolvimento

## Ambiente e build

Node.js 22 e npm. Execute `npm ci`, `npm test`, `npm run build`. Sirva a raiz por HTTP. `npx tsc --noEmit` verifica o ponto de entrada TypeScript. O GitHub Pages publica arquivos estáticos; não requer servidor de aplicação próprio, IA, analytics ou APIs pagas. O login opcional usa Supabase Auth e a sincronização usa Postgres/RLS/Realtime no projeto configurado; consulte [supabase-sync.md](supabase-sync.md).

`build.mjs` gera `index.html`, redirecionamentos pequenos para `leitura.html` e `demo.html`, `atualizar.html`, chunks em `assets/app`, recursos binários em `assets/pdfjs`, OCR local e `sw.js`. A demonstração é `?demo=1`, isolada em `readtrack-demo`. O diretório assets/app é recriado de forma determinística. Não edite arquivos gerados; altere src/ e execute o build. Commite os resultados junto da fonte.

## Módulos

- `boot.ts`, `entity-storage.js`, `validation.js`: IndexedDB, migração, validação/restauração.
- `dashboard.js`, `tracker.js`: painel, estado e adaptador de leitura/Pomodoro; `readtrack.html` só contém a estrutura.
- `reader.js`, `app.js`, `page-cache.js`, `flow.js`: PDF.js e navegação.
- `academic.mjs`, `editor.js`, `export-model.mjs`, `markdown.js`: bibliografia, ABNT, Markdown e BibTeX.
- `dialogs.js`: confirmações e avisos do aplicativo.
- `workspace-model.mjs`, `theme.js`: preferências funcionais e migração visual.
- `reading-recap.js`: retrospectiva manual.

## Testes

`npm test` executa validação/modelos, snapshots e PWA com node:test. `tests/browser-academic.py` usa Playwright Python e Chromium; gera seu próprio PDF com pdf-lib. Verifica cadastro, citações, exportações, cache offline, diálogos e temas. Para três motores: configure `READTRACK_TEST_ENGINES=chromium,firefox,webkit` e instale os navegadores do Playwright. `READTRACK_TEST_URL` aceita outro endereço HTTP. As demais integrações estão em `tests/browser-*.py`.

Os testes de calendário agora percorrem os quatro temas suportados; testes de retrospectiva verificam exportações manuais. Para medir a abertura: `python tests/measure-start.py` e `python tests/measure-reader.py`, com o servidor local iniciado e sem outras tarefas concorrentes.

As medições e os limites do ambiente de teste estão em [production-review.md](production-review.md). Dados fictícios nos testes; nunca inclua a biblioteca de um usuário nos fixtures ou logs. Ajustes de preferência são normalizados na leitura, com identidade dos documentos preservada. Backups externos são validados antes de substituir dados.

## Privacidade e dependências

PDFs não são enviados a servidores. Ao entrar em uma conta, a sincronização opcional envia os dados de estudo autorizados ao Supabase. A única consulta online funcional opcional é a busca pública de capas por título/autor (Open Library); não envie texto do PDF. CMaps/fontes e OCR têm URLs locais. Recursos PDF usados são cacheados pelo service worker; os documentos pessoais continuam no IndexedDB. Testes de navegador monitoram requisições externas. Licenças em [licenses](licenses/).
