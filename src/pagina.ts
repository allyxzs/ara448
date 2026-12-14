// pagina.ts — o recife em si: corais ramificados por módulo (documentado
// é vivo e colorido, sem doc é branqueado), peixes, bolhas e a placa de
// mergulho cuja profundidade é a cobertura. Fontes do sistema, sem CDN,
// sem imagem externa: tudo desenhado aqui.

export const PAGINA = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>ARA 448 · Coral — documentação viva, ou branqueada</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0; color: #0d2f42;
    font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
    background: linear-gradient(180deg, #8fd8ec 0%, #2a93bd 34%, #11648c 68%, #0a4767 100%);
    min-height: 100vh;
  }
  .superficie {
    height: 26px;
    background: repeating-radial-gradient(circle at 18px -6px, rgba(255,255,255,.95) 0 12px, rgba(255,255,255,0) 13px);
    background-size: 44px 26px;
  }
  header { max-width: 1080px; margin: 0 auto; padding: 6px 22px 0; position: relative; }
  h1 {
    font-family: Georgia, "Times New Roman", serif; font-weight: 700;
    font-size: clamp(34px, 6vw, 58px); margin: 8px 0 2px; color: #ffffff;
    text-shadow: 0 2px 14px rgba(4,54,80,.55); letter-spacing: .5px;
  }
  h1 .numero { color: #ffe3a3; }
  .slogan { font-family: Georgia, serif; font-style: italic; font-size: clamp(17px,2.6vw,23px); color: #eaf9ff; margin: 0 0 4px; }
  .explica { color: #d9f3fd; max-width: 640px; line-height: 1.5; margin: 6px 0 0; font-size: 15px; }
  .placa {
    position: absolute; right: 22px; top: 18px; width: 212px; transform: rotate(-3deg);
    background: linear-gradient(180deg, #9a683c, #7d5127);
    border: 4px solid #5f3c1f; border-radius: 10px; padding: 12px 14px 10px;
    color: #ffe9c4; box-shadow: 0 10px 22px rgba(3,40,60,.45);
  }
  .placa::before, .placa::after {
    content: ""; position: absolute; top: -34px; width: 3px; height: 34px;
    background: repeating-linear-gradient(180deg, #d8c9a3 0 5px, #a08c5f 5px 10px);
  }
  .placa::before { left: 26px; } .placa::after { right: 26px; }
  .placa h2 { margin: 0; font-family: Georgia, serif; font-size: 15px; letter-spacing: 3px; text-align: center; }
  .placa .prof { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 30px; color: #fff; text-align: center; margin: 4px 0 2px; }
  .placa dl { margin: 6px 0 0; font-size: 12.5px; line-height: 1.65; }
  .placa dt { float: left; clear: left; opacity: .85; }
  .placa dd { margin: 0; text-align: right; font-family: ui-monospace, monospace; }
  main { max-width: 1080px; margin: 0 auto; padding: 10px 22px 0; position: relative; }
  .recife-caixa { position: relative; }
  #recife { width: 100%; height: auto; display: block; }
  .bolhas span {
    position: absolute; bottom: 30px; border: 1.6px solid rgba(255,255,255,.8);
    border-radius: 50%; animation: sobe linear infinite; pointer-events: none;
  }
  @keyframes sobe {
    0% { transform: translate(0,0); opacity: 0; }
    12% { opacity: .9; }
    100% { transform: translate(14px,-340px); opacity: 0; }
  }
  .peixe { animation: nada ease-in-out infinite alternate; }
  @keyframes nada { from { transform: translateX(0) translateY(0); } to { transform: translateX(46px) translateY(-10px); } }
  .legenda { display: flex; flex-wrap: wrap; gap: 8px 22px; color: #eaf9ff; font-size: 13.5px; padding: 2px 4px 14px; }
  .legenda i { display: inline-block; width: 22px; height: 8px; border-radius: 4px; margin-right: 7px; vertical-align: middle; }
  .caderno {
    background: #fdf6df; border-radius: 6px; padding: 22px 26px 18px; margin: 8px 0 22px;
    box-shadow: 0 14px 30px rgba(3,40,60,.4);
    background-image: repeating-linear-gradient(180deg, transparent 0 27px, rgba(70,130,170,.22) 27px 28px);
    background-position: 0 14px;
  }
  .caderno h2 { font-family: Georgia, serif; margin: 0 0 4px; font-size: 24px; color: #274b5e; }
  .caderno .sub { margin: 0 0 12px; color: #5b7482; font-size: 14px; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  th { text-align: left; font-family: Georgia, serif; color: #274b5e; border-bottom: 2px solid #b8cdd6; padding: 6px 8px; }
  td { padding: 7px 8px; border-bottom: 1px solid rgba(70,130,170,.25); vertical-align: top; line-height: 1.45; }
  td.local { font-family: ui-monospace, monospace; font-size: 12.5px; white-space: nowrap; }
  .selo { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 650; white-space: nowrap; }
  .selo-sem-doc { background: #eee7d6; color: #6d5c33; border: 1px solid #cbbd93; }
  .selo-todo-disfarcado { background: #ffe1b8; color: #7a4a08; border: 1px solid #e5b26a; }
  .selo-comentario-obsoleto, .selo-codigo-comentado { background: #ffd9d2; color: #7c2718; border: 1px solid #e79a8b; }
  .selo-ruido, .selo-doc-vazia { background: #dde8ec; color: #41565f; border: 1px solid #a9bfc8; }
  .modulos { display: grid; grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); gap: 16px; margin: 0 0 22px; }
  .ficha {
    background: #fffdf4; border-radius: 6px; padding: 16px 18px 12px; position: relative;
    box-shadow: 0 10px 22px rgba(3,40,60,.35); transform: rotate(-.6deg);
  }
  .ficha:nth-child(even) { transform: rotate(.7deg); }
  .ficha::before {
    content: ""; position: absolute; top: -9px; left: 50%; width: 86px; height: 20px;
    transform: translateX(-50%) rotate(-2deg); background: rgba(247,220,150,.75);
    border-left: 1px dashed rgba(120,90,40,.4); border-right: 1px dashed rgba(120,90,40,.4);
  }
  .ficha h3 { margin: 4px 0 2px; font-family: ui-monospace, monospace; font-size: 17px; }
  .ficha .ling { color: #6b8593; font-size: 12.5px; margin: 0 0 10px; }
  .ficha ul { margin: 0; padding: 0; list-style: none; font-size: 13.5px; line-height: 1.9; }
  .ficha li b { font-family: ui-monospace, monospace; font-weight: 600; }
  .vivo { color: #d14d3a; } .branqueado { color: #a3946f; }
  .barra { height: 10px; background: #e7ddc4; border-radius: 5px; overflow: hidden; margin: 10px 0 4px; }
  .barra i { display: block; height: 100%; background: linear-gradient(90deg, #ff6b5e, #ff9e57); }
  .mergulho-novo {
    background: rgba(6,58,84,.55); border: 1.5px solid rgba(255,255,255,.35);
    border-radius: 12px; padding: 20px 24px; color: #eaf9ff; margin-bottom: 26px;
  }
  .mergulho-novo h2 { font-family: Georgia, serif; margin: 0 0 6px; font-size: 23px; }
  .mergulho-novo p { margin: 0 0 14px; line-height: 1.55; font-size: 14.5px; color: #cdeefb; max-width: 700px; }
  .linha-form { display: flex; gap: 12px; flex-wrap: wrap; margin-bottom: 12px; }
  input[type="text"] {
    font-family: ui-monospace, monospace; font-size: 14px; padding: 9px 12px;
    border-radius: 7px; border: 1.5px solid rgba(255,255,255,.5);
    background: rgba(255,255,255,.94); color: #0d2f42; min-width: 220px;
  }
  textarea {
    width: 100%; min-height: 170px; font-family: ui-monospace, monospace; font-size: 13px;
    line-height: 1.55; padding: 12px 14px; border-radius: 8px;
    border: 1.5px solid rgba(255,255,255,.5); background: rgba(255,255,255,.96); color: #12303f;
  }
  button {
    font-family: Georgia, serif; font-size: 16px; padding: 10px 22px; border-radius: 999px;
    border: 2px solid #5f3c1f; background: linear-gradient(180deg, #ffb35e, #f08a3c);
    color: #40260c; cursor: pointer; box-shadow: 0 4px 0 #5f3c1f;
  }
  button:active { transform: translateY(3px); box-shadow: 0 1px 0 #5f3c1f; }
  button.secundario { background: rgba(255,255,255,.16); color: #eaf9ff; border-color: rgba(255,255,255,.6); box-shadow: none; }
  #erro { color: #ffd9d2; font-weight: 650; min-height: 20px; margin-top: 10px; }
  footer {
    margin-top: 10px; padding: 34px 22px 30px; color: #4c3d1e; text-align: center;
    background: linear-gradient(180deg, rgba(232,217,168,0), #e8d9a8 32%, #dfc98d);
    font-size: 13.5px; line-height: 1.6;
  }
  footer .conchas { letter-spacing: 14px; font-size: 15px; color: #b39b5e; }
  @media (max-width: 760px) {
    .placa { position: static; margin: 14px 0 4px; width: 230px; }
    .placa::before, .placa::after { display: none; }
  }
</style>
</head>
<body>
<div class="superficie" aria-hidden="true"></div>
<header>
  <h1><span class="numero">448</span> Coral</h1>
  <p class="slogan">Documentação viva, ou branqueada.</p>
  <p class="explica">Cada módulo é um coral e cada função pública, um ramo:
  com JSDoc ou docstring o ramo fica vivo e colorido; sem documentação,
  branqueia. O mergulho também pesca TODO disfarçado, comentário obsoleto,
  código comentado e ruído — tudo nesta máquina, nada sai daqui.</p>
  <aside class="placa" aria-label="Placa de mergulho">
    <h2>MERGULHO</h2>
    <div class="prof" id="placa-prof">— m</div>
    <dl>
      <dt>cobertura</dt><dd id="placa-cobertura">—</dd>
      <dt>visibilidade (dens. útil)</dt><dd id="placa-densidade">—</dd>
      <dt>saúde do recife</dt><dd id="placa-saude">—</dd>
      <dt>funções vivas</dt><dd id="placa-funcoes">—</dd>
    </dl>
  </aside>
</header>
<main>
  <section class="recife-caixa" aria-label="Recife de corais por módulo">
    <svg id="recife" viewBox="0 0 1040 400" role="img" aria-label="Corais ramificados: ramos coloridos são funções documentadas, ramos pálidos são funções sem documentação"></svg>
    <div class="bolhas" id="bolhas" aria-hidden="true"></div>
  </section>
  <p class="legenda">
    <span><i style="background:#ff6b5e"></i>documentada (viva)</span>
    <span><i style="background:#e9e4d8"></i>sem doc (branqueada)</span>
    <span>profundidade da placa = cobertura ÷ 5 (máx. 20 m)</span>
  </p>
  <section class="modulos" id="modulos" aria-label="Fichas dos módulos"></section>
  <section class="caderno" aria-label="Caderno de bordo">
    <h2>Caderno de bordo</h2>
    <p class="sub" id="caderno-sub">Achados do mergulho, na ordem em que apareceram.</p>
    <table>
      <thead><tr><th>Achado</th><th>Onde</th><th>O que o mergulhador viu</th></tr></thead>
      <tbody id="achados"></tbody>
    </table>
  </section>
  <section class="mergulho-novo" aria-label="Analisar outro código">
    <h2>Mergulhar em outro código</h2>
    <p>Cole um arquivo JS, TS ou Python. A análise roda no servidor local
    (127.0.0.1) e o código não é gravado em disco nem enviado a lugar nenhum.
    Para uma pasta inteira, use <code>bin/ara448 scan &lt;pasta&gt;</code> no terminal.</p>
    <div class="linha-form">
      <input type="text" id="nome-arquivo" value="meu-modulo.ts" aria-label="Nome do arquivo">
      <button id="btn-analisar" type="button">Mergulhar</button>
      <button id="btn-exemplo" type="button" class="secundario">Voltar ao recife de exemplo</button>
    </div>
    <textarea id="codigo" spellcheck="false" aria-label="Código para analisar">/**
 * Soma dois números porque o caixa precisa fechar o dia.
 */
export function somar(a: number, b: number): number {
  return a + b;
}

export function subtrair(a: number, b: number): number {
  // por enquanto só inteiros
  return a - b;
}</textarea>
    <div id="erro" role="alert"></div>
  </section>
</main>
<footer>
  <div class="conchas" aria-hidden="true">✿ ✿ ✿</div>
  ARA 448 · Coral — família 4xx, ferramentas de desenvolvimento locais e privadas.<br>
  100% local: sem rede, sem conta, sem telemetria. O código analisado nunca sai desta máquina.
</footer>
<script>
"use strict";
var CORES = ["#ff6b5e", "#ff9e57", "#c86dd7", "#2ec4a6", "#f7c948", "#ff7eb6"];
var ROTULOS = {
  "sem-doc": "sem doc",
  "doc-vazia": "doc vazia",
  "todo-disfarcado": "TODO disfarçado",
  "comentario-obsoleto": "obsoleto",
  "codigo-comentado": "código comentado",
  "ruido": "ruído"
};
function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function num(v) { return Number(v).toFixed(1).replace(".", ","); }
function ramo(x, y, angulo, comp, nivel, cor, partes) {
  if (nivel === 0 || comp < 4) {
    partes.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="3.4" fill="' + cor + '"/>');
    return;
  }
  var x2 = x + Math.cos(angulo) * comp;
  var y2 = y + Math.sin(angulo) * comp;
  partes.push('<line x1="' + x.toFixed(1) + '" y1="' + y.toFixed(1) + '" x2="' + x2.toFixed(1) +
    '" y2="' + y2.toFixed(1) + '" stroke="' + cor + '" stroke-width="' + (nivel * 1.9).toFixed(1) +
    '" stroke-linecap="round"/>');
  ramo(x2, y2, angulo - 0.44, comp * 0.72, nivel - 1, cor, partes);
  ramo(x2, y2, angulo + 0.4, comp * 0.68, nivel - 1, cor, partes);
}
function peixe(x, y, cor, escala, duracao) {
  return '<g class="peixe" style="animation-duration:' + duracao + 's">' +
    '<g transform="translate(' + x + " " + y + ") scale(" + escala + ')">' +
    '<path d="M0,0 Q16,-11 34,0 Q16,11 0,0 Z" fill="' + cor + '"/>' +
    '<path d="M2,0 L-12,-9 L-12,9 Z" fill="' + cor + '" opacity="0.8"/>' +
    '<circle cx="26" cy="-2" r="2.2" fill="#0d2f42"/></g></g>';
}
function desenharRecife(rel) {
  var partes = [];
  var i, j;
  for (i = 0; i < 6; i++) {
    var rx = 60 + i * 180;
    partes.push('<polygon points="' + rx + ',0 ' + (rx + 52) + ',0 ' + (rx + 140) +
      ',400 ' + (rx + 36) + ',400" fill="#ffffff" opacity="0.06"/>');
  }
  partes.push(peixe(120, 74, "#ffb35e", 1, 5.2));
  partes.push(peixe(760, 52, "#ff7eb6", 0.8, 6.4));
  partes.push(peixe(520, 118, "#7fe0c3", 0.65, 4.6));
  partes.push('<path d="M0,356 Q220,338 470,352 T1040,346 L1040,400 L0,400 Z" fill="#e8d9a8"/>');
  // Algas nas bordas.
  [26, 52, 988, 1014].forEach(function (ax, k) {
    partes.push('<path d="M' + ax + ',362 q' + (k % 2 ? 14 : -14) + ',-44 0,-88 q' +
      (k % 2 ? -12 : 12) + ',-40 2,-74" fill="none" stroke="#2e8b6e" stroke-width="7" stroke-linecap="round" opacity="0.85"/>');
  });
  var n = Math.max(1, rel.modulos.length);
  rel.modulos.forEach(function (modulo, indice) {
    var centro = (1040 / n) * (indice + 0.5);
    modulo.funcoes.forEach(function (funcao, ordem) {
      var desloc = (ordem - (modulo.funcoes.length - 1) / 2) * 40;
      var cor = funcao.documentada ? CORES[(indice * 2 + ordem) % CORES.length] : "#e9e4d8";
      var linhas = [];
      ramo(centro + desloc, 358, -Math.PI / 2 + desloc / 240,
        funcao.documentada ? 58 : 44, 4, cor, linhas);
      partes.push(linhas.join(""));
    });
    partes.push('<text x="' + centro + '" y="384" text-anchor="middle" ' +
      'font-family="ui-monospace, monospace" font-size="15" fill="#12303f">' +
      esc(modulo.nome) + "</text>");
  });
  document.getElementById("recife").innerHTML = partes.join("");
}
function renderizar(rel) {
  document.getElementById("placa-prof").textContent = num(rel.profundidade) + " m";
  document.getElementById("placa-cobertura").textContent = num(rel.cobertura) + "%";
  document.getElementById("placa-densidade").textContent = num(rel.densidadeUtil) + "%";
  document.getElementById("placa-saude").textContent = num(rel.saude) + " / 100";
  document.getElementById("placa-funcoes").textContent =
    rel.totais.documentadas + " de " + rel.totais.funcoes;
  desenharRecife(rel);
  document.getElementById("modulos").innerHTML = rel.modulos.map(function (m) {
    var itens = m.funcoes.map(function (f) {
      return "<li>" + (f.documentada
        ? '<span class="vivo">●</span> <b>' + esc(f.nome) + "</b> documentada"
        : '<span class="branqueado">○</span> <b>' + esc(f.nome) + "</b> branqueada") + "</li>";
    }).join("");
    return '<article class="ficha"><h3>' + esc(m.nome) + '</h3>' +
      '<p class="ling">' + esc(m.linguagem) + " · " + m.linhasCodigo + " linhas de código · " +
      m.comentarios + " comentários</p><ul>" + itens + "</ul>" +
      '<div class="barra"><i style="width:' + m.cobertura + '%"></i></div>' +
      "<p class=\\"ling\\">cobertura " + num(m.cobertura) + "% · densidade útil " +
      num(m.densidadeUtil) + "% · saúde " + num(m.saude) + "</p></article>";
  }).join("");
  document.getElementById("caderno-sub").textContent =
    rel.totais.achados + " achados em " + rel.totais.arquivos + " arquivo(s): " +
    rel.totais.todos + " TODO(s), " + rel.totais.obsoletos + " obsoleto(s), " +
    rel.totais.ruidos + " ruído(s).";
  document.getElementById("achados").innerHTML = rel.achados.length === 0
    ? '<tr><td colspan="3">Recife saudável: nenhum achado neste mergulho.</td></tr>'
    : rel.achados.map(function (a) {
        return "<tr><td><span class=\\"selo selo-" + a.tipo + '\\">' +
          esc(ROTULOS[a.tipo] || a.tipo) + '</span></td><td class="local">' +
          esc(a.arquivo) + ":" + a.linha + "</td><td>" + esc(a.mensagem) +
          (a.trecho ? ' <span style="color:#7a8b93">“' + esc(a.trecho) + "”</span>" : "") +
          "</td></tr>";
      }).join("");
}
function bolhas() {
  var caixa = document.getElementById("bolhas");
  var html = "";
  for (var i = 0; i < 14; i++) {
    var tam = 5 + (i * 7) % 13;
    html += '<span style="left:' + (4 + (i * 71) % 92) + "%;width:" + tam + "px;height:" +
      tam + "px;animation-duration:" + (5 + (i % 5)) + "s;animation-delay:" +
      ((i * 0.9) % 6) + 's"></span>';
  }
  caixa.innerHTML = html;
}
function carregarExemplo() {
  document.getElementById("erro").textContent = "";
  fetch("/api/demo").then(function (r) { return r.json(); }).then(renderizar)
    .catch(function () {
      document.getElementById("erro").textContent = "Não consegui falar com o servidor local.";
    });
}
document.getElementById("btn-exemplo").addEventListener("click", carregarExemplo);
document.getElementById("btn-analisar").addEventListener("click", function () {
  var nome = document.getElementById("nome-arquivo").value.trim();
  var codigo = document.getElementById("codigo").value;
  document.getElementById("erro").textContent = "";
  fetch("/api/scan", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ arquivos: [{ nome: nome, conteudo: codigo }] })
  }).then(function (r) {
    return r.json().then(function (dados) {
      if (!r.ok) throw new Error(dados.erro || ("HTTP " + r.status));
      renderizar(dados);
    });
  }).catch(function (e) {
    document.getElementById("erro").textContent = e.message;
  });
});
bolhas();
carregarExemplo();
</script>
</body>
</html>
`;
