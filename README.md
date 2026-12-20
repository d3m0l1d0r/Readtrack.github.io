# ReadTrack

Leitor de PDF e acompanhamento de estudos. Aplicação estática, sem conta, backend, IA ou analytics. Livros, PDFs, destaques e sessões ficam no IndexedDB do navegador.

[Abrir ReadTrack](https://d3m0l1d0r.github.io/Readtrack.github.io/) · [Manual do usuário](docs/user-guide.md) · [Desenvolvimento](docs/development.md) · [Revisão técnica e medições](docs/production-review.md)

Para desenvolver: Node.js 22, `npm ci`, `npm test`, `npm run build`. Sirva esta pasta por HTTP (por exemplo, `python -m http.server 3000 --bind 127.0.0.1`).

O único shell completo gerado é `index.html`; `leitura.html` e `demo.html` preservam os endereços antigos por redirecionamento. A demonstração usa um banco separado. Licenças em [docs/licenses](docs/licenses/).
