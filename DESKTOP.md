# ReadTrack para Windows · versão de teste

Extraia todo o ZIP para uma pasta de sua escolha. Abra **ReadTrack.exe** dentro da pasta ReadTrack-win32-x64. Não mova apenas o executável. Nenhuma instalação de Python ou Node.js é necessária. O aplicativo inclui o leitor, o OCR em português, a biblioteca e suas dependências.

A versão é para Windows 10/11 de 64 bits (x64). Não há instalador nem atualização automática. O pacote não possui assinatura de editor, portanto o Windows pode exibir um aviso de aplicativo desconhecido. Não é necessário desativar o antivírus. Se o Windows bloquear o arquivo, preserve a proteção e aguarde uma distribuição assinada.

## Sua biblioteca

Os dados ficam no perfil do aplicativo, em %APPDATA%/ReadTrack, separados dos dados do navegador. Atualizar ou substituir a pasta do programa conserva esse perfil. Exporte backups antes de atualizar. Não use o perfil do navegador ou do aplicativo como pasta compartilhada entre dispositivos.

Para trazer seus dados do site, no site abra Configurações → Exportações e backup → Baixar backup. No aplicativo, abra o mesmo menu e escolha Restaurar backup. A restauração substitui os dados da biblioteca atual, portanto faça antes um backup se ela já contém dados. A transferência é manual e não altera a biblioteca do site.

O aplicativo abre na visão geral. Importe PDFs, estude e salve normalmente. Não é necessário manter terminal ou navegador aberto. Para manter o aplicativo ativo ao fechar a janela, marque ReadTrack → Continuar em segundo plano. O ícone na bandeja permite reabrir ou sair. A inicialização com o Windows é opcional e fica no mesmo menu.

## Sincronização

Instalar este aplicativo não publica seu computador na internet e não ativa sincronização direta com o celular. Esta entrega cria o aplicativo desktop e preserva o cliente de sincronização da branch feature/sync-open-source.

Se houver um serviço ReadTrack publicado com HTTPS, o menu ReadTrack → Conectar dispositivos permite abrir esse serviço e entrar na mesma conta usada no Android. É a sincronização com banco central descrita em SINCRONIZACAO.md. O menu Biblioteca local retorna ao perfil local. Os dados são separados por origem. Sem serviço configurado, o programa inicia na biblioteca local. Ao configurar um serviço, as próximas aberturas tentam retomá-lo. Se falhar, o programa oferece a biblioteca local.

Não há serviço público incluído, integração Syncthing, descoberta de pares, WebRTC ou coturn em execução nesta versão. A conexão direta pela internet permanece pendente. Para oferecê-la sem configuração do cliente ainda será necessário integrar descoberta, identidade dos dispositivos e retransmissão quando a rede impedir acesso direto. Um cliente Android nativo também pode ser uma opção futura. Nenhum desses recursos deve ser apresentado como implementado.

## Desenvolvimento e verificações

Electron (MIT) e Electron Packager (BSD-2-Clause), com renderizador sem Node.js, contextIsolation e sandbox ativados. Uma instância por perfil. Origem local fixa readtrack://app, sem porta de rede aberta. O programa serve apenas assets empacotados e não permite navegação da janela para outras origens. O diálogo de conexão expõe somente duas operações IPC, restritas à própria janela, exige HTTPS e verifica /api/status antes de abrir o serviço. A biblioteca não recebe APIs de sistema pelo preload.

Rode npm ci, npm run build, npm run desktop:package:win. O pacote é gerado em ../desktop-build/packages. O script aceita ELECTRON_ZIP_DIR para arquivos oficiais do Electron em cache e verifica SHA-256 com os checksums da dependência. Para desenvolvimento, use npm run desktop:dev. O runtime Linux foi usado para os testes de interface, persistência e PDF, exportação/restauração, modo em segundo plano e bloqueio de APIs do sistema no renderizador. O executável Windows foi empacotado e inspecionado, mas deve ser validado em Windows real antes de distribuição ampla.
