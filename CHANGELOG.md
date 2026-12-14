# Changelog

## 1.0.0 — 2026-12-14

- Primeira versão do ARA 448 Coral: análise local de comentários e
  documentação inline em TypeScript (Node 22+, zero dependências).
- Cobertura de JSDoc/docstring por função pública (JS/TS e Python),
  TODO explícito e disfarçado, comentário obsoleto (referência morta e
  código comentado), ruído e densidade útil, com saúde do recife.
- CLI `bin/ara448` com `demo`, `scan`, `serve`, `grafico` e `help`;
  interface-recife em `http://127.0.0.1:4480` com API JSON
  (`/api/saude`, `/api/demo`, `/api/scan`) e erros 400/404/405.
- Exemplo determinístico em `exemplo/` (mare.ts, ancora.ts, farol.py):
  8 de 13 funções documentadas, cobertura de 61,5%, densidade útil de
  60,0%, saúde 62,9 e 11 achados.
