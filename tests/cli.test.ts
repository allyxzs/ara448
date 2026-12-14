// Testes da CLI: demo/scan/grafico/help e códigos de saída.
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), "..");
const BIN = join(RAIZ, "bin", "ara448");

function rodar(args: string[]): { status: number; stdout: string; stderr: string } {
  const resultado = spawnSync(BIN, args, { encoding: "utf-8", cwd: RAIZ });
  return {
    status: resultado.status ?? -1,
    stdout: resultado.stdout,
    stderr: resultado.stderr,
  };
}

test("help e --version", () => {
  const ajuda = rodar(["help"]);
  assert.equal(ajuda.status, 0);
  assert.match(ajuda.stdout, /Documentação viva, ou branqueada/);
  assert.match(ajuda.stdout, /127\.0\.0\.1:4480/);
  const versao = rodar(["--version"]);
  assert.equal(versao.status, 0);
  assert.match(versao.stdout, /ara448-coral 1\.0\.0/);
});

test("demo traz as âncoras e sai 0", () => {
  const demo = rodar(["demo"]);
  assert.equal(demo.status, 0);
  assert.match(demo.stdout, /cobertura 61,5%/);
  assert.match(demo.stdout, /densidade útil 60,0%/);
  assert.match(demo.stdout, /Saúde do recife: 62,9\/100/);
  assert.match(demo.stdout, /profundidade da placa: 12,3 m/);
  assert.match(demo.stdout, /Achados \(11\)/);
});

test("demo --json é JSON válido com as âncoras", () => {
  const demo = rodar(["demo", "--json"]);
  assert.equal(demo.status, 0);
  const relatorio = JSON.parse(demo.stdout);
  assert.equal(relatorio.cobertura, 61.5);
  assert.equal(relatorio.totais.funcoes, 13);
});

test("scan do exemplo sai 1 (saúde abaixo de 70)", () => {
  const scan = rodar(["scan", "exemplo"]);
  assert.equal(scan.status, 1);
  assert.match(scan.stdout, /mare\.ts/);
});

test("scan de pasta saudável sai 0; pasta inexistente sai 2", () => {
  const pasta = mkdtempSync(join(tmpdir(), "ara448-"));
  try {
    writeFileSync(
      join(pasta, "bom.ts"),
      "/** Soma porque o caixa precisa fechar o dia. */\n" +
        "export function somar(a: number, b: number) { return a + b; }\n",
    );
    writeFileSync(join(pasta, "ignorar.md"), "# não é código\n");
    const scan = rodar(["scan", pasta]);
    assert.equal(scan.status, 0, scan.stdout + scan.stderr);
    assert.match(scan.stdout, /cobertura 100,0%/);
  } finally {
    rmSync(pasta, { recursive: true, force: true });
  }
  assert.equal(rodar(["scan", join(pasta, "sumiu")]).status, 2);
  assert.equal(rodar(["scan"]).status, 2);
  assert.equal(rodar(["mergulhar"]).status, 2);
});

test("grafico é determinístico e igual a assets/grafico.svg", () => {
  const um = execFileSync(BIN, ["grafico"], { encoding: "utf-8", cwd: RAIZ });
  const dois = execFileSync(BIN, ["grafico"], { encoding: "utf-8", cwd: RAIZ });
  assert.equal(um, dois);
  assert.match(um, /<svg/);
  assert.match(um, /prof\. 12,3 m/);
  const emDisco = readFileSync(join(RAIZ, "assets", "grafico.svg"), "utf-8");
  assert.equal(emDisco, um);
});
