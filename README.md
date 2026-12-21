# ReadTrack

Leitor de PDF e acompanhamento de estudos. Frontend estático, sem IA ou analytics. Uso local sem conta e login opcional com Supabase Auth. Metadados e estudos sincronizam entre dispositivos; os arquivos PDF permanecem no IndexedDB de cada dispositivo.

[Abrir ReadTrack](https://d3m0l1d0r.github.io/Readtrack.github.io/) · [Manual do usuário](docs/user-guide.md) · [Desenvolvimento](docs/development.md) · [Login e sincronização](docs/supabase-sync.md) · [Revisão técnica e medições](docs/production-review.md)

Para desenvolver: Node.js 22, `npm ci`, `npm test`, `npm run build`. Sirva esta pasta por HTTP (por exemplo, `python -m http.server 3000 --bind 127.0.0.1`).

O único shell completo gerado é `index.html`; `leitura.html` e `demo.html` preservam os endereços antigos por redirecionamento. A demonstração usa um banco separado. Licenças em [docs/licenses](docs/licenses/).
