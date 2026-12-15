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

O botão **+** no canto de **Suas metas** abre uma criação rápida na própria Visão geral, com sugestões de 20 e 25 páginas. Metas diárias de páginas ou minutos selecionam a referência do calendário: barras, linha contínua de meta e linha pontilhada da média usam a mesma unidade. A média considera os sete dias completos anteriores a hoje, incluindo dias sem registros. As cores dos dias continuam representando tempo de leitura; a legenda distingue as duas informações. As referências usam a meta atual, inclusive ao consultar semanas anteriores. A criação rápida não altera metas anteriores; a nova meta aparece primeiro no resumo. Teste com `python tests/browser-quick-goal.py`.

As barras semanais usam preto ou branco opaco conforme o fundo de cada dia. As referências de meta e média têm traços de espessuras diferentes e contorno inverso para permanecer legíveis sobre o preenchimento. Na Visão geral, **Como ler o calendário** recolhe a legenda e a explicação; o controle funciona por teclado, clique e toque. O teste `python tests/browser-calendar-visibility.py` verifica os contrastes reais das barras e dos contornos nas 54 combinações de tema e cor, além do controle de explicação e da responsividade.
