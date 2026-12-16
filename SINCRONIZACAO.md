# ReadTrack · sincronização experimental

O GitHub Pages continua local. O MVP com contas foi testado em ambiente de desenvolvimento. Ainda falta hospedar o serviço central e validar o endereço HTTPS em Android e computador reais.

## Uso no endereço com serviço

Em Configurações → Conta e sincronização, crie um usuário e guarde a senha. Entre com a mesma conta no outro dispositivo. Cada perfil tem uma biblioteca local sem login e uma biblioteca separada por conta. Use **Importar biblioteca local** para enviar os dados preexistentes desta origem, preservando os originais. Na importação, registros da conta têm preferência em colisões. Ao mudar de domínio, exporte primeiro o JSON no endereço antigo. Restaure em uma biblioteca vazia no novo endereço. O navegador separa dados por origem.

A sincronização é gratuita para o usuário. Não exige instalação, VPN, roteador, servidor doméstico ou computador ligado. A primeira visita, autenticação e saída exigem conexão. Após o primeiro carregamento completo, o service worker permite reabrir a aplicação offline. OCR e páginas auxiliares podem exigir rede. O navegador pode remover dados. Não use modo anônimo nem perfil compartilhado. Sair revoga a sessão atual e conserva a cópia local para o próximo login. Exporte backups independentes.

## Auditoria e decisões

- O projeto original é estático. O IndexedDB já guarda a biblioteca como um JSON que inclui PDFs e capas em base64. O MVP conserva o formato, o leitor e a versão local, sem dependência de Supabase. A edição estática não apresenta controles de login.
- Node.js 24, Express e express-rate-limit (MIT), SQLite (domínio público) e Caddy (Apache 2.0). Um processo, um disco persistente, mesma origem para aplicativo e API. SQLite em WAL, sem serviço de identidade externo. Senhas com scrypt e salt individual. Cookie aleatório HttpOnly, SameSite Strict e Secure em produção, com validade de 30 dias. Servidor guarda hash do token, verifica proprietário, origem de escrita e limita cadastro/login a 20 tentativas por IP a cada 10 minutos.
- Sincroniza livros, artigos, PDFs vinculados, capas, sessões concluídas, metas, configurações da biblioteca, marcadores, posições, textos de página e destaques com comentários. Temporizador em execução, preferências locais, autorização de arquivo e PDFs avulsos ficam no dispositivo. O PDF aberto pode exigir reabertura para redesenhar anotações remotas.
- A diferença entre o estado local durável e a última base confirmada no IndexedDB representa a fila pendente. Após gravação, reconexão, foco, solicitação manual ou aviso SSE, o cliente consulta a revisão. Há conferência a cada minuto. SSE transmite só um aviso. Aplicativos suspensos pelo Android retomam ao voltar. Uma aba ativa por conta no mesmo perfil com Web Locks.
- Escrita condicional por revisão, resposta 409 e nova conciliação em corrida. Mescla de três versões por ID e campo. Exclusão vence registro inalterado. Em exclusão contra edição preserva a edição. Em edições incompatíveis do mesmo campo vence o servidor e a última cópia local anterior ao conflito pode ser baixada em Configurações. Não há histórico ilimitado nem edição colaborativa de texto.
- Limite **24 MiB por requisição JSON**, menos de 18 MiB de PDFs brutos por biblioteca descontando base64 e demais dados. Acima disso o envio falha e os dados permanecem locais. Toda alteração enviada transfere o conjunto completo. Uma biblioteca de 10 MiB enviada 100 vezes consome cerca de 1 GiB de upload e outro tanto para cada receptor ativo. Priorizar armazenamento separado de anexos por hash e deltas antes de ampliar a base. O armazenamento local inclui a cópia de referência e eventualmente uma cópia de conflito.
- Não há criptografia ponta a ponta. O operador tem acesso ao banco. Antes de abertura ampla, definir retenção e exclusão, recuperação de senha, controle de abuso e cotas globais, monitoramento, cópias criptografadas e ensaios de restauração. Não há teste de carga ou auditoria de segurança independente.
- P2 adiado. Para pareamento, usar token aleatório de uso único com validade de dois minutos, hash no servidor, confirmação explícita em aparelho já autenticado, limite por IP e conta e revogação de cada sessão. QR pode carregar o desafio, nunca uma credencial permanente ou ID público de acesso.

## Custo e operação

Nenhum recurso contratado. Licenças dos componentes sem mensalidade. [Tabela de referência da DigitalOcean](https://www.digitalocean.com/pricing/droplets) para VPS básica de 1 vCPU, 1 GiB RAM, 25 GiB SSD e 1.000 GiB de transferência por US$ 6/mês. A alternativa de 2 GiB com 50 GiB e 2.000 GiB custa US$ 12/mês. São exemplos de preço, sem garantia de capacidade. Domínio, impostos, backups e excedentes podem custar à parte. O disco também atende sistema, logs e WAL. GitHub Pages não executa a API. Não há hospedagem ilimitada prevista.

## Implantação pelo operador

1. Em Linux com Node 24 em /usr/bin/node e Caddy, configure um domínio com DNS para o servidor e portas públicas 80/443. Reserve disco persistente e cópias externas. Mantenha a porta 3400 apenas em loopback.
2. Em /opt/readtrack rode `npm ci` e `npm run build`. Crie /etc/readtrack.env com `ORIGIN=https://seu-dominio` sem barra final. Copie server/readtrack.service para /etc/systemd/system/ e rode `systemctl daemon-reload` e `systemctl enable --now readtrack`.
3. Em server/Caddyfile substitua `{$READTRACK_DOMAIN}` pelo domínio real, instale como configuração do Caddy e recarregue. Verifique HTTPS, /api/status, cookie Secure e eventos. Para backup consistente use a API de backup do SQLite ou o comando .backup do sqlite3. Restaure e confira em ambiente isolado.
4. Em dois dispositivos com redes diferentes, entre na mesma conta, importe um PDF, confira a leitura, crie metas e comentários offline, reconecte e confira ambos após recarregar. Verifique também conta distinta e saída.

## QA de desenvolvimento

Use banco descartável. Execute `npm ci`, `npm run build`, `npm test`, `npx tsc --noEmit` e `npm start`. Com Chromium e Python Playwright, rode `python tests/browser-sync.py` e os demais testes browser com READTRACK_TEST_URL=http://127.0.0.1:3400/. O teste cria contas e um PDF sintético. O servidor de teste usa HTTP apenas em 127.0.0.1.
