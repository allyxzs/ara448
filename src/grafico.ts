// grafico.ts — SVG determinístico do recife de exemplo.
// Gerado só dos números do relatório: mesma entrada, mesmo byte.

import { analisarArquivos, formatarNumero } from "./analisador.ts";
import { FONTES_EXEMPLO } from "./exemplo.ts";

function escapar(texto: string): string {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// Ramo de coral recursivo e determinístico (sem aleatoriedade).
function ramo(
  x: number,
  y: number,
  angulo: number,
  comprimento: number,
  nivel: number,
  cor: string,
  linhas: string[],
): void {
  if (nivel === 0 || comprimento < 4) {
    linhas.push(
      `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${cor}"/>`,
    );
    return;
  }
  const x2 = x + Math.cos(angulo) * comprimento;
  const y2 = y + Math.sin(angulo) * comprimento;
  linhas.push(
    `<line x1="${x.toFixed(1)}" y1="${y.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${cor}" stroke-width="${(nivel * 1.7).toFixed(1)}" stroke-linecap="round"/>`,
  );
  ramo(x2, y2, angulo - 0.42, comprimento * 0.72, nivel - 1, cor, linhas);
  ramo(x2, y2, angulo + 0.38, comprimento * 0.68, nivel - 1, cor, linhas);
}

const CORES_VIVAS = ["#ff6b5e", "#ff9e57", "#c86dd7", "#2ec4a6", "#f7c948"];

export function gerarGrafico(): string {
  const relatorio = analisarArquivos(FONTES_EXEMPLO);
  const largura = 820;
  const altura = 460;
  const partes: string[] = [];
  partes.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${largura}" height="${altura}" viewBox="0 0 ${largura} ${altura}" role="img" aria-label="Recife do exemplo: cobertura de documentação por módulo">`,
  );
  partes.push(
    `<defs><linearGradient id="agua" x1="0" y1="0" x2="0" y2="1">` +
      `<stop offset="0" stop-color="#7fd4e8"/><stop offset="0.55" stop-color="#1d7fa8"/>` +
      `<stop offset="1" stop-color="#0b4a6e"/></linearGradient></defs>`,
  );
  partes.push(`<rect width="${largura}" height="${altura}" fill="url(#agua)"/>`);
  // Raios de sol atravessando a água.
  for (let i = 0; i < 5; i++) {
    const x = 90 + i * 160;
    partes.push(
      `<polygon points="${x},0 ${x + 46},0 ${x + 120},${altura} ${x + 30},${altura}" fill="#ffffff" opacity="0.07"/>`,
    );
  }
  // Areia.
  partes.push(
    `<path d="M0,408 Q180,388 360,404 T820,398 L820,460 L0,460 Z" fill="#e8d9a8"/>`,
  );
  partes.push(
    `<text x="36" y="52" font-family="Georgia, serif" font-size="30" fill="#ffffff">ARA 448 · Coral</text>`,
  );
  partes.push(
    `<text x="36" y="80" font-family="system-ui, sans-serif" font-size="15" fill="#dff6ff">Cobertura de documentação por módulo — vivo é documentado, branqueado é sem doc</text>`,
  );

  const baseY = 408;
  relatorio.modulos.forEach((modulo, indice) => {
    const centroX = 150 + indice * 260;
    modulo.funcoes.forEach((funcao, ordem) => {
      const deslocamento = (ordem - (modulo.funcoes.length - 1) / 2) * 34;
      const cor = funcao.documentada
        ? CORES_VIVAS[(indice * 2 + ordem) % CORES_VIVAS.length]
        : "#e9e4d8";
      const linhas: string[] = [];
      ramo(
        centroX + deslocamento,
        baseY,
        -Math.PI / 2 + deslocamento / 220,
        funcao.documentada ? 52 : 40,
        4,
        cor,
        linhas,
      );
      partes.push(...linhas);
    });
    partes.push(
      `<text x="${centroX}" y="${baseY + 30}" text-anchor="middle" font-family="ui-monospace, monospace" font-size="15" fill="#12303f">${escapar(modulo.nome)}</text>`,
    );
    partes.push(
      `<text x="${centroX}" y="${baseY + 50}" text-anchor="middle" font-family="system-ui, sans-serif" font-size="14" fill="#12303f">${modulo.documentadas}/${modulo.funcoes.length} · ${formatarNumero(modulo.cobertura)}%</text>`,
    );
  });

  // Placa de mergulho.
  partes.push(
    `<g transform="rotate(-3 690 120)"><rect x="612" y="96" width="168" height="92" rx="8" fill="#8a5a33" stroke="#5f3c1f" stroke-width="4"/>` +
      `<text x="696" y="124" text-anchor="middle" font-family="Georgia, serif" font-size="15" fill="#ffe9c4">MERGULHO</text>` +
      `<text x="696" y="150" text-anchor="middle" font-family="ui-monospace, monospace" font-size="19" fill="#ffffff">prof. ${formatarNumero(relatorio.profundidade)} m</text>` +
      `<text x="696" y="174" text-anchor="middle" font-family="system-ui, sans-serif" font-size="13" fill="#ffe9c4">cobertura ${formatarNumero(relatorio.cobertura)}%</text></g>`,
  );
  // Bolhas.
  const bolhas: Array<[number, number, number]> = [
    [96, 150, 6],
    [118, 110, 4],
    [560, 180, 5],
    [584, 138, 3.5],
    [748, 262, 5],
    [70, 262, 4],
  ];
  for (const [cx, cy, r] of bolhas) {
    partes.push(
      `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="#ffffff" stroke-opacity="0.75" stroke-width="1.6"/>`,
    );
  }
  partes.push("</svg>");
  return partes.join("\n") + "\n";
}
