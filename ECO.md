# Eco integrado ao ReadTrack

A integração foi baseada no eco.zip fornecido pelo usuário. O protótipo original usa Python, SQLite e transferência manual de itens. Esta versão adapta o pareamento e a fila para o servidor Node.js/SQLite do ReadTrack, sem exigir Python no aplicativo Windows.

## Processo para o usuário

1. Abra Configurações → Conectar dispositivos no ReadTrack servido pela instalação com Eco.
2. No aparelho principal, informe um nome, autorize compartilhar a biblioteca e clique em Criar QR Code.
3. No segundo aparelho, abra o convite pela câmera do sistema ou use Ler QR Code. O leitor aceita câmera, imagem e link colado.
4. Informe um nome e solicite a conexão. Compare o código do aparelho nos dois lados. No principal, clique em Aprovar.
5. As alterações passam a sincronizar automaticamente enquanto o aplicativo está aberto. Sem rede, continuam no IndexedDB e são enviadas ao reconectar. O botão Sincronizar agora continua disponível.
6. O aparelho principal permite recusar ou revogar integrantes. A revogação bloqueia novos acessos, preservando as cópias que o aparelho já recebeu.

No Windows, o aplicativo conserva a biblioteca local. Um convite de outra instalação pede confirmação antes de configurar o serviço. Também é possível informar o endereço no menu ReadTrack → Conectar dispositivos. O transporte usa um proxy restrito no processo principal do Electron. Somente as rotas Eco autorizadas são encaminhadas, sem redirecionamentos, e a credencial não é exposta a páginas externas. A câmera é solicitada pelo leitor somente após a ação do usuário. O programa não oferece microfone, localização ou Node.js à biblioteca.

## O que sincroniza

Livros, artigos, sessões concluídas, metas, posições, marcadores, textos de página, destaques e comentários. PDFs e capas ficam separados e só são enviados quando a opção correspondente está ativa. Uma atualização de metadados preserva o PDF local correspondente. Arquivos já transmitidos permanecem no grupo mesmo se a opção for desativada. O temporizador em execução, chaves de autenticação, autorização de backup em arquivo e preferências locais não são enviados como registros da biblioteca.

A vinculação por grupo usa a aprovação do aparelho principal. Não é login de conta geral e não existe recuperação automática do anfitrião após perda do perfil. A autenticação por conta da versão anterior permanece disponível quando não há vínculo Eco. Os dois motores não operam simultaneamente na mesma biblioteca. Há uma única janela ativa por perfil/biblioteca para evitar caches concorrentes.

## Preservação e conflitos

O IndexedDB guarda a identidade, última base confirmada, cursor de recebimento e operações pendentes com UUID estável. O servidor confirma o UUID e rejeita reaproveitamento com conteúdo diferente. Repetir uma operação após falha de rede não a duplica.

Recebimentos e cursor são gravados na mesma transação que os registros. Um controle de revisões evita sobrescrever uma edição feita durante a gravação. Edições novas durante um envio são detectadas e seguem no ciclo seguinte.

A conciliação de três versões combina campos e itens com IDs diferentes. Exclusão vence item inalterado. Em exclusão contra edição, a edição é preservada. Em alteração incompatível do mesmo campo, prevalece a versão já confirmada no serviço. A última cópia local anterior ao conflito fica disponível para download como backup. Não é edição colaborativa de texto em tempo real.

O aplicativo consulta alterações a cada quatro segundos enquanto visível e ao receber foco ou conexão. Abas e aplicativos suspensos pelo Android retomam quando voltam a funcionar. O servidor mantém o histórico, permitindo receber depois que o outro aparelho foi fechado. Não há dependência de que ambos permaneçam abertos simultaneamente.

## Segurança e limites implementados

- Convites aleatórios de 256 bits, de uso único, com validade de cinco minutos. Criar outro invalida o anterior. Tokens e convites são guardados como hashes no SQLite. O ID visível não concede acesso.
- Aprovação e revogação restritas ao principal do mesmo grupo. Aparelho pendente ou revogado não lê nem grava alterações. Grupos são isolados por credencial.
- Verificação de origem e tipo de conteúdo, limites de tentativas, SQL parametrizado, validação de registros e rejeição de campos de protótipo.
- Até dez aparelhos por grupo. Cada registro ou conjunto de anexos de um livro aceita até 10 MiB de JSON. Base64 ocupa cerca de um terço a mais que o arquivo bruto. Cada requisição aceita até 24 MiB, incluindo a base anterior.
- Até 100 MiB de estado atual e 200 MiB de conteúdo de histórico por grupo. Há limites de chamadas por aparelho. Ao atingir uma cota, o envio é interrompido com mensagem, sem apagar os dados locais.
- QR e leitura de câmera são processados localmente, com bibliotecas incluídas e licenças preservadas. A câmera é encerrada ao fechar o leitor, inclusive após reconhecer um código.

## Infraestrutura que ainda é necessária

O Eco fornecido já depende de servidor central. Esta adaptação também depende dele. Não implementa Syncthing, WebRTC ou acesso direto ao computador por redes externas. Para usar pela internet, uma instalação ReadTrack com a API /eco/api deve ficar acessível aos aparelhos em HTTPS. Nenhum serviço público foi contratado ou publicado nesta entrega. O GitHub Pages sozinho não executa esse backend.

O servidor existente incorpora Eco automaticamente. Para desenvolvimento, rode npm ci, npm run build e npm start. O endereço de teste é http://127.0.0.1:3400. Para produção, siga a configuração de HTTPS, serviço Linux, disco persistente e backups em SINCRONIZACAO.md. O domínio ORIGIN deve corresponder exatamente ao endereço público, sem barra final. O código do backend fica em server/eco.mjs.

O serviço pode rodar no computador do responsável, desde que acessível pela internet, ou em uma hospedagem. O software não cobra pela sincronização. O operador arca com hospedagem, disco, banda, domínio e backups. Os preços de referência continuam em SINCRONIZACAO.md e não representam infraestrutura contratada ou ilimitada.

O histórico e tokens de dispositivo ainda não têm expurgo automático. Antes de uma abertura pública ampla, o operador precisa definir retenção, recuperação do principal, remoção definitiva, cota global e monitoramento. O banco não usa criptografia ponta a ponta. Não foi validado em Android físico nem em redes móveis de operadoras. Os testes usam aparelhos simulados e conexão HTTPS local controlada.

## Verificações

npm test cobre expiração, uso único, autorização, isolamento, revogação, idempotência, conciliação e anexos opcionais. tests/browser-eco.py percorre a interface em dois perfis, escaneia um QR por imagem e verifica metas offline, reconexão, exclusões e layout responsivo. tests/browser-desktop-eco.mjs testa o aplicativo empacotado, proxy HTTPS, leitura por vídeo sintético, encerramento da câmera, aprovação, PDF opcional e comentários nos dois sentidos. O certificado temporário usado nesse teste é confiado apenas no processo de teste. Nenhuma exceção de certificado é adicionada ao produto.

As bibliotecas de QR vieram do ZIP. Suas licenças estão em src/vendor e são incluídas no pacote desktop. O código-fonte do projeto Echo permanece intacto na área de análise, fora do pacote distribuído.
