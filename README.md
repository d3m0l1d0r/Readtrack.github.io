# Knowledge OS
O aplicativo abre no ReadTrack. Abra um livro com PDF vinculado ou use o atalho do leitor, quando ativado, e selecione um PDF e use o menu Destaques para acessar as marcações, o sumário e os marcadores. As opções de estudo e de exportação ficam nas Configurações do ReadTrack. O cadastro, os documentos e a leitura ficam no IndexedDB do navegador. A primeira execução importa registros reconhecidos do localStorage da versão anterior quando o endereço do aplicativo é o mesmo.

## Executar offline
Extraia todo o ZIP. Com Python 3, rode `python -m http.server 3000 --bind 127.0.0.1` na pasta extraída e abra http://localhost:3000. Mantenha o mesmo endereço e perfil de navegador para acessar a biblioteca. Os arquivos worker.min.js, tesseract-core-lstm.wasm.js e por.traineddata.gz na raiz contêm o mecanismo e o modelo em português; a leitura de imagens é feita por página. O modelo é carregado apenas ao solicitar OCR.

## Praticar e exportar
No Obsidian, coloque o Markdown e o PDF de mesmo nome no cofre para usar os links de página. Exportar PDF destacado gera uma nova cópia com os destaques gravados na página.

Backup automático requer um navegador compatível e uma escolha inicial do arquivo. O download e a restauração manual usam JSON. O navegador decide se concede armazenamento persistente.

## Reconstruir
Na pasta do projeto, execute npm ci e npm run build. O resultado principal é index.html, que abre diretamente a Visão geral. leitura.html é um endereço alternativo do mesmo aplicativo. Os arquivos de OCR também ficam na raiz. Execute npm test para verificar as validações de produção.


## Apresentação, movimento e contato

No primeiro acesso a uma biblioteca vazia, uma apresentação opcional mostra as seções do ReadTrack. Pular ou concluir grava a preferência no IndexedDB; é possível repetir o guia em Configurações. Bibliotecas existentes não são interrompidas. O guia não inicia cronômetros nem altera leituras.

As trocas de tela usam uma transição única, cancelada ao navegar novamente. Atualizações do cronômetro e do formulário não repetem a entrada da página. O aplicativo respeita a redução de movimento do sistema e o controle de animações das Configurações.

O formulário em contato.html prepara um e-mail para André Colombo. Não há backend de mensagens nem envio automático: o usuário revisa o texto e abre o próprio aplicativo de e-mail, ou copia a mensagem. Os campos não são persistidos pelo site.

Para verificar a experiência no navegador, instale o pacote Python `playwright` e seu Chromium (`python -m playwright install chromium`). Com o servidor local em execução na porta 3000, rode `python tests/browser-experience.py`. Para outro endereço, defina `READTRACK_TEST_URL`. O teste usa um contexto isolado, sem acessar a biblioteca real do usuário.

O bloco **Suas metas** na Visão geral resume até três metas, priorizando as que estão em andamento. **Ver todas** abre o gerenciamento no Histórico. Os calendários semanal e mensal e a Visão geral compartilham quatro níveis de atividade: sem leitura, menos de 15 minutos, 15–59 minutos e 60 minutos ou mais; dias com páginas registradas e sem duração entram no primeiro nível de leitura. A paleta acompanha a cor escolhida em cada tema, com contraste de texto calculado para cada nível. Para testar metas, persistência e todas as 54 combinações de tema e cor, execute `python tests/browser-goals-calendar.py` com o mesmo servidor e dependências descritos acima.

O resumo semanal mantém as barras em minutos e aparece primeiro, seguido pelas métricas. Abaixo fica **Suas metas**, com progresso, **Ver todas**, o botão **+** para criar uma meta e um botão de calendário ao lado. A criação rápida oferece sugestões de 20 e 25 páginas e preserva metas anteriores.

O calendário abre em uma janela compacta junto às metas. É possível trocar de mês e selecionar um dia sem navegar para outra tela. A consulta é somente leitura e usa a mesma paleta do Histórico. Ao selecionar uma data, mostra páginas, tempo e sessões, além da comparação com a meta diária atual, quando disponível. A média considera os sete dias completos anteriores à data selecionada, incluindo dias sem registros. Barras e referências da comparação usam a mesma unidade (páginas ou minutos).

As linhas são simples: contínua para a meta, pontilhada para a média. Apenas a cor se adapta à superfície real sob cada linha, escolhendo preto ou branco; não há contorno, sombra ou filtro. **Como ler o calendário** recolhe a explicação do resumo semanal. Os testes `python tests/browser-quick-goal.py` e `python tests/browser-calendar-visibility.py` verificam criação, persistência, consulta sem alterações, navegação do calendário, teclado, responsividade e contraste de cor em 54 combinações de tema e cor.

## Retrospectiva mensal para redes sociais
Na visão geral, use **Meu mês em leituras**. Em Estatísticas, use **Compartilhar meu mês**. Escolha o mês, o formato Stories (1080 × 1920) ou feed (1080 × 1350), o visual e a exibição da capa. O nome ou @ é opcional e não é salvo. A prévia usa os dados locais e pode ser baixada em PNG. Navegadores compatíveis oferecem o compartilhamento nativo de arquivos. A legenda pode ser copiada e editada antes de publicar. O aplicativo não publica automaticamente nem envia a biblioteca a serviços de geração de imagem.

Páginas e tempo vêm das sessões registradas naquele mês, pelo horário local. O ranking ordena páginas, tempo e leitura mais recente. As conclusões usam livros com status concluído e data de término no mês. Livros sem sessões podem aparecer se foram concluídos no período, sem inventar páginas ou tempo. Artigos são identificados separadamente nos totais. As médias usam os dias decorridos no mês atual ou todos os dias de um mês encerrado. Metas históricas, avaliações, curtidas e resenhas não são inferidas. Livros removidos mantêm suas páginas e tempo no total, mas não aparecem no ranking sem seus metadados.

As capas são imagens locais já cadastradas. Arquivos PDF, comentários, destaques e resumos privados não entram no retrato de compartilhamento. O resumo é uma leitura dos dados, sem modificar livros ou sessões. Formato, visual e preferência de capa ficam guardados no IndexedDB. As funções estão separadas em reading-recap-model.mjs (cálculos), reading-recap-canvas.js (imagem) e reading-recap.js (interface).
