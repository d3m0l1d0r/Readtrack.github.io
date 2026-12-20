# ReadTrack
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

O bloco **Suas metas** na Visão geral resume até três metas, priorizando as que estão em andamento. **Ver todas** abre o gerenciamento no Histórico. Os calendários semanal e mensal e a Visão geral compartilham seis níveis de atividade: sem leitura e cinco tons para menos de 15, 15–29, 30–59, 60–119 e 120 minutos ou mais; dias com páginas registradas e sem duração entram no primeiro nível de leitura. A paleta acompanha a cor escolhida em cada tema, com contraste de texto calculado para cada nível. Para testar metas, persistência e todas as 54 combinações de tema e cor, execute `python tests/browser-goals-calendar.py` com o mesmo servidor e dependências descritos acima.

**Suas metas** aparece junto ao calendário mensal opcional na Visão geral. Os cartões de métricas foram retirados dessa tela. O resumo semanal mantém as barras em minutos e pode ser ocultado. **Suas metas** conta com progresso, **Ver todas**, o botão **+** para criar uma meta e um botão de calendário ao lado. A criação rápida oferece sugestões de 20 e 25 páginas e preserva metas anteriores.

O calendário abre em uma janela compacta junto às metas. É possível trocar de mês e selecionar um dia sem navegar para outra tela. A consulta é somente leitura e usa a mesma paleta do Histórico. Ao selecionar uma data, mostra páginas, tempo e sessões, além da comparação com a meta diária atual, quando disponível. A média considera os sete dias completos anteriores à data selecionada, incluindo dias sem registros. Barras e referências da comparação usam a mesma unidade (páginas ou minutos).

As linhas são simples: contínua para a meta, pontilhada para a média. Apenas a cor se adapta à superfície real sob cada linha, escolhendo preto ou branco; não há contorno, sombra ou filtro. **Como ler o calendário** recolhe a explicação do resumo semanal. Os testes `python tests/browser-quick-goal.py` e `python tests/browser-calendar-visibility.py` verificam criação, persistência, consulta sem alterações, navegação do calendário, teclado, responsividade e contraste de cor em 54 combinações de tema e cor.

## Retrospectivas para redes sociais
Na Biblioteca, use **Compartilhar suas leituras** no canto superior direito. Em Estatísticas, o compartilhamento permanece no menu de três pontos. Escolha a retrospectiva do mês ou do ano, o período, o formato Stories (1080 × 1920) ou feed (1080 × 1350), o visual e a exibição da capa. O nome ou @ é opcional e não é salvo. A prévia usa os dados locais e pode ser baixada em PNG. Navegadores compatíveis oferecem o compartilhamento nativo de arquivos. A legenda pode ser copiada e editada antes de publicar. O aplicativo não publica automaticamente nem envia a biblioteca a serviços de geração de imagem.

Páginas e tempo vêm das sessões registradas naquele mês, pelo horário local. O ranking ordena páginas, tempo e leitura mais recente. As conclusões usam livros com status concluído e data de término no mês. Livros sem sessões podem aparecer se foram concluídos no período, sem inventar páginas ou tempo. Artigos são identificados separadamente nos totais. As médias usam os dias decorridos no mês atual ou todos os dias de um mês encerrado. Metas históricas, avaliações, curtidas e resenhas não são inferidas. Livros removidos mantêm suas páginas e tempo no total, mas não aparecem no ranking sem seus metadados.

As capas são imagens locais já cadastradas. Arquivos PDF, comentários, destaques e resumos privados não entram no retrato de compartilhamento. O resumo é uma leitura dos dados, sem modificar livros ou sessões. Formato, visual e preferência de capa ficam guardados no IndexedDB. As funções estão separadas em reading-recap-model.mjs (cálculos), reading-recap-canvas.js (imagem) e reading-recap.js (interface).


## Ambiente e widgets

Em **Configurações → Ambiente e widgets**, escolha superfícies suaves, sólidas ou glass, ajuste a opacidade e selecione um dos três fundos ilustrados locais. Também é possível escolher uma imagem PNG, JPEG ou WebP do dispositivo (até 20 MiB). A imagem é decodificada, reduzida para no máximo 1920 pixels e regravada como WebP antes de ser salva no IndexedDB. Não há envio da imagem a servidores, URLs externas ou carregamento de fotografias de terceiros.

A personalização acompanha o ReadTrack, as ferramentas do leitor de PDF e as páginas de informações. A página renderizada do PDF permanece opaca. A opacidade do vidro varia de 60% a 100%, com suavização do fundo entre 70% e 95% para manter a legibilidade. Navegadores sem suporte a backdrop-filter e sistemas com redução de transparência recebem superfícies opacas. Os controles de movimento existentes continuam ativos.

A Visão geral oferece metas e um mapa anual de atividade, com seleção de ano, consulta de data e navegação por teclado. As células quadradas usam cinco tons de atividade e um neutro, compartilhados pelos calendários. Preferências antigas de pontos são migradas para quadrados. Use as setas para percorrer os dias, Home/End para a semana e Ctrl+Home/End para os extremos do ano disponível. No celular, apenas o mapa rola na horizontal. A opção Compacta reduz a apresentação dos cartões de estatísticas, e o mapa anual pode ser ocultado.

As preferências e a imagem ficam na chave readtrack.workspace.v1 do armazenamento settings. São locais ao navegador e não fazem parte do backup JSON da biblioteca nem da retrospectiva para redes sociais. Restaurar personalização não remove livros, PDFs, metas ou sessões. Falhas ao salvar restauram a última aparência confirmada.

Os módulos workspace-model.mjs e workspace-appearance.js separam validação e aplicação visual; workspace.js controla a interface e a persistência. reading-activity-model.mjs e reading-activity.js cuidam do mapa anual. O CSS compartilhado está em assets/workspace.css. Execute npm test e python tests/browser-workspace.py para verificar os cálculos, arquivos inválidos, persistência, falha de gravação, contraste em nove temas, quatro larguras de tela e integração com o leitor. O teste de navegador usa uma biblioteca isolada e gera um PDF temporário de duas páginas.


## Visão geral personalizável

Use **Personalizar** no cabeçalho da Visão geral, ou **Configurações → Ambiente e widgets**, para escolher calendário à esquerda, à direita ou abaixo. Em telas pequenas os blocos se empilham, preservando a ordem escolhida. O calendário é somente leitura e oferece consulta por dia, mês anterior/próximo, Hoje e navegação por setas e PageUp/PageDown. Cada dia tem indicação acessível e tooltip de páginas, tempo e sessões.

Há controles independentes para calendário mensal, data atual, relógio local, tempo acumulado de leitura, metas, resumo semanal, mapa anual, última leitura e continuar lendo. Data, relógio e tempo acumulado começam ocultos. Mesmo ocultando todos os blocos, Personalizar permanece acessível. O relógio acompanha o fuso do dispositivo e atualiza apenas seu próprio texto, sem recriar a tela ou alterar o Pomodoro. Não há consulta de clima ou localização.

As cores podem acompanhar o tema ou usar uma escala monocromática, sem trocar o tema principal. Os cinco níveis de atividade usam os mesmos limites em todos os calendários e cores de texto com contraste calculado. activity-scale.mjs centraliza os limites. As escolhas são validadas, salvas no IndexedDB local e fazem parte da restauração segura da aparência. Não são incluídas no JSON da biblioteca.

O teste python tests/browser-overview.py verifica posições, todos os controles de visibilidade, retorno ao site, relógio, consultas por teclado, seis níveis de cor, modo monocromático e quatro larguras de tela. Também confere o compartilhamento visível na Biblioteca e recolhido em Estatísticas, restauração de foco e preservação da biblioteca.


## Fechamento de mês e de ano

A retrospectiva anual usa sessões de janeiro a dezembro, sem duplicar IDs, sem incluir sessões futuras e sem modificar a biblioteca. As conclusões usam a data real de término dos livros. O ano em curso considera apenas os dias decorridos; anos encerrados usam 365 ou 366 dias. O ranking, as capas, a autoria e a categoria em destaque seguem as mesmas regras da retrospectiva mensal. Os PNGs podem ser gerados como Stories (1080 × 1920) ou feed (1080 × 1350), com compartilhamento nativo quando disponível e legenda própria para o ano. Não há publicação automática no Instagram.

Quando há atividade registrada, um convite não modal aparece na Visão geral ou na Biblioteca no último dia do mês e nos sete primeiros dias seguintes. Em 31 de dezembro e de 1 a 7 de janeiro, o convite anual tem prioridade. Abrir ou dispensar o convite anual também dispensa o convite de dezembro, evitando dois avisos seguidos. A escolha é salva no IndexedDB. Falhas de gravação mantêm o convite e oferecem nova tentativa. Não há notificações com o aplicativo fechado, envio de e-mail nem serviço de agendamento externo. Em **Configurações → Ambiente e widgets**, desative **Lembrar retrospectivas no fim do mês e do ano** para não receber convites; a geração manual continua disponível.

O Histórico contém metas e sessões, sem calendário. O calendário mensal opcional fica na Visão geral e a consulta rápida das metas também parte dessa tela. Clicar em um dia do resumo semanal abre as sessões daquele dia no Histórico, já filtradas pelo período.

Execute python tests/browser-period-recaps.py para verificar os convites nas viradas de mês/ano, persistência, falha de gravação, controles opcionais, cálculos e PNGs anuais, quatro larguras de tela, ausência de calendário no Histórico e preservação da biblioteca. Os testes de modelo em npm test cobrem limites anuais, anos bissextos e dispensa dos convites.


## Registrar leitura sem Pomodoro

Na Biblioteca, abra o livro (ou artigo) e use **Registrar leitura**. Informe a data, as páginas lidas e/ou os minutos de leitura. Datas anteriores são permitidas; datas futuras, valores negativos, páginas fracionárias e registros sem páginas nem tempo são recusados. O tempo máximo de um registro diário é 1.440 minutos. A data manual é uma data de calendário local, sem inventar um horário de início/fim.

O registro entra nas médias, metas, resumo semanal, mapa anual, calendário e retrospectivas do período correspondente. Ele conta como leitura e permanece identificado como **Registro manual**. Não cria ciclos nem sessões de Pomodoro e não inicia, pausa ou conclui o cronômetro. Os indicadores de Pomodoro dos calendários distinguem registros manuais de sessões do temporizador.

A posição atual do livro/PDF permanece como estava. Se quiser alterá-la, abra **Atualizar página do livro (opcional)** e informe a página. A alteração respeita o total do documento e é impedida enquanto houver uma sessão deste mesmo livro em andamento ou pausada. Nesse caso é possível lançar a leitura deixando a página em branco. A alteração explícita da página pode atualizar o status e a data de conclusão do livro.

No **Histórico do livro → Sessões deste documento**, use **Editar registro** para corrigir data, páginas ou minutos. O mesmo botão existe no Histórico geral. O formulário também permite excluir o lançamento, com uma confirmação dentro da interface. Edição e exclusão recalculam os totais; excluir não desfaz uma mudança de posição feita antes. Os registros gerados pelo temporizador não são convertidos em registros manuais.

A gravação da sessão e da alteração opcional do livro ocorre em uma única transação do registro JSON da biblioteca no IndexedDB. A interface só confirma a operação depois da gravação; uma falha mantém o formulário e permite tentar novamente. Os registros seguem no backup JSON já existente. Ao restaurar ou abrir em outro fuso, manualDate mantém o dia escolhido e o timestamp local é recalculado para as consultas de calendário.

manual-reading-model.mjs valida e produz as mudanças sem modificar o estado anterior. manual-reading.js controla o formulário. O adaptador tracker.js persiste e atualiza os consumidores existentes. Execute npm test e python tests/browser-manual-reading.py para validar datas, correções, exclusão, médias e metas, ausência de Pomodoros artificiais, falha/repetição da gravação, persistência, progresso opcional, teclado e quatro larguras de tela.


## Biblioteca em estantes e aparência do leitor

A Biblioteca abre em **Estantes**, com capas apoiadas em prateleiras contínuas e grupos de leitura atual, próximas leituras, concluídos e, quando houver, pausados/interrompidos. As capas existentes e os símbolos de livros sem capa são preservados. Clique em uma capa para abrir o documento e suas ações. **Todos os livros** mantém a apresentação em cartões, com edição, histórico e exclusão. Busca, tipo de documento, status e ordenação funcionam nas duas apresentações. **Ver estante** aplica o filtro do grupo. A escolha de apresentação fica em Configurações → Ambiente e widgets, salva no IndexedDB, sem alterar a biblioteca.

O perfil visual novo usa glass por padrão, com superfícies translúcidas, desfoque, bordas finas e opacidade ajustável. O antigo perfil padrão Suave migra uma vez para glass. Depois disso, a escolha explícita de Suave ou Sólido é preservada. Fundos do dispositivo e fundos ilustrados continuam opcionais. O sistema respeita redução de transparência e oferece superfícies opacas em navegadores sem suporte ao desfoque.

No leitor, a engrenagem abre prévia de um trecho da página atual, opções de papel/interface, zoom real, enquadramento e navegação. Comentários, cores e controles do foco ficam em **Mais opções de leitura**. **Glass, opacidade e fundo** abre a configuração comum do ReadTrack. O PDF tem diagramação fixa: sua tipografia original é preservada e o tamanho muda pelo zoom, sem botões de fonte que não se aplicam ao documento. A página do PDF permanece opaca; o glass se aplica às ferramentas e superfícies da interface.

A barra do modo foco pode ficar à esquerda, à direita ou no topo. O botão de seta recolhe/reabre as ferramentas; a ocultação automática é opcional e não recolhe controles em uso por teclado. A barra contém apenas ações reais do leitor. O menu de Sumário/Marcadores e a busca têm camadas próprias para permanecerem clicáveis sobre o PDF, e fechar a busca devolve o foco ao controle visível correspondente.

Os estilos dessas áreas ficam em src/reading-space.css e os controles da prévia em src/reader-appearance.js. Execute python tests/browser-reading-space.py para testar estantes/cartões, filtros, opacidade, prévia, zoom, temas, sumário, marcadores, foco, busca e destaques com um PDF temporário de três páginas. Os dados desse teste ficam em contexto isolado.


## Identidade e compatibilidade

O nome público é **ReadTrack**, inclusive no pacote npm (`readtrack`) e no arquivo `readtrack-backup.json`. Os nomes internos do banco `knowledge-os`, as chaves `knowledge-os.*`, `readtrack_v1` e o esquema legado de backup continuam reconhecidos. O nome do arquivo importado não é usado para determinar sua validade: tanto knowledge-os.json quanto readtrack-backup.json são aceitos pelo conteúdo.

### Armazenamento por entidade

O IndexedDB `knowledge-os` versão 2 separa livros, sessões, destaques, capas,
PDFs e configurações. A interface antiga de chaves continua disponível em memória
para compatibilidade; a gravação calcula diferenças por entidade. Capas e PDFs não
são regravados ao atualizar páginas. A migração valida e relê os destinos na mesma
transação antes de remover o JSON original; uma interrupção reverte a transação.
Backups antigos continuam restauráveis, independentemente do nome do arquivo.

### Backup rotativo

Em navegadores com File System Access, escolha uma pasta em **Configurações →
Exportações → Backup automático**. Cada gravação validada gera um JSON com data;
versões anteriores só são removidas após gravar e reler o novo arquivo. O padrão
preserva cinco cópias; escolha de 3 a 30. A permissão pode precisar ser renovada
após reabrir o navegador. Sem essa API, use o download manual. Um lembrete semanal
é exibido se não houver backup recente. O aplicativo precisa estar aberto para
gravar: não é um serviço de backup em segundo plano.

### Privacidade e medição de ativação

A medição de ativação (item opcional da revisão) **não foi implementada**.
Não existe coleta de eventos, pixel, SDK de analytics ou envio de hábitos de leitura
para terceiros. A prioridade desta versão continua sendo o uso local, sem conta.
A avaliação pode ser feita com testes locais e feedback voluntário. Qualquer futura
telemetria exige outra decisão explícita e atualização da política de privacidade.

### Carregamento sob demanda

A visão geral carrega sem executar PDF.js, pdf-lib ou Tesseract. O leitor e a inspeção
de anexos são importados apenas quando necessários. O service worker prepara os
módulos para uso offline depois da primeira abertura; o modelo OCR só entra no
cache quando solicitado. Não há nova dependência de produção.

Medição local reproduzível em Chromium, cinco contextos novos, 1,6 Mbit/s,
40 ms de latência, até a visão geral disponível: mediana anterior **26.892 ms**,
posterior final **3.167 ms** (88,2% menor). HTML inicial: 5.284.653 → 134.237 bytes.
É uma comparação sintética, não uma promessa de tempo em todo dispositivo.


A publicação atual é https://d3m0l1d0r.github.io/Readtrack.github.io/.
A raiz anterior retorna 404 após a mudança do nome do repositório. O banco continua
no mesmo domínio; o nome interno foi preservado. Para reproduzir a medição:
`python tests/measure-start.py`, com o servidor na porta 3000.

A demonstração em `demo.html` usa exclusivamente o banco `readtrack-demo`; não
importa a biblioteca real. A retrospectiva é gerada com três livros fictícios.
Os backups novos continuam no formato lógico `schema: "1"`, com um marcador
adicional de versão, preservando os importadores antigos. Incluem aparência,
fundo, temas e preferências; permissões de arquivos não são exportáveis. Um
arquivo automático antigo é preservado: escolha uma pasta para ativar rotação.

A migração requer espaço temporário. Se uma transação falhar, a origem permanece
intacta. Feche outras abas durante a atualização do banco. A interface antiga
continua serializando o estado em memória para compatibilidade; as gravações em
disco são separadas por entidade. Evite editar o mesmo documento em várias abas
simultaneamente: esta versão não introduz coordenação de edições entre abas.

Instalação: em **Configurações → Instalação e offline**, aguarde o estado de uso
offline preparado. OCR precisa ser solicitado uma vez conectado para baixar seu
modelo; depois ele funciona sem rede. Atualizações ficam prontas sem recarregar
edições abertas e são aplicadas pelo botão de verificação, com confirmação.
O rodapé das retrospectivas está desligado por padrão. Não há analytics.

Veja [RELATORIO_EVOLUCAO.md](../RELATORIO_EVOLUCAO.md) para os testes, commits e limites.


Se uma instalação antiga continuar mostrando uma versão anterior, abra
[Atualizar ReadTrack](https://d3m0l1d0r.github.io/Readtrack.github.io/atualizar.html)
e escolha **Atualizar e abrir** após salvar edições nas outras abas. Essa página
não apaga o IndexedDB. Novas navegações conectadas procuram o HTML atual; sem rede,
o shell guardado continua disponível. O pré-cache ignora cópias HTTP antigas.
O teste `tests/browser-update-flow.py` instala a versão histórica, reproduz o cache
antigo e verifica atualização, preservação da biblioteca e reabertura offline.


## Capas de livros sem PDF

O cadastro busca opções de capa na Open Library pelo título e pelo autor (se
informado), sem precisar de PDF. A busca usa um intervalo entre consultas, ignora
resultados sem imagem e mostra até seis opções. Escolha a edição correta e salve
o livro. Também é possível substituir a primeira página do PDF por uma capa
online ao editar o livro. Capas existentes não são trocadas automaticamente.

“Busca automática” pode ser desligada; a preferência é local.
O botão “Buscar” faz a consulta manual. A opção “Capa simples do ReadTrack”, upload
de imagem e primeira página do PDF continuam disponíveis em “Outras opções de
capa”. Nenhuma capa é obrigatória para cadastrar um livro.

Esta funcionalidade é uma exceção opcional ao funcionamento inteiramente offline:
o título/autor da consulta e os dados técnicos da requisição chegam à Open Library
e ao serviço de capas. PDFs, notas e sessões não são enviados. As requisições omitem
credenciais e referência de origem. A capa selecionada é convertida para JPEG,
salva localmente e incluída nos backups; não depende do endereço remoto para ser
exibida depois. A [política de privacidade](privacidade.html) descreve a consulta.

Não há backend, chave ou nova dependência. O catálogo pode não ter a edição
procurada; falhas, ausência de resultados, limites e falta de conexão permitem
continuar cadastrando sem capa. A busca não substitui título/autor por metadados
externos e não aplica uma capa diferente sem a escolha do usuário.

## Movimento e leitura dos números

As entradas de tela usam uma passagem breve de opacidade. Atualizar números na
mesma tela cancela a entrada anterior, sem reiniciar a animação. O controle de
movimento nas Configurações e a preferência de movimento reduzido do sistema
interrompem também as transições dos menus, campos e botões do leitor.

O Pomodoro atualiza o texto apenas quando o segundo muda; o anel só usa quadros
contínuos enquanto está visível, em execução e com movimento permitido. Ao
concluir, o anel permanece vazio. A duração da etapa e a quantidade de ciclos em
andamento são preservadas ao configurar os próximos períodos. Os campos
`phaseDuration` e `cycleTarget` são opcionais no estado do timer e mantêm
compatibilidade com backups antigos.

Controles numéricos respeitam limites, preservam foco após atualizar uma página
e reservam espaço para valores maiores. O tempo exibido conta minutos completos;
metas usam o tempo real, sem concluir por arredondamento antecipado. O percentual
semanal passa a usar a duração exata, antes da formatação do valor mostrado.

Validação específica: `npm test` e `python tests/browser-motion-numbers.py`, com o
servidor na porta 3000 e Playwright/Chromium, Firefox e WebKit instalados. O teste
cobre cronômetro, anel, pausa, conclusão, foco, limites, números longos, metas,
redução de movimento e seis telas em larguras de 375 a 1280 px.
