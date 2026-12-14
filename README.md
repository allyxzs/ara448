# ARA 448 · Coral

![Demonstração do ARA 448 Coral: recife com corais ramificados por módulo, ramos coloridos para funções documentadas e pálidos para as sem documentação, peixes nadando, bolhas subindo e placa de mergulho marcando profundidade de 12,3 m](assets/demo.gif)

<p align="center">
  <img src="assets/logo.svg" alt="Logotipo do ARA 448: coral ramificado colorido e um ramo branqueado sobre areia, dentro de um círculo de água com peixe e bolhas" width="140">
</p>

## Documentação viva, ou branqueada

Análise de comentários e documentação inline que roda **só na sua
máquina**: nenhum arquivo é enviado a serviço nenhum, não há rede,
conta nem telemetria. Cada módulo é um coral e cada função pública, um
ramo — com JSDoc ou docstring o ramo fica vivo e colorido; sem
documentação, branqueia. Em TypeScript no Node 22+, com **zero
dependências** e sem etapa de build (tipos erasáveis, *type stripping*
nativo).

Faz parte da família **4xx**: ferramentas de desenvolvimento locais e
privadas, uma especialidade por número.

![Print da interface: recife com os corais de ancora.ts, farol.py e mare.ts, placa de mergulho de madeira com profundidade de 12,3 m, cobertura de 61,5% e saúde de 62,9/100](assets/print.png)

## O que ele examina

| Achado | O que procura |
|---|---|
| `sem-doc` | Função pública sem JSDoc (JS/TS: `export function`, arrow exportada, classe exportada e seus métodos públicos, `exports.nome`) ou sem docstring (Python: `def`/`class` que não começa com `_`, incluindo métodos) |
| `doc-vazia` | JSDoc/docstring vazia ou curta demais (menos de 12 caracteres) para explicar algo — não conta como documentação |
| `todo-disfarcado` | TODO/FIXME/HACK/XXX explícito **e** o disfarçado: “por enquanto…”, “temporário”, “provisório”, “gambiarra”, “quebra-galho”, “pendente”, “remover depois”, “não mexer”, “depois a gente arruma” |
| `comentario-obsoleto` | Comentário que cita `funcao()` que não existe mais no arquivo, ou que fala de algo antigo/legado/deprecado/removido |
| `codigo-comentado` | Comentário que é código disfarçado (`// return x * 2;`, `// const y = …`) |
| `ruido` | Separadores (`////`, `----`), comentário vazio e obviedade que repete o código (“incrementa o contador”) |

Além dos achados, cada comentário é classificado como **doc**, **útil**
(explica o porquê: “porque”, “para evitar”, “invariante”, “nunca”…, ou
texto longo), **neutro** (rótulos curtos e diretivas de ferramenta como
`eslint-disable` e `noqa`), **ruído**, **TODO** ou **obsoleto**.

### As contas

- **Cobertura** = funções públicas documentadas ÷ funções públicas.
  Módulo sem função pública tem cobertura de 100% (vácuo).
- **Densidade útil** = comentários doc + úteis ÷ total de comentários.
  É o “quanto do que está escrito explica alguma coisa”.
- **Saúde do recife** (0–100) = 60% da cobertura + 25% da densidade
  útil + 15% da limpeza, onde limpeza = 100 × (1 − (TODO + obsoletos)
  ÷ comentários).
- **Profundidade da placa** = cobertura ÷ 5, em metros (máximo 20 m
  com 100% de cobertura). É a metáfora da interface: recife bem
  documentado, mergulho mais fundo.

## Valores reais da demonstração

O recife embutido tem três módulos (`exemplo/mare.ts`,
`exemplo/ancora.ts` e `exemplo/farol.py`), metade vivo, metade
branqueado de propósito. Rodando `bin/ara448 demo`:

- **13 funções públicas, 8 documentadas — cobertura de 61,5%**;
- **15 comentários, 9 úteis — densidade útil de 60,0%**;
- **2 TODOs** (um disfarçado em `mare.ts:17`, “por enquanto usa a
  tabela fixa do verão”; um FIXME em `farol.py:10`), **2 obsoletos**
  (`ancora.ts:23` cita `calcularLastro()`, que não existe mais, e
  `ancora.ts:25` é código comentado) e **2 ruídos** (o separador e o
  “incrementa o contador” de `mare.ts`);
- **11 achados** no total, **saúde do recife de 62,9/100** e
  **profundidade da placa de 12,3 m**;
- por módulo: `ancora.ts` 3/4 documentadas (75,0%, saúde 69,0),
  `farol.py` 3/5 (60,0%, densidade útil 80,0%, saúde 68,0) e
  `mare.ts` 2/4 (50,0%, saúde 52,0).

![Gráfico do recife de exemplo: corais de ancora.ts (3/4, 75,0%), farol.py (3/5, 60,0%) e mare.ts (2/4, 50,0%), com placa de mergulho marcando profundidade de 12,3 m](assets/grafico.svg)

## Como usar

Requer Node 22.18 ou mais novo (type stripping nativo; no Node 24
funciona igual). Sem `npm install`: não há dependência nenhuma.

```sh
bin/ara448 demo                  # analisa o recife de exemplo embutido
bin/ara448 demo --json           # o mesmo, em JSON
bin/ara448 scan meu-projeto/     # analisa os .ts/.tsx/.js/.jsx/.mjs/.cjs/.py da pasta
bin/ara448 scan src/mare.ts      # ou um arquivo só
bin/ara448 scan meu-projeto/ --json
bin/ara448 serve                 # interface-recife em http://127.0.0.1:4480
bin/ara448 serve 4490            # outra porta, sempre em 127.0.0.1
bin/ara448 grafico               # imprime assets/grafico.svg (determinístico)
bin/ara448 help
```

No `scan`, pastas `node_modules`, `.git`, `dist`, `build`, `coverage`,
`__pycache__`, `.venv` e ocultas são ignoradas, e arquivos acima de
2 MiB são pulados. Códigos de saída do `scan`: **0** com saúde do
recife de 70 ou mais, **1** abaixo de 70 (o exemplo sai 1, com 62,9),
**2** para uso incorreto ou pasta ilegível — dá para usar em CI local
ou hook de pré-commit.

Também há `make test`, `make demo`, `make grafico` e `make serve`.

## Interface e API local

`bin/ara448 serve` sobe o recife em `http://127.0.0.1:4480`: corais
ramificados por módulo (vivo = documentado, branqueado = sem doc),
peixes, bolhas, fichas dos módulos e o caderno de bordo com os
achados. Dá para colar um arquivo JS/TS/Python e mergulhar nele; o
código vai só até o servidor local e não é gravado em disco.

| Rota | Método | Resposta |
|---|---|---|
| `/` | GET | a página do recife (HTML) |
| `/api/saude` | GET | `{"ok": true, "servico": "ara448-coral", …}` |
| `/api/demo` | GET | relatório JSON do exemplo |
| `/api/scan` | POST | relatório JSON de `{"arquivos": [{"nome": "a.ts", "conteudo": "…"}]}` |

Erros sempre em JSON (`{"erro": "…"}`): **400** para pedido inválido
(JSON quebrado, lista vazia, extensão não suportada, corpo acima de
1 MiB ou mais de 200 arquivos), **404** para rota desconhecida e
**405** para método errado em rota conhecida (com cabeçalho `Allow`).

## Privacidade

- 100% local: o servidor escuta **só em 127.0.0.1**, a CLI não abre
  conexão nenhuma e não há conta, telemetria nem serviço externo.
- O código analisado (pasta do `scan` ou texto colado na interface)
  nunca sai da máquina e não é gravado em disco pelo Coral.
- Zero dependências: só a biblioteca padrão do Node.

## Limitações honestas

- É análise **léxica**, não um parser completo. Strings são mascaradas
  para `//` ou `#` dentro de texto não virar comentário, mas expressões
  regulares com `//`, templates com interpolação complexa e JSX muito
  aninhado podem enganar o scanner.
- “Função pública” em JS/TS é o que é exportado (função, arrow, classe
  e métodos públicos dela, `exports.nome`); métodos definidos via
  protótipo, `Object.assign` ou reexportações (`export { f } from …`)
  não são contados. Em Python, `def`/`class` com indentação de até
  4 espaços e nome sem `_` inicial; funções aninhadas nesse nível
  contam como públicas.
- A classificação útil/ruído/obsoleto é heurística por palavras e
  padrões: ela aponta candidatos para revisão humana, não sentenças.
  Um comentário longo e inútil passa como útil; uma referência morta
  só é detectada no formato `nome()`.
- Doc que só repete o nome da função com mais de 12 caracteres conta
  como documentação; qualidade de verdade continua sendo revisão
  humana.

## Estrutura

```
ara448/
├── bin/ara448            lançador (sh → node src/main.ts)
├── src/
│   ├── analisador.ts     scanner, classificação e as contas do recife
│   ├── exemplo.ts        recife de demonstração embutido
│   ├── grafico.ts        SVG determinístico dos módulos
│   ├── pagina.ts         a interface-recife (HTML/CSS/JS, sem CDN)
│   ├── servidor.ts       HTTP local e API JSON (200/400/404/405)
│   └── main.ts           CLI: demo, scan, serve, grafico, help
├── exemplo/              mare.ts, ancora.ts, farol.py (iguais ao embutido)
├── tests/                analisador, servidor e CLI (node --test)
├── tools/gerar_assets.py print.png e demo.gif com PIL (820×460)
├── assets/               demo.gif, print.png, grafico.svg, logo.svg
├── Makefile              build, test, demo, grafico, serve, clean
└── .github/workflows/    CI em ubuntu-24.04 com Node 22
```

## Testes

```sh
node --test tests/*.test.ts   # ou: make test
```

Os testes conferem os valores-âncora do exemplo (61,5% de cobertura,
60,0% de densidade útil, saúde 62,9, profundidade 12,3 m, 11 achados),
a igualdade byte a byte entre o exemplo embutido e `exemplo/`, o
`grafico` contra `assets/grafico.svg`, a API (200/400/404/405) e os
códigos de saída da CLI.

## Licença

MIT © 2026 allyxzs. Veja [LICENSE](LICENSE).
