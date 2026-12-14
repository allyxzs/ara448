// main.ts — CLI do ARA 448 Coral.
//
//   bin/ara448 demo             analisa o recife de exemplo embutido
//   bin/ara448 scan <pasta>     analisa os .ts/.js/.py de uma pasta
//   bin/ara448 serve [porta]    interface web em 127.0.0.1:4480
//   bin/ara448 grafico          imprime o SVG determinístico
//   bin/ara448 help             esta ajuda
//
// Tudo local: nenhum arquivo sai da máquina.

import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import {
  analisarArquivos,
  extensaoSuportada,
  formatarNumero,
} from "./analisador.ts";
import type { ArquivoFonte, Relatorio } from "./analisador.ts";
import { FONTES_EXEMPLO } from "./exemplo.ts";
import { gerarGrafico } from "./grafico.ts";
import { servir, PORTA_PADRAO } from "./servidor.ts";

export const VERSAO = "1.0.0";
const PASTAS_IGNORADAS = new Set([
  "node_modules",
  ".git",
  "dist",
  "build",
  "coverage",
  "__pycache__",
  ".venv",
  "venv",
]);
const LIMITE_ARQUIVO = 2 * 1024 * 1024;

const AJUDA = `ARA 448 · Coral ${VERSAO}
Documentação viva, ou branqueada.

Análise local de comentários e documentação inline (TypeScript no
Node 22+, zero dependências): cobertura de JSDoc/docstring por função
pública, TODO explícito e disfarçado, comentário obsoleto, código
comentado, ruído e densidade útil. Nada é enviado a serviço nenhum.

Uso:
  bin/ara448 demo              analisa o recife de exemplo embutido
  bin/ara448 demo --json       o mesmo, em JSON
  bin/ara448 scan <pasta>      analisa os .ts/.tsx/.js/.jsx/.mjs/.cjs/.py
                               da pasta (recursivo; aceita um arquivo)
  bin/ara448 scan <pasta> --json
                               o mesmo, em JSON
  bin/ara448 serve [porta]     interface web em http://127.0.0.1:${PORTA_PADRAO}
  bin/ara448 grafico           imprime assets/grafico.svg (determinístico)
  bin/ara448 help              esta ajuda
  bin/ara448 --version         versão

Códigos de saída do scan: 0 com saúde do recife de 70 ou mais,
1 abaixo de 70, 2 uso incorreto ou pasta ilegível.
`;

export function coletarFontes(caminho: string): ArquivoFonte[] {
  const raiz = resolve(caminho);
  const fontes: ArquivoFonte[] = [];
  const info = statSync(raiz);
  if (info.isFile()) {
    if (!extensaoSuportada(raiz)) {
      throw new Error(`extensão não suportada: ${caminho}`);
    }
    fontes.push({
      nome: caminho.split("/").pop() ?? caminho,
      conteudo: readFileSync(raiz, "utf-8"),
    });
    return fontes;
  }
  function varrer(dir: string): void {
    const entradas = readdirSync(dir, { withFileTypes: true }).sort((a, b) =>
      a.name.localeCompare(b.name),
    );
    for (const entrada of entradas) {
      const filho = join(dir, entrada.name);
      if (entrada.isDirectory()) {
        if (!PASTAS_IGNORADAS.has(entrada.name) && !entrada.name.startsWith(".")) {
          varrer(filho);
        }
      } else if (entrada.isFile() && extensaoSuportada(entrada.name)) {
        if (statSync(filho).size <= LIMITE_ARQUIVO) {
          fontes.push({
            nome: relative(raiz, filho).split("\\").join("/"),
            conteudo: readFileSync(filho, "utf-8"),
          });
        }
      }
    }
  }
  varrer(raiz);
  return fontes;
}

export function formatarRelatorio(relatorio: Relatorio, titulo: string): string {
  const linhas: string[] = [];
  linhas.push(titulo);
  linhas.push("=".repeat(titulo.length));
  linhas.push(
    `Arquivos: ${relatorio.totais.arquivos} (${relatorio.arquivos.join(", ")})`,
  );
  linhas.push(
    `Funções públicas: ${relatorio.totais.funcoes}, documentadas: ` +
      `${relatorio.totais.documentadas} — cobertura ${formatarNumero(relatorio.cobertura)}%`,
  );
  linhas.push(
    `Comentários: ${relatorio.totais.comentarios} (úteis ${relatorio.totais.uteis}, ` +
      `neutros ${relatorio.totais.neutros}, ruído ${relatorio.totais.ruidos}, ` +
      `TODO ${relatorio.totais.todos}, obsoletos ${relatorio.totais.obsoletos}) — ` +
      `densidade útil ${formatarNumero(relatorio.densidadeUtil)}%`,
  );
  linhas.push(
    `Saúde do recife: ${formatarNumero(relatorio.saude)}/100 · ` +
      `profundidade da placa: ${formatarNumero(relatorio.profundidade)} m`,
  );
  linhas.push("");
  linhas.push("Por módulo:");
  for (const modulo of relatorio.modulos) {
    linhas.push(
      `  ${modulo.nome} (${modulo.linguagem}): ${modulo.documentadas}/` +
        `${modulo.funcoes.length} documentadas (${formatarNumero(modulo.cobertura)}%), ` +
        `densidade útil ${formatarNumero(modulo.densidadeUtil)}%, ` +
        `saúde ${formatarNumero(modulo.saude)}`,
    );
    for (const funcao of modulo.funcoes) {
      linhas.push(
        `    ${funcao.documentada ? "● viva     " : "○ branqueada"} ` +
          `${funcao.nome} (linha ${funcao.linha})`,
      );
    }
  }
  linhas.push("");
  if (relatorio.achados.length === 0) {
    linhas.push("Achados: nenhum. Recife saudável.");
  } else {
    linhas.push(`Achados (${relatorio.achados.length}):`);
    for (const achado of relatorio.achados) {
      linhas.push(
        `  [${achado.tipo}] ${achado.arquivo}:${achado.linha} — ${achado.mensagem}`,
      );
      if (achado.trecho && achado.tipo !== "sem-doc") {
        linhas.push(`      “${achado.trecho}”`);
      }
    }
  }
  return linhas.join("\n") + "\n";
}

export function executar(argv: string[]): number {
  const [comando, ...resto] = argv;
  const querJson = resto.includes("--json");
  const posicionais = resto.filter((arg) => arg !== "--json");

  switch (comando) {
    case undefined:
    case "help":
    case "--help":
    case "-h":
      process.stdout.write(AJUDA);
      return 0;
    case "--version":
    case "-v":
    case "version":
      process.stdout.write(`ara448-coral ${VERSAO}\n`);
      return 0;
    case "demo": {
      if (posicionais.length > 0) {
        process.stderr.write("uso: bin/ara448 demo [--json]\n");
        return 2;
      }
      const relatorio = analisarArquivos(FONTES_EXEMPLO);
      process.stdout.write(
        querJson
          ? JSON.stringify(relatorio, null, 2) + "\n"
          : formatarRelatorio(relatorio, "ARA 448 · Coral — recife de exemplo"),
      );
      return 0;
    }
    case "scan": {
      if (posicionais.length !== 1) {
        process.stderr.write("uso: bin/ara448 scan <pasta|arquivo> [--json]\n");
        return 2;
      }
      let fontes: ArquivoFonte[];
      try {
        fontes = coletarFontes(posicionais[0]);
      } catch (erro) {
        process.stderr.write(
          `não consegui ler ${posicionais[0]}: ${(erro as Error).message}\n`,
        );
        return 2;
      }
      if (fontes.length === 0) {
        process.stderr.write(
          `nenhum arquivo .ts/.js/.py encontrado em ${posicionais[0]}\n`,
        );
        return 2;
      }
      const relatorio = analisarArquivos(fontes);
      process.stdout.write(
        querJson
          ? JSON.stringify(relatorio, null, 2) + "\n"
          : formatarRelatorio(relatorio, `ARA 448 · Coral — ${posicionais[0]}`),
      );
      return relatorio.saude >= 70 ? 0 : 1;
    }
    case "serve": {
      if (posicionais.length > 1) {
        process.stderr.write("uso: bin/ara448 serve [porta]\n");
        return 2;
      }
      const porta =
        posicionais.length === 1 ? Number(posicionais[0]) : PORTA_PADRAO;
      if (!Number.isInteger(porta) || porta < 0 || porta > 65535) {
        process.stderr.write(`porta inválida: ${posicionais[0]}\n`);
        return 2;
      }
      servir(porta);
      return 0;
    }
    case "grafico": {
      if (posicionais.length > 0) {
        process.stderr.write("uso: bin/ara448 grafico\n");
        return 2;
      }
      process.stdout.write(gerarGrafico());
      return 0;
    }
    default:
      process.stderr.write(`comando desconhecido: ${comando}\n\n${AJUDA}`);
      return 2;
  }
}

const executadoDireto =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
if (executadoDireto) {
  process.exitCode = executar(process.argv.slice(2));
}
