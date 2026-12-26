# Hábitos, backup e desempenho

Base de comparação: commit `63d64b1`. A publicação mantém o leitor PDF, os cinco estados da biblioteca, os artigos, o Pomodoro com timestamps, os temas e o uso offline sem conta. O navegador e o plano de hospedagem têm cotas próprias. O ReadTrack não impõe limites comerciais de livros ou sessões.

| Etapa | Entrega e evidência |
|---|---|
| Diagnóstico | Medição local com Chromium e Lighthouse 12, cache frio. O painel já usava esbuild e JavaScript/TypeScript. React Profiler e rollup-plugin-visualizer não descrevem esse build. O esbuild fornece um metafile reproduzível com READTRACK_BUILD_REPORT. |
| Design | Ajustes nos campos de configuração, botões de 40 px, alvos de 44 px em telas pequenas, foco visível e ocultação do leitor durante a entrada. Seis telas verificadas nas três larguras abaixo. |
| APIs locais | Serviços para livros, sessões, metas, notas, configuração, estatísticas e backup. Gravação de sessão e avanço do livro compartilham uma transação. Teste de Dexie com fake-indexeddb e 1.001 itens atravessa três lotes. A migração das demais telas para contratos tipados é parcial. |
| Front-end | Biblioteca e histórico paginados em grupos de 48. Cálculo do calendário anual em worker com memoização por período. Capas novas em WebP nos navegadores compatíveis. PDF.js, OCR e Supabase usam carregamento sob demanda. |
| Banco | EXPLAIN ANALYZE para um proprietário sem registros usou o índice primário (user_id,key), 0,062 ms de execução. Novo índice (user_id,updated_at,key) para o pull. RPC de resumo de período, dias ativos e sequência. |
| Sincronização | Janela de 2,5 s e até 100 registros por RPC. Para 20 registros, 20 chamadas de gravação passam a uma chamada (95% nesse caso específico). Checados no banco real, em transação revertida. Reconciliação por versão, fila persistente, notificações filtradas por conta, pull incremental durante a execução e varredura periódica de segurança. |
| Backup | Worker, leitura paginada em lotes de 500, gzip nativo, cópia local offline, visualização antes de restaurar e mesclagem ou substituição. Banco central agenda às 03:17 UTC a cópia de versões alteradas. Retém sete datas diárias e quatro semanais. A política de privacidade explica essa retenção. |
| Hábitos | Força ponderada de quatro semanas, meta diária/alternada/por frequência semanal, páginas e minutos equivalentes pelo ritmo observado, capítulos estimados, livro concluído, retorno após pausa, proteção semanal opcional, previsão de término, grade anual com sessões por dia, CSV e nota Markdown. O mapa semanal compara com as quatro semanas anteriores. |

## Como usar e interpretar

As configurações de rotina ficam em **Configurações → Hábitos**. A sequência conta dias, enquanto a força mede o cumprimento da frequência escolhida. A equivalência entre páginas e tempo usa sessões dos últimos 28 dias com as duas medidas. O número de páginas por capítulo é ajustável. Alterar a rotina recalcula a força com os novos parâmetros.

O lembrete via navegador pede permissão e funciona enquanto o app está aberto. Para receber com ele fechado, importe o arquivo de calendário e habilite os alertas no aplicativo de calendário do aparelho. A entrega de alertas pelo sistema operacional depende de suas permissões.

Em **Configurações → Seus dados**, é possível baixar a cópia local recente ou criar uma nova. A cópia leve inclui os estudos e as configurações. PDFs e capas ficam locais. A restauração conserva anexos correspondentes dos livros presentes. Mesclar prioriza o registro com data de atualização conhecida mais recente; em empate ou sem data, preserva o registro existente. A configuração automática local oferece frequência diária, semanal ou manual. As cópias na nuvem ficam acessíveis após a primeira captura agendada.

## Testes e limites da medição

- 61 testes Node e um teste Vitest. Testes de navegador para duas contas isoladas, edição offline, conflitos, PDF local, reabertura, exportação e importação. O teste do frontend usa um serviço simulado e o teste SQL usa o projeto real com rollback.
- Fixture de 365 sessões, um livro, sem imagens: 3.375 bytes gzip, 141 ms para preparar e comprimir, 28 ms para validar e restaurar. Uma amostra em Chromium local.
- Maior duração de interação observada em 12 navegações de laboratório: 96 ms antes e 184 ms depois (39 entradas Event Timing em cada execução). São amostras sintéticas; não há INP de campo nem coleta de analytics.
- Heap JS após coleta de lixo, antes/depois de avançar um Pomodoro de 60 minutos em relógio simulado: base 4.795.224 → 4.849.000 bytes; versão de teste 4.804.192 → 4.877.876 bytes. Isso não substitui uma hora de uso contínuo em dispositivo físico.
- Cobertura de layout: **Visão geral, Biblioteca, Pomodoro, Estatísticas, Histórico e Configurações** passaram na verificação de largura em 360, 768 e 1280 px. O teste das referências do calendário verificou contraste de 4,5:1 nos quatro temas. O contraste de todos os textos, a hierarquia visual de todas as telas e todos os caminhos por teclado ainda carecem de auditoria individual.

## Critérios ainda parciais

O armazenamento de produção preserva o esquema IndexedDB existente. Dexie atende a leitura paginada de backup. A migração integral de telas, o segundo conjunto de índices locais e a regra ESLint de fronteiras de importação ficam pendentes. O service worker existente atende a operação offline. Não foi feita uma reescrita em React/Tailwind/Recharts/Workbox, nem implantado cache separado de 200 thumbnails. O histórico de cópias local guarda a última cópia; o histórico de datas anterior é da conta na nuvem. O merge de registros legados sem timestamps usa o desempate descrito acima. O tempo máximo de propagação entre abas e o carregamento inferior a um segundo em Android físico não foram certificados. O primeiro ciclo real de rotação semanal deve ser observado após a publicação.

## Lighthouse e JavaScript carregado

| Build | LCP | TBT | CLS | Scripts requisitados, gzip local |
|---|---:|---:|---:|---:|
| Antes | 1.81 s | 423 ms | 0.166 | 120,019 bytes |
| Depois | 2.10 s | 199 ms | 0.000 | 128,430 bytes |

Uma navegação móvel simulada por versão. A soma inclui os scripts solicitados durante a medição. O cache offline instala recursos adicionais.

### Dez maiores contribuições medidas pelo esbuild

| Módulo | Bytes no JavaScript emitido, sem gzip |
|---|---:|
| node_modules/pdfjs-dist/build/pdf.worker.min.mjs | 1376515 |
| node_modules/pdfjs-dist/build/pdf.mjs | 330282 |
| dashboard:runtime | 126093 |
| src/style.css | 97224 |
| node_modules/@supabase/auth-js/dist/module/GoTrueClient.js | 65757 |
| <define:APP_ICONS> | 29394 |
| node_modules/@supabase/phoenix/priv/static/phoenix.mjs | 25808 |
| node_modules/@pdf-lib/upng/UPNG.js | 24985 |
| node_modules/@supabase/storage-js/dist/index.mjs | 23411 |
| assets/workspace.css | 19350 |
