# ReadTrack — relatório da revisão

A evolução foi aplicada ao aplicativo existente. Não foram adicionados backend,
login, analytics, serviços de armazenamento ou dependências de produção.
A publicação configurada no GitHub Pages é
<https://d3m0l1d0r.github.io/Readtrack.github.io/>.

## Entregas e commits

Cada um dos 13 itens recebeu seu próprio commit. Uma revisão adicional reuniu as
correções encontradas na integração e os testes de regressão.

| Item | Commit | Resultado |
|---|---|---|
| 1 | `554c85d` | Identidade ReadTrack, pacote e nomes de backup; chaves internas preservadas. |
| 2 | `8f2a9ce` | IndexedDB por entidade e migração transacional com releitura e verificação. |
| 3 | `fa5d344` | Backup em pasta com arquivos datados, validação e retenção configurável. |
| 4 | `e95ec5c` | Manifest, ícones PNG, service worker, instalação opcional e atualização explícita. |
| 5 | `9221172` | Estado real de persistência e botão para consultar/solicitar novamente. |
| 6 | `b7a0d56` | Ajuda por toque prolongado, mantendo mouse e teclado. |
| 7 | `1524786` | Seleção por toque sem marcação automática ao soltar; ação explícita para destacar. |
| 8 | `ec08167` | Personalização avançada recolhida nas Configurações. |
| 9 | `408fd0b` | Marca opcional nas retrospectivas, desligada por padrão. |
| 10 | `40c0c5a` | Demonstração com banco isolado, três livros e histórico fictício. |
| 11 | `f0f4215` | Título, descrição e fallback coerentes com leitura e estudo local. |
| 12 | `972277d` | Decisão documentada de não implementar medição de ativação. |
| 13 | `9a3b191` | Leitor carregado sob demanda e primeira comparação de desempenho. |
| QA | `0d660a4` | Recuperação, backup de aparência, temas no IndexedDB, demo com PNG gerado, OCR offline, testes móveis e caminhos atuais de produção. |

## Armazenamento e preservação dos dados

O banco mantém o nome interno `knowledge-os` e passa à versão 2. As tabelas são
`books`, `sessions`, `highlights`, `covers`, `documents` e `settings`; `records`
permanece para compatibilidade da migração. PDFs ficam em uma tabela própria para
que atualizar título ou página não regrave os arquivos grandes.

A migração lê o JSON anterior, valida seu conteúdo, grava as entidades, relê os
destinos e compara os dados semanticamente. Só então remove a origem, **dentro da
mesma transação**. Abortá-la preserva o JSON original e permite tentar novamente.
Foram preservados IDs, referências, ordem dos destaques, comentários, dados dos
PDFs, capas e sessões antigas com IDs repetidos. O teste de edição confirma que
capas, documentos e sessões não recebem gravações ao alterar metadados do livro.

A camada de compatibilidade ainda usa o JSON completo **em memória**. Esta versão
separa as gravações persistentes; não reescreve toda a aplicação de uma vez.
Transações são serializadas, e falhas restauram o cache confirmado. A restauração
de backup passa pela mesma camada, incluindo aparência válida.

Riscos e limites:

- A migração exige espaço temporário. Falta de quota ou interrupção aborta a
  transação; não se deve limpar os dados do navegador para tentar recuperá-los.
- Outra aba antiga pode bloquear a atualização do banco. A interface orienta
  fechar as demais abas e reabrir.
- A proteção `persist()` depende da decisão do navegador e não substitui backup.
- Não foi introduzida coordenação de edições simultâneas entre abas. Evite editar
  o mesmo documento em várias abas antes de recarregá-las.

## Backups

O usuário escolhe uma pasta pela File System Access API. Cada gravação válida
recebe data no nome; o arquivo é relido e validado antes de excluir versões
anteriores. O padrão é cinco cópias, com opções de 3 a 30. Um estado inválido não
trunca nem substitui a última versão válida.

Um handle antigo para arquivo único não pode criar arquivos vizinhos: sua cópia
é preservada e o aplicativo orienta selecionar uma pasta. Onde a API não existe,
o usuário baixa o JSON manualmente. Há lembrete discreto após sete dias sem
backup recente. O app precisa estar aberto para realizar backups automáticos.

O formato lógico continua `schema: "1"`; um marcador adicional identifica a
exportação nova. A importação não depende do nome: `knowledge-os.json` e
`readtrack-backup.json` foram restaurados pela interface. Aparência, imagem de
fundo, preferências e temas entram no backup. Permissões/handles de arquivos não
são portáveis: devem ser conectados novamente no dispositivo de destino.

## Instalação, offline e atualização

O manifest declara modo standalone e ícones 192/512 derivados do SVG existente.
O service worker prepara o shell, módulos do leitor, PDF.js, fundos e páginas
públicas locais. OCR é excluído do pré-cache; worker, motor e modelo em português
são guardados quando solicitados pela primeira vez.

As Configurações mostram a preparação offline, disponibilidade de instalação e
nova versão pronta. Atualizações não forçam recarga enquanto há edições: o usuário
aplica a versão pelo botão, após aviso para salvar. O cache anterior é removido
na ativação da nova versão; o IndexedDB não é apagado.

É preciso aguardar a preparação da primeira visita antes de desconectar. OCR
precisa de uma primeira execução conectada. Não há sincronização entre aparelhos.

## Produto e privacidade

- Glass, fundo, opacidade e widgets estão em uma seção recolhida das Configurações.
  O atalho da Visão geral leva a esse local. As opções avançadas de PDF continuam
  recolhidas dentro da configuração do leitor.
- Toque prolongado abre as explicações e evita acionar o botão involuntariamente.
- No toque, selecionar texto não cria destaque antes de terminar o ajuste da
  seleção. O botão “Destacar seleção” confirma a ação; comentários continuam
  disponíveis pelos controles do destaque.
- O rodapé das imagens está **desligado por padrão**. Quando ativado, contém só
  ReadTrack e o endereço público. As dimensões continuam 1080×1920 e 1080×1350.
- `demo.html` usa `readtrack-demo`, sem ler a biblioteca real. A abertura mostra
  livros, calendário, metas e uma retrospectiva fictícia gerada.
- Analytics foi deliberadamente omitido. Não há eventos de ativação, cookies de
  rastreamento, SDK externo ou envio de documentos. A política local permanece
  válida. Não foi necessário introduzir uma configuração de telemetria.
- O endereço antigo na raiz do GitHub retornava 404. Metadados, sitemap e rodapé
  foram alinhados ao caminho atual informado pela API do GitHub Pages. Nenhum
  domínio novo foi configurado, porque seu endereço não foi informado.

## Testes executados

Antes das alterações: leitura de README, AGENTS e auditoria; `npm ci` aprovado e
**24 testes Node aprovados**. Ao final:

| Verificação | Resultado |
|---|---|
| `npm run build` | Aprovado |
| `npm test` | **30 aprovados**, zero falhas |
| `npx tsc --noEmit` | Aprovado |
| `node --check sw.js` | Aprovado |
| `git diff --check` | Aprovado |
| 14 scripts Playwright Python, servidor na porta 3000 | Aprovados |
| Chromium, Firefox e WebKit em 375 px | PDF, seleção DOM com ação de toque, destaque, comentário, foco e retorno à biblioteca aprovados |
| Migração interrompida e retomada | Origem preservada, repetição idempotente aprovada |
| Backup rotativo | Gravação/releitura, retenção, estado inválido, fallback e dois nomes antigos/novos aprovados |
| Uso offline | Reabertura do app e PDF real aprovadas no Chromium |
| OCR | Reconhecimento real em português conectado e sem conexão aprovados |
| Demo | Banco separado, três livros, PNG gerado e biblioteca real inalterada aprovados nos três motores |
| Responsividade e cores | 320–1440 px, menus, foco, contraste e combinações de temas aprovados |

Os scripts existentes também verificaram metas, calendário, sessões manuais,
falhas de gravação e tentativa posterior, prevenção de duplicatas, estatísticas,
retrospectivas mensais/anuais, exportação PNG, compartilhamento, onboarding,
acessibilidade por teclado e formulário de contato sem envio automático.

Os testes foram atualizados por dois motivos concretos: os controles avançados
mudaram de lugar, e a injeção de falhas deve atingir as novas transações por
entidade. A espera de animação passou a observar seu término, evitando depender
de um atraso fixo sob carga. A verificação de SEO também passou a exigir o caminho atual do GitHub Pages. Asserções de preservação e erro foram mantidas.

Evidências resumidas: [docs/qa-summary.txt](docs/qa-summary.txt).

### Limites da validação

Não há Android físico nem iPhone disponível neste ambiente. WebKit via Playwright
não comprova a instalação na tela inicial do Safari ou o comportamento de todos
os gestos nativos de seleção do sistema operacional. A seleção automatizada usa
DOM Range, seguida do fluxo de toque e comentário real do aplicativo.

A escrita em diretório foi exercitada com um handle real de OPFS no Chromium,
simulando a escolha de pasta. O diálogo nativo de permissão de uma pasta externa,
a instalação física na tela inicial e o ciclo completo de atualização de uma
PWA já instalada continuam como verificações manuais recomendadas. O mecanismo
local de cache e a reabertura offline foram efetivamente executados.

## Desempenho

Mesma máquina, Chromium, cinco contextos novos por versão, rede simulada de
**1,6 Mbit/s** e **40 ms** de latência. A medida termina quando a Visão geral já
está disponível, sem tempo artificial na animação de entrada.

| Medida | Antes | Versão final |
|---|---:|---:|
| Mediana até a Visão geral | 26.892 ms | **3.167 ms** |
| HTML inicial | 5.284.653 bytes | **134.237 bytes** |

A mediana caiu **88,2%**. PDF.js, pdf-lib e Tesseract não são executados para abrir
a Visão geral. Os módulos do leitor são pré-carregados em cache em segundo plano
para uso offline, portanto a separação reduz a espera inicial, não elimina o
volume total necessário ao leitor.

A primeira medição intermediária foi 3.094 ms; a tabela mostra a rodada final
após QA. Não é uma promessa de tempo em todos os aparelhos. As amostras e a rede
estão em [docs/qa-performance.json](docs/qa-performance.json); reproduza com
`python tests/measure-start.py` a partir da raiz, com o servidor na porta 3000.

## Decisões e pendências

Foram adotados cinco backups por padrão, rotação em pasta, rodapé opt-in,
demonstração isolada, carregamento do leitor sob demanda e ausência de analytics.
Nenhuma dependência de produção foi adicionada. Firefox/WebKit e suas bibliotecas
foram instalados apenas no ambiente de testes, fora do pacote do aplicativo.

Não há uma aprovação de produto bloqueando a entrega: o rodapé já está opcional e
a coleta foi omitida. Caso o endereço do domínio próprio seja informado depois,
será necessário ajustar os metadados, sitemap, publicação e rodapé para ele.
A validação física no Android permanece pendente, conforme descrito acima.
