# Revisão de produção

## Linha de base — aac6d8c

`npm ci`, `npm test` e `npm run build` executados antes das edições. 39 testes passaram. O SHA-256 de index.html permaneceu `6caf1274cb74f9542633c77539b34de785c3dcdee350d4b149dd3faf60280c65`.

Chunk compartilhado do PDF.js, worker e recursos: **4300334 bytes** (`chunk-PUWN2EYA.js`). Código da entrada do leitor: **487205 bytes**. assets.json: **2591166 bytes**.

Abertura da visão geral: mediana **3326 ms**, cinco contextos novos do Chromium, RTT 40 ms e download 1,6 Mbit/s, servidor HTTP local. Mede a interface utilizável, não download/OCR de um documento.

## Etapa 1 — Citação acadêmica

Campos opcionais editora, ano, edição e ISBN; total de páginas inteiro. ISBN-10/13 validado por dígito verificador. Registros legados recebem campos vazios na leitura, sem alterar identidade, documentos ou destaques. Cópia de citação inclui autor, ano, página do destaque e referência ABNT. Dados ausentes usam [S. l.], [s. n.] e [s. d.]; não são inventados. Autores múltiplos separados por ponto e vírgula. A página é a página física do PDF, podendo diferir da paginação impressa.

## Etapa 2 — Exportação

Notas Markdown individuais por PDF, com frontmatter YAML protegido (título, autor, ano, PDF e tags), citações e comentários organizados por página. Links Markdown locais com `#page=N`, compatíveis com Obsidian; copiar o PDF para o mesmo diretório das notas. BibTeX exporta os registros da biblioteca, inclusive livros sem PDF/destaques, com caracteres especiais escapados. Snapshots cobrem acentos, aspas, colchetes, múltiplos autores e metadados ausentes. Em exportação de vários Markdown, o navegador pode solicitar autorização para downloads múltiplos.

## Etapa 3 — Recursos do leitor

CMaps e fontes binários em `assets/pdfjs/`, solicitados pelo PDF.js sob demanda. O service worker armazena os recursos utilizados; recursos ainda não baixados precisam de conexão no primeiro uso. Não inclui PDFs do usuário no cache do servidor. assets.json foi retirado do build.

Chunk compartilhado após extração: **1709062 bytes**. PDF de teste Helvetica (3 páginas), da seleção do arquivo à primeira camada de texto: mediana antes **24629 ms**, depois **11533 ms**, 3 contextos novos em cada medição, SW bloqueado, RTT 40 ms, download 1,6 Mbit/s. Estes números descrevem o ambiente de teste, não uma promessa para qualquer PDF/dispositivo.

## Etapa 4 — Personalização

Remoções confirmadas pelo usuário: temas excedentes, fundos decorativos, controles de opacidade glass, cor dos botões e variantes de comentários. Quatro temas: Preto OLED, Ardósia, Sépia e Branco. Temas antigos têm equivalentes claros/escuros; preferências funcionais de widgets, calendário e biblioteca são preservadas. A leitura normaliza superfícies antigas para sólido sem apagar livros/documentos. Comentários usam um único tooltip completo com a cor do destaque. Cores de destaques e HEX permanecem disponíveis.

## Etapa 5 — Retrospectiva manual

Remoções confirmadas: convites automáticos de fim de mês/ano e opção de marca. A retrospectiva mensal/anual, PNG, legenda e compartilhamento continuam acessíveis manualmente na Biblioteca e Estatísticas. Preferências antigas de convite são normalizadas para desativadas e a antiga preferência de marca não altera novas imagens. Testes antigos de convites foram substituídos por testes da ausência dos convites e preservação da exportação manual.

## Etapa 6 — Manutenção

HTML do painel reduzido a estrutura. Código extraído para `dashboard.js` (estado, telas e eventos) e `tracker.js` (adaptador com estado vivo explícito), empacotados com esbuild como os demais módulos; sem eval ou carregamento externo. Diálogos do app para importar JSON, restaurar backup, aplicar atualização e avisar falha de gravação. Menu “Pomodoro” mantém a tela de sessões e leitura. Testes de navegador verificam cadastro/anexo, falha de ISBN, citação com página exata, downloads, recursos offline, cancelar/confirmar importação, migração de temas e ausência de requisições externas. Corrigida colisão de variável encontrada no teste do cadastro de PDF durante a extração.

## Etapa 7 — Repositório

Um shell completo (`index.html`), com rotas legadas preservadas por pequenos redirecionamentos. A demonstração passa a `?demo=1`, mantendo banco isolado e dados fictícios. Documentação auxiliar movida para docs/, licenças em docs/licenses/. README enxuto com manual do usuário e notas de desenvolvimento separados; README anterior preservado no histórico. Páginas legais e de contato continuam acessíveis.

## Etapa 8 — Acessibilidade e PWA

Ícone maskable 512×512 dedicado, com fundo opaco e símbolo dentro da área segura central. Manifest e cache offline atualizados. Seletores de destaque têm ação, nome da cor e HEX; grupo de cores identificado. Títulos de páginas dos destaques são subordinados ao painel; última leitura e continuar lendo são seções de nível 2. Foco do Pomodoro tem título principal acessível quando o cabeçalho visual é ocultado. iframe identificado por título. Validação física de instalação no Android e teste manual com leitor de tela permanecem recomendados.

## Etapa 9 — CI

Workflow `Verify committed build`: Node.js 22, npm ci, testes, TypeScript e build; falha se qualquer arquivo rastreado mudar ou se surgirem artefatos não commitados. Executa em push para main e pull requests, sem acesso de escrita, sem segredos ou analytics. O fluxo de publicação do GitHub Pages permanece independente.

## Fechamento e regressão

Os nove commits correspondem à ordem solicitada. Uma revisão final de QA atualizou integrações que ainda esperavam opções removidas e corrigiu dois casos encontrados no WebKit: a consulta de movimento reduzido usa o estado atual da preferência e a leitura de recursos acessa diretamente o cache binário versionado antes de recorrer à rede. O service worker também usa esse cache. Isso evita depender exclusivamente da interceptação de fetch para a leitura offline. A primeira leitura pode preparar o cache mesmo antes de o worker assumir o controle. Falta de espaço no cache não impede leitura online.

| Etapa | Commit | Testes unitários ao concluir |
| --- | --- | ---: |
| 1. Bibliografia e ABNT | 4620249 | 42 |
| 2. Markdown e BibTeX | 0c5cf44 | 44 |
| 3. Recursos PDF sob demanda | 1387b3d | 45 |
| 4. Personalização | 14d5b96 | 46 |
| 5. Retrospectiva manual | 506afce | 46 |
| 6. Módulos e diálogos | 5bf08ba | 46 |
| 7. Shell e documentação | 514769a | 47 |
| 8. Acessibilidade e PWA | a29474a | 48 |
| 9. CI | 6dacdc7 | 48 |
| QA final e cache entre navegadores | commit de fechamento | 50 |

### Antes e depois

| Medida | Antes | Depois |
| --- | ---: | ---: |
| Testes unitários passando | 39 | 50 |
| Chunk principal PDF.js + worker + recursos | 4.300.334 B | 1,709,719 B |
| Entrada app do leitor (sem dependências) | 487,205 B | 487,175 B |
| JS transitivamente referenciado pelo leitor, sem contar duplicatas | 5,167,921 B | 2,573,398 B |
| index.html | 134,496 B | 132,723 B |
| Visão geral utilizável, mediana de 5 aberturas | 3326 ms | 3286 ms |
| Escolher PDF → primeira camada de texto, mediana de 3 aberturas | 24629 ms | 11758 ms |

A redução do conjunto de JS é de **50.2%**. O conjunto inclui dependências compartilhadas e referências a módulos opcionais; não é uma medição de bytes de rede em toda sessão. CMaps e fontes não desapareceram: foram movidos para recursos binários sob demanda. A abertura da visão geral ficou essencialmente estável; a diferença pequena está dentro da variação do ambiente. A queda relevante foi na abertura do leitor sem cache.

Medições no mesmo Chromium, servidor HTTP local, RTT 40 ms, download 1,6 Mbit/s, upload 0,75 Mbit/s, contextos novos e sem outros testes concorrentes. O teste de PDF bloqueia o service worker, abre um PDF sintético Helvetica de três páginas e mede até a camada de texto da primeira página. Não mede o tempo de um PDF real de qualquer tamanho, nem OCR. Os números da etapa 3 são intermediários; a tabela acima representa a versão final. Amostras e grafo dos arquivos: [linha de base](benchmarks/baseline.json) e [resultado final](benchmarks/after.json). Para repetir: `python tests/measure-start.py` e `python tests/measure-reader.py`.

Validação final: `npm test` (50/50), TypeScript, build reproduzível, `git diff --check` e as **18 suítes** `tests/browser-*.py`. Cadastro/citação/exportação/cache, PDF real/demonstração isolada e números/animações passaram em Chromium, Firefox e WebKit. As demais suítes foram executadas em Chromium: backups, migração de entidades, experiência, quatro temas e contraste do calendário, registros manuais, OCR offline, widgets, retrospectivas, metas, leitor, recuperação de publicação antiga e busca de capas. Os testes de interface usam dados e PDFs fictícios.

### Funcionalidades preservadas e limites

Biblioteca de livros/artigos, PDF local, destaques e comentários, edição/exportação do PDF, OCR, zoom, busca, sumário, marcadores, foco, Pomodoro, registros manuais, estatísticas, metas, calendário, backups, PWA e retrospectiva manual continuam disponíveis. As únicas remoções de funcionalidade são as confirmadas nas etapas 4 e 5; os endereços antigos foram preservados. Sem backend, login, IA, analytics ou APIs pagas. A busca opcional de capas continua usando título/autor na Open Library, conforme informado na interface; nunca usa documentos ou destaques. O teste acadêmico desativa essa busca para verificar um fluxo totalmente local.

Pendências/limites:

- Validação física de instalação e ícone no Android e teste manual com leitores de tela. Automação em viewport móvel não substitui aparelho real.
- Referências acadêmicas dependem dos dados cadastrados. Autores institucionais/nomes compostos podem exigir revisão; use “Sobrenome, Nome” quando necessário. A página do destaque é a página física do PDF, que pode diferir da paginação impressa.
- Fontes, mapas e OCR ainda não preparados exigem conexão no primeiro uso; arquivos pessoais continuam no IndexedDB. Sem sincronização entre dispositivos.
- Exportação Markdown de vários livros pode exigir permissão de múltiplos downloads. Para links Obsidian, manter PDF e nota no mesmo diretório. O arquivo BibTeX não embute o PDF.
- Permissões nativas para pasta de backup e instalação PWA precisam ser validadas pelo usuário no seu navegador. O fallback manual permanece.
- O cache de recursos segue a versão do PDF.js (`PDF_RESOURCE_CACHE`); atualize a versão do cache ao trocar essa dependência.
