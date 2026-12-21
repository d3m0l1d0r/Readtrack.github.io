# Manual do usuário

Abra o [ReadTrack](https://d3m0l1d0r.github.io/Readtrack.github.io/). A Visão geral acompanha metas e leituras. Você pode usar sem conta ou entrar para sincronizar os estudos entre dispositivos. Os arquivos PDF ficam em cada dispositivo.

## Biblioteca e pesquisa

Cadastre um livro ou artigo na Biblioteca. PDF, capa e dados bibliográficos são opcionais. Informe os autores separados por ponto e vírgula; nome e sobrenome, ou “Sobrenome, Nome”. Editora, ano, edição e ISBN ajudam nas referências. O total de páginas deve ser inteiro; zero/ausente significa desconhecido. Um PDF vinculado preenche seu total de páginas.

A busca de capas Open Library é opcional e consulta título e autor online. Ela não envia PDFs ou destaques. Para uso inteiramente offline, use uma capa local ou a capa simples.

## Leitor e citações

Escolha um PDF, selecione texto e destaque. O menu do destaque permite mudar a cor, excluir e comentar. O comentário completo aparece ao passar o mouse. Use sumário, busca e marcadores para navegar. O modo foco mantém uma barra compacta. Há quatro temas; o PDF tem zoom e navegação por página ou rolagem.

“Copiar citação” inclui o trecho, autor, ano e página física do PDF, seguido da referência ABNT. Confira os dados da edição e a correspondência com a página impressa antes de usar em uma publicação. Dados ausentes não são inventados.

## Exportações

Em Configurações → Exportações e backup, exporte notas Markdown e referências BibTeX. As notas têm frontmatter e links locais de página para Obsidian: coloque os PDFs junto das notas exportadas. Exportar a biblioteca gera uma nota por PDF; autorize downloads múltiplos se o navegador solicitar. A exportação BibTeX inclui livros sem destaques. É possível salvar um PDF com as marcações embutidas e realizar OCR de uma página sob demanda.

Compartilhe retrospectivas manualmente na Biblioteca ou Estatísticas. Não há convites automáticos ou marca nas imagens.

## Pomodoro e registros

O menu Pomodoro abre sessões de leitura e foco. Vincular um livro permite registrar tempo, páginas e ciclos. Também é possível registrar/editar leituras manualmente no livro quando o Pomodoro não foi utilizado. Metas e calendário ficam disponíveis na Visão geral.

## Conta e sincronização

Use Entrar no topo ou Conta e sincronização nas Configurações. Você pode criar uma conta com e-mail e senha, confirmar o e-mail e recuperar a senha. O envio de confirmação depende do serviço de e-mail configurado pelo responsável pelo site.

A conta tem uma biblioteca local separada. Para incluir seus dados anteriores, use “Trazer dados deste dispositivo”. PDFs são copiados apenas entre os bancos locais do aparelho; não são enviados ao Supabase. No outro aparelho, selecione o mesmo PDF para ver os destaques e continuar. Metadados, capas, comentários, notas, marcadores, metas, sessões concluídas e posições sincronizam automaticamente. Um Pomodoro em andamento e o cache OCR permanecem locais.

Alterações offline ficam na fila mesmo após recarregar a página. Ao reconectar, o app compara versões e mescla campos independentes. Se o mesmo campo mudar em dois aparelhos, a versão alternativa é preservada em “Revisar conflitos”. Também há “Sincronizar agora”.

Sair não apaga o banco local da conta nem alterações pendentes; elas continuam ao entrar novamente na mesma conta. Em aparelho compartilhado, limpe os dados do site. Apagar estudos de uma conta se propaga aos outros aparelhos quando houver conexão. Mantenha backups pessoais.

## Dados e offline

Dados ficam neste navegador e neste endereço. Mantenha o mesmo perfil e origem para acessar sua biblioteca. Limpar dados do navegador pode apagá-los. Exporte backups JSON regularmente; uma pasta de backup automático pode ser selecionada nos navegadores que permitem acesso a arquivos. Outros navegadores usam download manual.

O shell do aplicativo é preparado para offline após o primeiro carregamento. Fontes e mapas do PDF são carregados e guardados ao serem necessários. OCR baixa o mecanismo/modelo apenas no primeiro uso. Prepare esses recursos com conexão antes de ficar offline. Instalação PWA é opcional no menu do navegador ou nas Configurações.
