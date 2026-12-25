# Conta e sincronização do ReadTrack

## Estado da integração

Frontend conectado ao projeto existente `Readtrack.github.io` (`vsxwgpnackyvldijdyit`, região us-east-1). Organização verificada no plano Free. Nenhum projeto, branch de compute, bucket de Storage ou serviço pago foi criado. Supabase JS **2.121.0** fixado no lockfile. O frontend permanece estático no GitHub Pages. A mudança para autenticação e nuvem foi autorizada pelo responsável; a restrição mantida é não enviar PDFs.

Implementado:

- Entrar, criar conta, confirmação de e-mail pelo fluxo do Supabase, recuperação e alteração de senha, sair e reautenticar. Uso sem conta continua disponível.
- Supabase Auth, tabela privada com RLS, função de gravação por versão e publicação Realtime, já instaladas no projeto conectado.
- Bibliotecas locais separadas por conta e da biblioteca anterior sem conta; importação anterior somente pelo botão explícito. Trocar de conta não transfere dados ou filas da outra conta.
- Fila durável no IndexedDB, gravada na mesma transação dos dados locais. Reabre offline e retoma o envio ao reconectar. Exclusões usam tombstones para não ressuscitar registros de aparelhos que ficaram offline.
- Comparação de versão no servidor, identificador de mutação para repetição idempotente e mesclagem de campos independentes. Alterações concorrentes do mesmo campo preservam a alternativa em um registro de conflito; resolução explícita pela interface.
- Atualizações Realtime com sessão autenticada antes da assinatura; leitura completa paginada na abertura, reconexão/retorno à aba e sincronização manual para recuperar eventos perdidos. Realtime não substitui a fila offline.
- Indicadores de estado, alterações pendentes, último envio persistido e botão “Sincronizar agora”.

## O que sincroniza

Metadados e capas dos livros/artigos, notas, destaques e comentários, marcadores, escrita nas páginas, posições, metas, sessões concluídas e preferências conhecidas. Exportações Markdown/BibTeX e retrospectivas continuam funcionando.

**Não sincroniza:** bytes/base64 de PDFs, cache OCR, Pomodoro em andamento, tokens de autenticação, diretório de backup ou chaves desconhecidas do armazenamento. Não há bucket de arquivos. A projeção de envio usa uma lista explícita de campos; o servidor também rejeita propriedades de arquivo/credencial. A autenticação envia a senha somente ao Supabase Auth por HTTPS, nunca à tabela de estudos. Tokens ficam no banco local `readtrack-auth` e não entram em backups/exportações.

Em outro aparelho, selecione o mesmo PDF. A impressão digital permite recuperar metadados, destaques e posição da leitura. Uma remoção/troca de metadados recebida da nuvem pode deixar o PDF desvinculado; a cópia privada é preservada localmente pelo fingerprint e pode ser vinculada de novo se esses metadados voltarem. Essas cópias privadas desvinculadas não são enviadas à nuvem nem incluídas no backup comum dos livros atuais. A exclusão explícita dos estudos da conta também remove essas cópias locais; os arquivos originais do sistema operacional nunca são apagados pelo app.

Limite por registro no servidor: **1 MB** de JSON. Capas grandes podem precisar ser reduzidas. Cobrança/quota considera também índices, capas, conflitos e identificadores de exclusão. A sincronização executa com o aplicativo aberto; alterações pendentes continuam na próxima abertura. Logout mantém os dados e filas locais da conta para retomada. Em aparelho compartilhado, limpar os dados do site remove também essas cópias locais.

## Configuração de produção ainda necessária: e-mail e URLs

O responsável informou que ainda utiliza o envio padrão do Supabase. Esse envio tem restrições e não deve ser considerado pronto para cadastros públicos. Nenhuma senha, confirmação de e-mail ou proteção de autenticação foi desativada para contornar isso.

O conector disponível não permite editar SMTP nem URLs do Auth. A tentativa de abrir o painel nesta sessão falhou no ambiente de navegador. Portanto **não foi possível verificar ou alterar essas configurações**. Antes de liberar cadastros para todos:

1. Em [Auth → URL Configuration](https://supabase.com/dashboard/project/vsxwgpnackyvldijdyit/auth/url-configuration), configure **Site URL** como `https://readtrack.com.br/`. Em **Redirect URLs**, adicione as três entradas exatas: `https://readtrack.com.br/`, `https://www.readtrack.com.br/` e `https://d3m0l1d0r.github.io/Readtrack.github.io/`. Salve e solicite um novo link no mesmo endereço em que deseja usar a conta. O aplicativo usa a origem HTTPS aberta para confirmação e recuperação. Em teste com token inválido, o Supabase ainda devolveu localhost para ambos os domínios próprios. A configuração no painel e o teste com um e-mail real continuam pendentes.
2. Em [Auth → Email](https://supabase.com/dashboard/project/vsxwgpnackyvldijdyit/auth/templates), confira os templates de confirmação e recuperação. Configure um provedor SMTP/domínio remetente pelo painel. Não coloque segredo SMTP no JavaScript, GitHub ou chat. Mantenha confirmação de e-mail ativada.
3. Faça um cadastro com caixa de e-mail de teste autorizada, confirme o link, entre em dois aparelhos reais e teste recuperação de senha. A entrega real do e-mail depende dessa configuração e **não foi validada** nesta implementação. Os testes de UI não enviam mensagens reais.

A conta local/offline não depende dessa etapa. A API de dados e as regras do banco já estão conectadas; o cadastro público por e-mail continua condicionado à configuração acima.

## Segurança e banco

Migrações em `supabase/migrations`, geradas pelo CLI e alinhadas às versões efetivamente registradas no projeto remoto:

- `20261221191201_readtrack_account_sync.sql`: tabela, RLS, RPC e Realtime.
- `20261221191712_readtrack_payload_validation.sql`: formato obrigatório do envelope JSON.
- `20261221191957_readtrack_least_privilege.sql`: revogação dos grants amplos herdados dos defaults do schema público.

RLS compara `auth.uid()` ao proprietário. A função usa **SECURITY INVOKER**, search_path vazio, sessão e proprietário esperado; isso também bloqueia uma requisição em voo que atravesse uma troca de conta. Somente leitura/inserção e atualização de colunas necessárias são permitidas ao papel autenticado. DELETE físico e acesso anônimo estão revogados. Nenhuma autorização usa `user_metadata`. A chave no frontend é apenas a publishable; não há service_role/secret key.

O service worker só armazena recursos estáticos da mesma origem e não intercepta respostas autenticadas do Supabase. PDF e credenciais nunca vão para o CacheStorage de rede.

## Testes e evidência

- Linha de base: 50 testes existentes passaram antes da edição. Ao final, **58 testes unitários** passaram, assim como TypeScript, build e as **19 suítes de navegador** (com repetição das falhas de espera e ajuste dos interceptadores de transação para a gravação atômica). Novos testes de modelo cobrem allowlist de envio, PDFs locais, notas/posições, sessões legadas, conflitos, exclusões e corrida entre edição e resposta de gravação.
- `supabase/tests/readtrack_rls.sql`: executado no banco real, em transação **ROLLBACK**, com identidades descartáveis. Passaram isolamento de leitura/escrita, negação anônima, vínculo da conta, controle de versão, repetição idempotente, tombstones e rejeição de PDFs/formato inválido. Nenhum usuário ou registro de teste permaneceu no projeto e nenhum e-mail foi enviado.
- API REST real respondeu 401/42501 ao acesso sem sessão, conforme esperado. Advisors de segurança, desempenho e saúde não apontaram avisos após as alterações.
- `tests/browser-sync.py`: Supabase SDK real com Auth/REST/Realtime simulados, dois contextos isolados, login/cadastro/recuperação (sem mensagens reais), importação explícita, tempo real, offline + reload, fila, mesclagem, conflitos, troca de contas, exclusão e preservação/revínculo do PDF local. O teste verifica que nenhum payload de sincronização contém PDF. Essa automação **não** comprova a entrega de e-mail ou uma sessão Auth de produção; são verificações distintas.

Para repetir: `npm ci`, `npm test`, `npm run build`, `npx tsc --noEmit`. Com o servidor local iniciado: `python tests/browser-sync.py`. As demais integrações ficam em `tests/browser-*.py`. Testes usam somente documentos e contas fictícios. Android físico e entrega real de e-mail continuam pendentes.

## Custos e limites reais

Plano Free observado na organização em 21/12/2026; limites devem ser conferidos no painel antes de crescer. Não é hospedagem ilimitada:

- [Banco](https://supabase.com/docs/guides/platform/database-size): 500 MB de dados; o projeto pode entrar em modo somente leitura ao superar esse limite.
- [Egress](https://supabase.com/docs/guides/platform/manage-your-usage/egress): 5 GB não cacheados e 5 GB cacheados por mês, quotas independentes; banco e Realtime normalmente usam a parte não cacheada.
- [Auth](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users): 50.000 usuários ativos mensais incluídos.
- [Realtime](https://supabase.com/docs/guides/realtime/limits): 200 conexões simultâneas e 100 mensagens/s no Free. Cada aparelho/aba conectado pode consumir conexão.
- SMTP tem limites, remetente, política e eventuais custos próprios. O envio padrão é restrito; ele não equivale a um serviço de e-mail público ilimitado.

Sem upgrades ou compras automáticas no app. Eventos Realtime aplicam o registro alterado sem baixar repetidamente toda a biblioteca. Campos independentes são gravados por entidade. Exportar backups pessoais continua recomendado; a sincronização replica também exclusões e não substitui um histórico de backups.
