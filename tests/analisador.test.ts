// Testes do analisador, incluindo os valores-âncora do exemplo.
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import {
  analisarArquivo,
  analisarArquivos,
  extensaoSuportada,
  linguagemDe,
} from "../src/analisador.ts";
import { FONTES_EXEMPLO } from "../src/exemplo.ts";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");

test("valores-âncora do recife de exemplo", () => {
  const relatorio = analisarArquivos(FONTES_EXEMPLO);
  assert.equal(relatorio.totais.arquivos, 3);
  assert.equal(relatorio.totais.funcoes, 13);
  assert.equal(relatorio.totais.documentadas, 8);
  assert.equal(relatorio.cobertura, 61.5);
  assert.equal(relatorio.totais.comentarios, 15);
  assert.equal(relatorio.totais.uteis, 9);
  assert.equal(relatorio.densidadeUtil, 60);
  assert.equal(relatorio.totais.todos, 2);
  assert.equal(relatorio.totais.obsoletos, 2);
  assert.equal(relatorio.totais.ruidos, 2);
  assert.equal(relatorio.totais.achados, 11);
  assert.equal(relatorio.saude, 62.9);
  assert.equal(relatorio.profundidade, 12.3);
});

test("âncoras por módulo", () => {
  const relatorio = analisarArquivos(FONTES_EXEMPLO);
  const porNome = new Map(relatorio.modulos.map((m) => [m.nome, m]));
  assert.equal(porNome.get("mare.ts")?.cobertura, 50);
  assert.equal(porNome.get("mare.ts")?.saude, 52);
  assert.equal(porNome.get("ancora.ts")?.cobertura, 75);
  assert.equal(porNome.get("ancora.ts")?.saude, 69);
  assert.equal(porNome.get("farol.py")?.cobertura, 60);
  assert.equal(porNome.get("farol.py")?.densidadeUtil, 80);
  assert.equal(porNome.get("farol.py")?.saude, 68);
});

test("exemplo embutido é byte a byte igual aos arquivos de exemplo/", () => {
  for (const fonte of FONTES_EXEMPLO) {
    const emDisco = readFileSync(join(RAIZ, "exemplo", fonte.nome), "utf-8");
    assert.equal(emDisco, fonte.conteudo, fonte.nome);
  }
});

test("JSDoc colado documenta; função sem JSDoc branqueia", () => {
  const { modulo, achados } = analisarArquivo({
    nome: "a.ts",
    conteudo:
      "/** Soma porque o caixa precisa fechar. */\n" +
      "export function somar(a: number, b: number) { return a + b; }\n" +
      "export function subtrair(a: number, b: number) { return a - b; }\n" +
      "function interna() { return 1; }\n",
  });
  assert.equal(modulo.funcoes.length, 2);
  assert.equal(modulo.documentadas, 1);
  assert.equal(modulo.cobertura, 50);
  assert.deepEqual(
    achados.map((a) => a.tipo),
    ["sem-doc"],
  );
});

test("arrow exportada e método público de classe exportada contam", () => {
  const { modulo } = analisarArquivo({
    nome: "b.ts",
    conteudo:
      "/** Dobra o valor para a prévia do gráfico. */\n" +
      "export const dobrar = (n: number): number => n * 2;\n" +
      "/** Um barco com nome e calado em metros. */\n" +
      "export class Barco {\n" +
      "  /** Calado atual, porque a barra do porto é rasa. */\n" +
      "  calado(): number { return 1.2; }\n" +
      "  private segredo(): number { return 0; }\n" +
      "  nome(): string { return 'x'; }\n" +
      "}\n",
  });
  assert.deepEqual(
    modulo.funcoes.map((f) => [f.nome, f.documentada]),
    [
      ["dobrar", true],
      ["Barco", true],
      ["calado", true],
      ["nome", false],
    ],
  );
});

test("docstring Python documenta; _privada não é pública", () => {
  const { modulo } = analisarArquivo({
    nome: "c.py",
    conteudo:
      "def publica():\n" +
      '    """Faz a coisa pública, porque alguém precisa."""\n' +
      "    return 1\n\n" +
      "def _privada():\n" +
      "    return 2\n\n" +
      "def pelada():\n" +
      "    return 3\n",
  });
  assert.deepEqual(
    modulo.funcoes.map((f) => [f.nome, f.documentada]),
    [
      ["publica", true],
      ["pelada", false],
    ],
  );
});

test("TODO disfarçado sem a palavra TODO é pescado", () => {
  const { achados, comentarios } = analisarArquivo({
    nome: "d.ts",
    conteudo:
      "export function f() {\n" +
      "  // por enquanto usa o valor fixo da tabela\n" +
      "  // gambiarra até o serviço novo chegar\n" +
      "  return 1;\n}\n",
  });
  assert.equal(comentarios.filter((c) => c.categoria === "todo").length, 2);
  assert.equal(
    achados.filter((a) => a.tipo === "todo-disfarcado").length,
    2,
  );
});

test("referência morta e código comentado são obsoletos", () => {
  const { achados } = analisarArquivo({
    nome: "e.ts",
    conteudo:
      "/** Função atual, porque a antiga saiu. */\n" +
      "export function atual() {\n" +
      "  // chama calcularAntigo() antes de salvar\n" +
      "  // return atual() * 2;\n" +
      "  return 1;\n}\n",
  });
  assert.deepEqual(
    achados.map((a) => a.tipo).sort(),
    ["codigo-comentado", "comentario-obsoleto"],
  );
});

test("separador e obviedade são ruído; explicação é útil", () => {
  const { comentarios } = analisarArquivo({
    nome: "f.ts",
    conteudo:
      "// --------------------------\n" +
      "// incrementa o contador\n" +
      "// porque o porto fecha às 18h, nunca agendar depois disso\n" +
      "export const x = 1;\n",
  });
  assert.deepEqual(
    comentarios.map((c) => c.categoria),
    ["ruido", "ruido", "util"],
  );
});

test("doc vazia não documenta ninguém", () => {
  const { modulo, achados } = analisarArquivo({
    nome: "g.ts",
    conteudo: "/** ok */\nexport function f() { return 1; }\n",
  });
  assert.equal(modulo.documentadas, 0);
  assert.ok(achados.some((a) => a.tipo === "doc-vazia"));
  assert.ok(achados.some((a) => a.tipo === "sem-doc"));
});

test("// dentro de string não vira comentário", () => {
  const { comentarios } = analisarArquivo({
    nome: "h.ts",
    conteudo:
      'export const url = "http://127.0.0.1:4480"; // endereço local\n',
  });
  assert.equal(comentarios.length, 1);
  assert.equal(comentarios[0].texto, "endereço local");
});

test("# dentro de string Python não vira comentário", () => {
  const { comentarios } = analisarArquivo({
    nome: "i.py",
    conteudo: 'cor = "#ff6b5e"  # coral vivo\n',
  });
  assert.equal(comentarios.length, 1);
  assert.equal(comentarios[0].texto, "coral vivo");
});

test("diretiva de ferramenta é neutra, não ruído", () => {
  const { comentarios } = analisarArquivo({
    nome: "j.ts",
    conteudo: "// eslint-disable-next-line no-console\nconsole.log(1);\n",
  });
  assert.equal(comentarios[0].categoria, "neutro");
});

test("arquivo sem funções públicas tem cobertura 100 (vácuo)", () => {
  const { modulo } = analisarArquivo({
    nome: "k.ts",
    conteudo: "const interno = 1;\n",
  });
  assert.equal(modulo.funcoes.length, 0);
  assert.equal(modulo.cobertura, 100);
});

test("linguagens e extensões", () => {
  assert.equal(linguagemDe("x.ts"), "TypeScript");
  assert.equal(linguagemDe("x.py"), "Python");
  assert.equal(linguagemDe("x.mjs"), "JavaScript");
  assert.ok(extensaoSuportada("x.tsx"));
  assert.ok(!extensaoSuportada("x.rs"));
  assert.ok(!extensaoSuportada("README.md"));
});

test("determinismo: mesma entrada, mesmo relatório", () => {
  const a = analisarArquivos(FONTES_EXEMPLO);
  const b = analisarArquivos([...FONTES_EXEMPLO].reverse());
  assert.deepEqual(a, b);
});
