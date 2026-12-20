# Auditoria de produção — ReadTrack

A auditoria abrangeu o código próprio de `src/`, os três pontos de entrada públicos, o build, arquivos estáticos, persistência, importação e exportação, formulários e os fluxos principais no Chromium. O ponto de partida foi o commit `00efd5f`. As correções deste relatório foram aplicadas ao projeto.

## 1. Ajustes críticos de código e segurança

| Achado | Impacto | Correção aplicada |
| --- | --- | --- |
| JSON importado podia fornecer identificadores, números, datas e uma URL de capa usados em HTML sem validação suficiente | Risco de XSS persistente ao importar um arquivo malicioso | Validação estrutural em `src/validation.js`, escape de identificadores e restrição de capas a imagens raster locais em base64. Títulos são exibidos como texto escapado. |
| Importação do ReadTrack validava apenas duas propriedades do arquivo | Dados incompatíveis podiam quebrar a biblioteca após recarregar | Validação dos documentos, sessões, metas, configurações, IDs duplicados, tipos numéricos e datas antes de substituir a biblioteca. Categorias antigas e valores numéricos legados continuam suportados. |
| Restauração completa verificava apenas a versão e se os valores eram strings | Um arquivo estruturalmente inválido podia substituir dados válidos | Validação do conteúdo da biblioteca, temporizador, destaques, marcadores, textos e posições antes de iniciar a restauração. A substituição completa usa uma única transação do IndexedDB. |
| Cadastro tratava a gravação assíncrona como concluída antes da confirmação do banco | Mensagem de sucesso com falha de armazenamento | `setItemAsync` aguarda o commit. Em aborto, o cache volta ao último valor confirmado. O cadastro permanece aberto com mensagem de erro e permite nova tentativa. A API síncrona antiga foi preservada para os demais chamadores. |
| Títulos contendo apenas espaços eram aceitos pelo formulário | Documento inválido ao reabrir | Validação de título não vazio após remover espaços, com feedback no campo. |
| O seletor de cor aceitava nomes herdados do protótipo do objeto de paletas | Exportação podia falhar com uma cor inválida importada | Consulta restrita às propriedades próprias e fallback para uma cor válida. |
| Abertura/fechamento da busca podia provocar renderização redundante do PDF | Seleção de texto podia perder a página durante a atualização | Recalcular por altura apenas no ajuste de página inteira. O cache também ignora altura nos demais modos. |
| Canvas do OCR usava escala fixa | Páginas de dimensões muito grandes podiam consumir memória excessiva | Limite de 16 milhões de pixels para a renderização usada no OCR. |

### URLs, chaves e debug

- Nenhuma chave de API ou credencial foi encontrada na varredura do código próprio. Foram procurados padrões conhecidos e configurações relacionadas. Isso não constitui auditoria de todo o histórico Git.
- Nenhuma URL de localhost ou homologação foi encontrada como destino da aplicação de produção. O endereço local no README é uma instrução intencional para execução offline.
- As URLs absolutas adicionadas aos metadados, robots e sitemap usam `https://d3m0l1d0r.github.io/` intencionalmente. Elas precisarão mudar se o domínio mudar.
- Nenhum `console.log`, `console.debug`, `console.info` ou `debugger` desnecessário foi encontrado no código próprio. Avisos e licenças de bibliotecas foram preservados.
- `PDF.js` já usava `isEvalSupported: false`, configuração mantida.
- Removidos `entrada.css`, que não era mais usado, o helper de formulário sem chamadores, as antigas paletas sem uso e uma variável de categorias obsoleta.
- Adicionadas política de referência e CSP mínima por meta tag para bloquear objetos incorporados, alteração da base para outro domínio e envio de formulários a outra origem. A aplicação ainda usa scripts e estilos inline. Essa política não equivale a uma CSP estrita contra XSS.
- `npm audit` retornou **0 vulnerabilidades conhecidas** na árvore de dependências do lockfile.

## 2. SEO e metadados

### Situação encontrada

| Página | Title | Description | Open Graph | Favicon | Imagens |
| --- | --- | --- | --- | --- | --- |
| `index.html` | Presente, genérico | Ausente | Ausente | Presente | Logo SVG decorativo |
| `leitura.html` | Presente, genérico | Ausente | Ausente | Presente | Capas dinâmicas com `alt` vazio |
| `demo.html` | Presente | Ausente | Ausente | Ausente | Sem imagens de conteúdo |
| `src/template.html` | Presente | Ausente | Ausente | Presente | Template interno do leitor |
| `src/readtrack.html` | Presente | Ausente | Ausente | Presente | Template interno do painel |

### Resultado aplicado

- As três páginas públicas têm título específico, description, canonical, `og:title`, `og:description`, `og:image`, `og:url`, locale, site name e Twitter Card.
- Criados `assets/favicon.svg` e `assets/social-preview.png`. A imagem social tem 1200 × 630 pixels e texto alternativo nos metadados.
- As capas dinâmicas agora identificam o livro no atributo `alt`, com carregamento lazy e decodificação assíncrona. Símbolos decorativos continuam ocultos da árvore de acessibilidade.
- `robots.txt` permite as páginas públicas e restringe os dois templates HTML internos. Os templates também têm `noindex`.
- `sitemap.xml` contém as URLs canônicas do aplicativo na raiz, da demonstração e das páginas sobre, privacidade, termos e contato. A raiz abre diretamente a Visão geral; `leitura.html` permanece como um endereço alternativo com canonical para a raiz.
- A raiz recebeu conteúdo de fallback e link para a demonstração quando JavaScript estiver desativado.
- A biblioteca do usuário é local ao navegador. Seus livros e comentários não são conteúdo público indexável do site.

## 3. Links, assets, responsividade e formulários

| Verificação | Resultado |
| --- | --- |
| Referências locais de script, stylesheet, favicon, imagens e links nas três páginas públicas | Nenhum caminho quebrado encontrado no rastreamento estático após as correções |
| Arquivos do OCR | Build copia worker, engine e modelo em português das versões instaladas, evitando divergência em relação ao lockfile |
| README | Corrigidos os caminhos do OCR e do resultado do build, que estavam documentados como `ocr/` e `dist/` |
| Templates internos | São fontes de compilação, dependem do contexto do aplicativo e não são páginas de uso direto |
| Biblioteca em 320, 375, 768 e 1280 px | Sem overflow horizontal nos cenários testados |
| Ampliação de 125% e 200% no Chromium | Sem overflow da biblioteca nos cenários testados |
| Formulário e gravação | Validação de título, categoria, páginas e estado de salvamento, com recuperação de falha simulada |
| Dados externos | JSON incompatível é rejeitado antes da troca de biblioteca. Uma tentativa de importar capa maliciosa não executou código nem substituiu os dados existentes |
| Rede | Durante os fluxos locais testados, ocorreram apenas acessos ao servidor do aplicativo e URLs blob locais. Documentos não foram enviados a um backend |

### Limites observados

- O HTML compilado do aplicativo continua com aproximadamente 5 MB, incluindo PDF.js, worker, fontes e mapas locais. O carregamento inicial ainda pode ser perceptível em conexões lentas. O OCR é carregado apenas quando solicitado.
- GitHub Pages fornece HTTPS/HSTS. Cabeçalhos como `frame-ancestors`, `X-Content-Type-Options` e outras políticas de servidor exigem uma camada de hospedagem que permita configurá-los. Eles não foram simulados por tags HTML sem efeito.
- A indexação efetiva, o preview dos diferentes robôs sociais e métricas reais de Core Web Vitals dependem de rastreamento e tráfego após a publicação.
- A validação de interface foi feita no Chromium. Leitores de tela e Safari/Firefox não foram testados nesta auditoria.

## 4. Correções automáticas e evidências

### Verificações executadas

- `npm run build`, incluindo validação de sintaxe do JavaScript embutido no template do painel.
- `npm test` com **6 testes automatizados** de compatibilidade, validação de importações, rejeição de injeção e metadados de produção.
- `tsc --noEmit` sem erros. O escopo TypeScript é o bootstrap configurado no projeto. Os módulos JavaScript foram verificados pelo build e pelos testes de fluxo.
- `npm audit` sem vulnerabilidades conhecidas.
- Rastreamento dos metadados e caminhos locais das três páginas públicas e parsing do XML do sitemap.
- **10 verificações de fluxo no Chromium**, sem erros de JavaScript nem requisições falhas na execução final, cobrindo inicialização, cadastro e persistência, falha de escrita, importação hostil, título literal, responsividade, PDF e busca, destaque/comentário, OCR em português e download/restauração de backup.
- Simulação adicional de um aborto real de transação IndexedDB, confirmando rejeição da Promise e restauração do valor confirmado no cache.

### Arquivos principais

- Segurança e dados — `src/validation.js`, `src/boot.ts`, `src/readtrack.html`, `src/tracker.js`, `src/study.js`, `src/storage.js`, `src/annotations.js`, `src/hex-color.js` e `src/options.js`.
- Leitura — `src/app.js` e limite de canvas no OCR em `src/study.js`.
- SEO — `index.html`, `src/template.html`, `src/readtrack.html`, `demo.html`, `robots.txt`, `sitemap.xml` e `assets/`.
- Build e regressões — `build.mjs`, `tests/validation.test.mjs`, `package.json`, `.gitignore` e README.

O relatório documenta os achados e os testes executados. A ausência de vulnerabilidades conhecidas em dependências ou de falhas nos cenários testados não é uma garantia de ausência de todos os defeitos.


## Atualização de experiência e contato

A raiz abre o aplicativo diretamente na Visão geral, sem uma página intermediária. A entrada e as trocas de tela respeitam movimento reduzido; os efeitos não se repetem nos ticks do cronômetro ou em atualizações do mesmo formulário. A apresentação inicial é opcional, lembra a conclusão no IndexedDB e pode ser repetida em Configurações. Bibliotecas com conteúdo não são interrompidas automaticamente.

O contato identifica André Colombo e utiliza o e-mail fornecido pelo responsável. O formulário valida assunto e mensagem e prepara um rascunho para revisão no aplicativo de e-mail do usuário. Não envia mensagens pelo servidor nem persiste os campos.

Validação: build, testes Node e TypeScript aprovados; teste Chromium em quatro larguras (320, 375, 768 e 1280 px), seis telas e quatro formatos de menu, incluindo navegação por teclado, tour, persistência, preferências de movimento e validação do formulário. O teste reproduzível está em `tests/browser-experience.py`.

## Revisão posterior — fundação, offline e mobile

A revisão descrita em [RELATORIO_EVOLUCAO.md](RELATORIO_EVOLUCAO.md) substitui as
medições antigas de carregamento e a limitação anterior de teste só no Chromium.
A suíte agora inclui Firefox e WebKit em 375 px, migração transacional,
backup rotativo e OCR offline. O relatório distingue testes automatizados de
instalação e gestos físicos ainda pendentes. O endereço de produção atual é
https://d3m0l1d0r.github.io/Readtrack.github.io/.
