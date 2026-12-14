// Testes do servidor local e da API JSON (200/400/404/405).
import assert from "node:assert/strict";
import type { AddressInfo } from "node:net";
import test from "node:test";
import { criarServidor } from "../src/servidor.ts";

async function comServidor(
  fn: (base: string) => Promise<void>,
): Promise<void> {
  const servidor = criarServidor();
  await new Promise<void>((resolve) =>
    servidor.listen(0, "127.0.0.1", resolve),
  );
  const porta = (servidor.address() as AddressInfo).port;
  try {
    await fn(`http://127.0.0.1:${porta}`);
  } finally {
    await new Promise<void>((resolve) => servidor.close(() => resolve()));
  }
}

test("GET / entrega o recife em HTML", async () => {
  await comServidor(async (base) => {
    const resposta = await fetch(`${base}/`);
    assert.equal(resposta.status, 200);
    const html = await resposta.text();
    assert.match(html, /448/);
    assert.match(html, /Coral/);
    assert.match(html, /MERGULHO/);
    assert.doesNotMatch(html, /https?:\/\/(?!127\.0\.0\.1)/);
  });
});

test("GET /api/saude e /api/demo respondem 200 com as âncoras", async () => {
  await comServidor(async (base) => {
    const saude = await fetch(`${base}/api/saude`);
    assert.equal(saude.status, 200);
    assert.equal((await saude.json()).ok, true);

    const demo = await fetch(`${base}/api/demo`);
    assert.equal(demo.status, 200);
    const relatorio = await demo.json();
    assert.equal(relatorio.cobertura, 61.5);
    assert.equal(relatorio.saude, 62.9);
    assert.equal(relatorio.profundidade, 12.3);
    assert.equal(relatorio.totais.achados, 11);
  });
});

test("POST /api/scan analisa código enviado", async () => {
  await comServidor(async (base) => {
    const resposta = await fetch(`${base}/api/scan`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        arquivos: [
          {
            nome: "meu.ts",
            conteudo:
              "/** Soma porque o caixa fecha o dia. */\n" +
              "export function somar(a: number, b: number) { return a + b; }\n" +
              "export function subtrair(a: number, b: number) { return a - b; }\n",
          },
        ],
      }),
    });
    assert.equal(resposta.status, 200);
    const relatorio = await resposta.json();
    assert.equal(relatorio.totais.funcoes, 2);
    assert.equal(relatorio.cobertura, 50);
  });
});

test("POST /api/scan inválido responde 400 em JSON", async () => {
  await comServidor(async (base) => {
    const casos = [
      "não é json",
      JSON.stringify({}),
      JSON.stringify({ arquivos: [] }),
      JSON.stringify({ arquivos: [{ nome: "x.rs", conteudo: "" }] }),
      JSON.stringify({ arquivos: [{ nome: "x.ts" }] }),
      JSON.stringify({ arquivos: [{ conteudo: "" }] }),
    ];
    for (const corpo of casos) {
      const resposta = await fetch(`${base}/api/scan`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: corpo,
      });
      assert.equal(resposta.status, 400, corpo);
      assert.equal(typeof (await resposta.json()).erro, "string");
    }
  });
});

test("rota desconhecida é 404 e método errado é 405", async () => {
  await comServidor(async (base) => {
    const naoAchou = await fetch(`${base}/api/inexistente`);
    assert.equal(naoAchou.status, 404);
    assert.equal(typeof (await naoAchou.json()).erro, "string");

    const metodoErrado = await fetch(`${base}/api/scan`);
    assert.equal(metodoErrado.status, 405);
    assert.equal(metodoErrado.headers.get("allow"), "POST");

    const postDemo = await fetch(`${base}/api/demo`, { method: "POST" });
    assert.equal(postDemo.status, 405);

    const postRaiz = await fetch(`${base}/`, { method: "POST" });
    assert.equal(postRaiz.status, 405);
  });
});
