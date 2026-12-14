// analisador.ts — o mergulho do ARA 448 Coral.
//
// Examina comentários e documentação inline de código JS/TS e Python,
// 100% local: cobertura de JSDoc/docstring por função pública, TODO
// explícito e disfarçado ("por enquanto…", "temporário…"), comentário
// obsoleto (referência a função que não existe mais, código comentado),
// ruído (separadores, obviedades) e densidade útil (quanto do que está
// escrito realmente explica alguma coisa).
//
// É análise léxica, não um parser completo: strings são mascaradas para
// não confundir "//" dentro de texto com comentário, mas expressões
// regulares e templates com interpolação complexa podem enganar o
// scanner. As limitações estão no README.

export interface ArquivoFonte {
  nome: string;
  conteudo: string;
}

export type CategoriaComentario =
  | "doc"
  | "util"
  | "neutro"
  | "ruido"
  | "todo"
  | "obsoleto";

export type TipoAchado =
  | "sem-doc"
  | "doc-vazia"
  | "todo-disfarcado"
  | "comentario-obsoleto"
  | "codigo-comentado"
  | "ruido";

export interface Comentario {
  arquivo: string;
  linha: number;
  linhas: number;
  texto: string;
  categoria: CategoriaComentario;
  ehDoc: boolean;
}

export interface FuncaoPublica {
  nome: string;
  arquivo: string;
  linha: number;
  documentada: boolean;
  docLinha: number | null;
}

export interface Achado {
  tipo: TipoAchado;
  arquivo: string;
  linha: number;
  trecho: string;
  mensagem: string;
}

export interface Modulo {
  nome: string;
  linguagem: string;
  linhasCodigo: number;
  linhasComentario: number;
  funcoes: FuncaoPublica[];
  documentadas: number;
  cobertura: number;
  comentarios: number;
  uteis: number;
  neutros: number;
  ruidos: number;
  todos: number;
  obsoletos: number;
  densidadeUtil: number;
  saude: number;
}

export interface Totais {
  arquivos: number;
  funcoes: number;
  documentadas: number;
  comentarios: number;
  uteis: number;
  neutros: number;
  ruidos: number;
  todos: number;
  obsoletos: number;
  achados: number;
}

export interface Relatorio {
  arquivos: string[];
  modulos: Modulo[];
  funcoes: FuncaoPublica[];
  comentarios: Comentario[];
  achados: Achado[];
  totais: Totais;
  cobertura: number;
  densidadeUtil: number;
  saude: number;
  profundidade: number;
}

export const EXTENSOES_SUPORTADAS = [
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".py",
] as const;

const RE_TODO_EXPLICITO = /\b(TODO|FIXME|HACK|XXX)\b/;
const RE_TODO_DISFARCADO =
  /\b(por enquanto|tempor[aá]ri[oa]|provis[oó]ri[oa]|gambiarra|quebra[-\s]?galho|workaround|pendente|remover depois|n[aã]o mexer|depois (a gente|eu|n[oó]s) (arrum|corrig|v[eê])|ajustar depois|corrigir depois)\b/i;
const RE_OBSOLETO =
  /\b(antig[oa]|legad[oa]|obsolet[oa]|deprecated|n[aã]o (é |e )?mais usad[oa]|m[oó]dulo removido|fun[cç][aã]o removida|antes era|vers[aã]o anterior|descontinuad[oa])\b/i;
const RE_SEPARADOR = /^[\s\-=*_#\/~.+]{3,}$/;
const RE_OBVIO =
  /^(incrementa|decrementa|retorna|define|cria|chama|fecha|abre|fim|in[ií]cio|declara|atribui|imprime)\b/i;
const RE_EXPLICA =
  /\b(porque|pois|para evitar|aten[cç][aã]o|nota|invariante|contrato|garante|assume|pressup[oõ]e|cuidado|motivo|raz[aã]o|complexidade|exemplo|nunca|sempre|@param|@returns|@throws|@example)\b|O\(/i;
const RE_DIRETIVA =
  /^(eslint|prettier|ts-|@ts-|type:|noqa|pylint|mypy|istanbul|c8|v8|copyright|license|licen[cç]a|spdx)/i;

function arredondar1(valor: number): number {
  return Math.round(valor * 10) / 10;
}

export function linguagemDe(nome: string): string {
  const minusculo = nome.toLowerCase();
  if (minusculo.endsWith(".py")) return "Python";
  if (minusculo.endsWith(".tsx")) return "TypeScript (TSX)";
  if (minusculo.endsWith(".ts")) return "TypeScript";
  if (minusculo.endsWith(".jsx")) return "JavaScript (JSX)";
  if (/\.(js|mjs|cjs)$/.test(minusculo)) return "JavaScript";
  return "desconhecida";
}

export function extensaoSuportada(nome: string): boolean {
  const minusculo = nome.toLowerCase();
  return EXTENSOES_SUPORTADAS.some((ext) => minusculo.endsWith(ext));
}

interface ComentarioBruto {
  linhaInicio: number;
  linhaFim: number;
  texto: string;
  ehDoc: boolean;
}

interface Varredura {
  comentarios: ComentarioBruto[];
  codigoMascarado: string;
  linhasComentario: number;
}

function limparTextoBloco(bruto: string): string {
  return bruto
    .split("\n")
    .map((linha) => linha.replace(/^\s*\*+\s?/, "").trim())
    .filter((linha) => linha.length > 0)
    .join(" ")
    .trim();
}

// Scanner JS/TS: comentários // e /* */, strings mascaradas.
function varrerJs(conteudo: string): Varredura {
  const comentarios: ComentarioBruto[] = [];
  const mascarado: string[] = conteudo.split("");
  const linhasComComentario = new Set<number>();
  let linha = 1;
  let i = 0;
  const n = conteudo.length;

  const apagar = (de: number, ate: number): void => {
    for (let j = de; j < ate; j++) {
      if (mascarado[j] !== "\n") mascarado[j] = " ";
    }
  };

  while (i < n) {
    const c = conteudo[i];
    const proximo = i + 1 < n ? conteudo[i + 1] : "";
    if (c === "\n") {
      linha++;
      i++;
    } else if (c === "/" && proximo === "/") {
      const inicio = i;
      const linhaInicio = linha;
      while (i < n && conteudo[i] !== "\n") i++;
      const texto = conteudo.slice(inicio + 2, i).trim();
      comentarios.push({ linhaInicio, linhaFim: linha, texto, ehDoc: false });
      linhasComComentario.add(linha);
      apagar(inicio, i);
    } else if (c === "/" && proximo === "*") {
      const inicio = i;
      const linhaInicio = linha;
      const ehDoc = conteudo[i + 2] === "*" && conteudo[i + 3] !== "/";
      i += 2;
      while (i < n && !(conteudo[i] === "*" && conteudo[i + 1] === "/")) {
        if (conteudo[i] === "\n") linha++;
        i++;
      }
      i = Math.min(n, i + 2);
      const bruto = conteudo.slice(inicio + (ehDoc ? 3 : 2), Math.max(inicio, i - 2));
      comentarios.push({
        linhaInicio,
        linhaFim: linha,
        texto: limparTextoBloco(bruto),
        ehDoc,
      });
      for (let l = linhaInicio; l <= linha; l++) linhasComComentario.add(l);
      apagar(inicio, i);
    } else if (c === '"' || c === "'" || c === "`") {
      const aspas = c;
      i++;
      while (i < n && conteudo[i] !== aspas) {
        if (conteudo[i] === "\\") i++;
        else if (conteudo[i] === "\n") {
          linha++;
          if (aspas !== "`") break;
        }
        i++;
      }
      i++;
    } else {
      i++;
    }
  }
  return {
    comentarios,
    codigoMascarado: mascarado.join(""),
    linhasComentario: linhasComComentario.size,
  };
}

// Scanner Python: comentários # e docstrings """…""" / '''…'''.
function varrerPython(conteudo: string): Varredura {
  const comentarios: ComentarioBruto[] = [];
  const linhas = conteudo.split("\n");
  const mascaradas: string[] = [];
  const linhasComComentario = new Set<number>();
  let dentroDoc: string | null = null;
  let docInicio = 0;
  let docLinhas: string[] = [];

  for (let idx = 0; idx < linhas.length; idx++) {
    const linhaTexto = linhas[idx];
    const numero = idx + 1;
    if (dentroDoc !== null) {
      linhasComComentario.add(numero);
      const fim = linhaTexto.indexOf(dentroDoc);
      if (fim >= 0) {
        docLinhas.push(linhaTexto.slice(0, fim));
        comentarios.push({
          linhaInicio: docInicio,
          linhaFim: numero,
          texto: docLinhas.join(" ").replace(/\s+/g, " ").trim(),
          ehDoc: true,
        });
        mascaradas.push(" ".repeat(fim + 3) + linhaTexto.slice(fim + 3));
        dentroDoc = null;
        docLinhas = [];
      } else {
        docLinhas.push(linhaTexto.trim());
        mascaradas.push(" ".repeat(linhaTexto.length));
      }
      continue;
    }

    const abertura = linhaTexto.match(/^(\s*)([rRbBuU]*)("""|''')/);
    if (abertura) {
      const aspas = abertura[3];
      const resto = linhaTexto.slice(abertura[0].length);
      const fim = resto.indexOf(aspas);
      linhasComComentario.add(numero);
      if (fim >= 0) {
        comentarios.push({
          linhaInicio: numero,
          linhaFim: numero,
          texto: resto.slice(0, fim).trim(),
          ehDoc: true,
        });
        mascaradas.push(
          " ".repeat(abertura[0].length + fim + 3) + resto.slice(fim + 3),
        );
      } else {
        dentroDoc = aspas;
        docInicio = numero;
        docLinhas = [resto.trim()];
        mascaradas.push(" ".repeat(linhaTexto.length));
      }
      continue;
    }

    // Comentário # fora de string simples.
    let aspas: string | null = null;
    let posComentario = -1;
    for (let j = 0; j < linhaTexto.length; j++) {
      const c = linhaTexto[j];
      if (aspas !== null) {
        if (c === "\\") j++;
        else if (c === aspas) aspas = null;
      } else if (c === '"' || c === "'") {
        aspas = c;
      } else if (c === "#") {
        posComentario = j;
        break;
      }
    }
    if (posComentario >= 0) {
      const texto = linhaTexto.slice(posComentario + 1).trim();
      // Shebang não é comentário de verdade.
      if (!(numero === 1 && texto.startsWith("!"))) {
        comentarios.push({
          linhaInicio: numero,
          linhaFim: numero,
          texto,
          ehDoc: false,
        });
        linhasComComentario.add(numero);
      }
      mascaradas.push(
        linhaTexto.slice(0, posComentario) +
          " ".repeat(linhaTexto.length - posComentario),
      );
    } else {
      mascaradas.push(linhaTexto);
    }
  }
  if (dentroDoc !== null) {
    comentarios.push({
      linhaInicio: docInicio,
      linhaFim: linhas.length,
      texto: docLinhas.join(" ").replace(/\s+/g, " ").trim(),
      ehDoc: true,
    });
  }
  return {
    comentarios,
    codigoMascarado: mascaradas.join("\n"),
    linhasComentario: linhasComComentario.size,
  };
}

function pareceCodigo(texto: string): boolean {
  const t = texto.trim();
  if (
    /^(const|let|var|function|return|import|export|if|for|while|def|class|print|console\.|await|throw|switch|case)\b/.test(
      t,
    )
  ) {
    return true;
  }
  if (/[;{}]\s*$/.test(t) && /[=()]/.test(t) && t.length >= 8) return true;
  if (/^[A-Za-z_$][\w$.]*\([^)]*\);?$/.test(t)) return true;
  return false;
}

function referenciaMorta(texto: string, codigo: string): string | null {
  const chamadas = texto.matchAll(/\b([A-Za-z_$][\w$]*)\s*\(\)/g);
  for (const chamada of chamadas) {
    const nome = chamada[1];
    if (nome.length < 3) continue;
    const presente = new RegExp(`\\b${nome.replace(/\$/g, "\\$")}\\b`).test(codigo);
    if (!presente) return nome;
  }
  return null;
}

interface Classificacao {
  categoria: CategoriaComentario;
  achado: TipoAchado | null;
  mensagem: string;
}

function classificar(
  bruto: ComentarioBruto,
  codigoMascarado: string,
): Classificacao {
  const texto = bruto.texto.trim();
  if (bruto.ehDoc) {
    if (texto.length < 12) {
      return {
        categoria: "ruido",
        achado: "doc-vazia",
        mensagem: "Docstring/JSDoc vazia ou curta demais para explicar algo.",
      };
    }
    if (RE_TODO_EXPLICITO.test(texto) || RE_TODO_DISFARCADO.test(texto)) {
      return {
        categoria: "todo",
        achado: "todo-disfarcado",
        mensagem: "A própria documentação admite pendência (TODO disfarçado de doc).",
      };
    }
    return { categoria: "doc", achado: null, mensagem: "" };
  }
  if (texto.length === 0 || RE_SEPARADOR.test(texto)) {
    return {
      categoria: "ruido",
      achado: "ruido",
      mensagem: "Separador ou comentário vazio: ocupa linha, não explica nada.",
    };
  }
  if (RE_DIRETIVA.test(texto)) {
    return { categoria: "neutro", achado: null, mensagem: "" };
  }
  if (RE_TODO_EXPLICITO.test(texto)) {
    return {
      categoria: "todo",
      achado: "todo-disfarcado",
      mensagem: "TODO/FIXME explícito aguardando alguém.",
    };
  }
  if (RE_TODO_DISFARCADO.test(texto)) {
    return {
      categoria: "todo",
      achado: "todo-disfarcado",
      mensagem:
        "TODO disfarçado: a frase admite solução temporária sem virar tarefa rastreável.",
    };
  }
  if (pareceCodigo(texto)) {
    return {
      categoria: "obsoleto",
      achado: "codigo-comentado",
      mensagem:
        "Código comentado: se não roda, o histórico do Git guarda; aqui só confunde.",
    };
  }
  const morta = referenciaMorta(texto, codigoMascarado);
  if (morta !== null) {
    return {
      categoria: "obsoleto",
      achado: "comentario-obsoleto",
      mensagem: `Cita ${morta}(), que não existe mais neste arquivo: comentário obsoleto.`,
    };
  }
  if (RE_OBSOLETO.test(texto)) {
    return {
      categoria: "obsoleto",
      achado: "comentario-obsoleto",
      mensagem: "O comentário fala de algo antigo/legado: provavelmente obsoleto.",
    };
  }
  if (RE_OBVIO.test(texto) && texto.length < 45 && !RE_EXPLICA.test(texto)) {
    return {
      categoria: "ruido",
      achado: "ruido",
      mensagem: "Repete o que o código já diz: ruído, não explicação.",
    };
  }
  if (RE_EXPLICA.test(texto) || texto.length >= 50) {
    return { categoria: "util", achado: null, mensagem: "" };
  }
  return { categoria: "neutro", achado: null, mensagem: "" };
}

interface FuncaoBruta {
  nome: string;
  linha: number;
}

function funcoesJs(linhasCodigo: string[]): FuncaoBruta[] {
  const funcoes: FuncaoBruta[] = [];
  const vistos = new Set<string>();
  const adicionar = (nome: string, linha: number): void => {
    const chave = `${nome}@${linha}`;
    if (!vistos.has(chave)) {
      vistos.add(chave);
      funcoes.push({ nome, linha });
    }
  };
  let profundidadeClasse: number | null = null;
  let chaves = 0;
  for (let idx = 0; idx < linhasCodigo.length; idx++) {
    const linhaTexto = linhasCodigo[idx];
    const numero = idx + 1;
    const abre = (linhaTexto.match(/\{/g) ?? []).length;
    const fecha = (linhaTexto.match(/\}/g) ?? []).length;

    let m = linhaTexto.match(
      /^\s*export\s+(?:default\s+)?(?:async\s+)?function\s*\*?\s*([A-Za-z_$][\w$]*)/,
    );
    if (m) adicionar(m[1], numero);
    m = linhaTexto.match(
      /^\s*export\s+(?:abstract\s+)?class\s+([A-Za-z_$][\w$]*)/,
    );
    if (m) {
      adicionar(m[1], numero);
      profundidadeClasse = chaves;
    }
    m = linhaTexto.match(
      /^\s*export\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*(?:async\s*)?(?:\([^)]*\)|[A-Za-z_$][\w$]*)\s*(?::[^=]+)?=>/,
    );
    if (m) adicionar(m[1], numero);
    m = linhaTexto.match(
      /^\s*export\s+(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*(?::[^=]+)?=\s*(?:async\s+)?function\b/,
    );
    if (m) adicionar(m[1], numero);
    m = linhaTexto.match(/^\s*(?:module\.)?exports\.([A-Za-z_$][\w$]*)\s*=/);
    if (m) adicionar(m[1], numero);

    // Métodos públicos de classe exportada (profundidade 1 dentro dela).
    if (
      profundidadeClasse !== null &&
      chaves === profundidadeClasse + 1 &&
      !/^\s*export\b/.test(linhaTexto)
    ) {
      const metodo = linhaTexto.match(
        /^\s+(?:public\s+)?(?:static\s+)?(?:async\s+)?([A-Za-z_$][\w$]*)\s*\(/,
      );
      if (
        metodo &&
        !["constructor", "if", "for", "while", "switch", "return"].includes(
          metodo[1],
        ) &&
        !/^\s+(private|protected)\b/.test(linhaTexto)
      ) {
        adicionar(metodo[1], numero);
      }
    }
    chaves += abre - fecha;
    if (profundidadeClasse !== null && chaves <= profundidadeClasse) {
      profundidadeClasse = null;
    }
  }
  return funcoes;
}

function funcoesPython(linhasCodigo: string[]): FuncaoBruta[] {
  const funcoes: FuncaoBruta[] = [];
  for (let idx = 0; idx < linhasCodigo.length; idx++) {
    const m = linhasCodigo[idx].match(
      /^(\s*)(?:async\s+)?(def|class)\s+([A-Za-z_]\w*)/,
    );
    if (!m) continue;
    const indentacao = m[1].replace(/\t/g, "    ").length;
    if (indentacao > 4) continue;
    if (m[3].startsWith("_")) continue;
    funcoes.push({ nome: m[3], linha: idx + 1 });
  }
  return funcoes;
}

function docAssociadaJs(
  funcao: FuncaoBruta,
  comentarios: ComentarioBruto[],
  linhasCodigo: string[],
): ComentarioBruto | null {
  for (const comentario of comentarios) {
    if (!comentario.ehDoc || comentario.texto.trim().length < 12) continue;
    if (comentario.linhaFim >= funcao.linha) continue;
    if (funcao.linha - comentario.linhaFim > 3) continue;
    let livre = true;
    for (let l = comentario.linhaFim + 1; l < funcao.linha; l++) {
      const entre = (linhasCodigo[l - 1] ?? "").trim();
      if (entre !== "" && !entre.startsWith("@")) livre = false;
    }
    if (livre) return comentario;
  }
  return null;
}

function docAssociadaPython(
  funcao: FuncaoBruta,
  comentarios: ComentarioBruto[],
  linhasCodigo: string[],
): ComentarioBruto | null {
  for (const comentario of comentarios) {
    if (!comentario.ehDoc || comentario.texto.trim().length < 12) continue;
    if (comentario.linhaInicio <= funcao.linha) continue;
    if (comentario.linhaInicio - funcao.linha > 3) continue;
    let livre = true;
    for (let l = funcao.linha + 1; l < comentario.linhaInicio; l++) {
      if ((linhasCodigo[l - 1] ?? "").trim() !== "") livre = false;
    }
    if (livre) return comentario;
  }
  return null;
}

function saudeDe(
  cobertura: number,
  densidadeUtil: number,
  todos: number,
  obsoletos: number,
  comentarios: number,
): number {
  const limpeza =
    comentarios === 0 ? 100 : 100 * (1 - (todos + obsoletos) / comentarios);
  return arredondar1(0.6 * cobertura + 0.25 * densidadeUtil + 0.15 * limpeza);
}

export function analisarArquivo(fonte: ArquivoFonte): {
  modulo: Modulo;
  comentarios: Comentario[];
  achados: Achado[];
} {
  const linguagem = linguagemDe(fonte.nome);
  const ehPython = linguagem === "Python";
  const varredura = ehPython ? varrerPython(fonte.conteudo) : varrerJs(fonte.conteudo);
  const linhasCodigo = varredura.codigoMascarado.split("\n");
  const totalLinhasCodigo = linhasCodigo.filter(
    (linha) => linha.trim().length > 0,
  ).length;

  const brutas = ehPython ? funcoesPython(linhasCodigo) : funcoesJs(linhasCodigo);
  const funcoes: FuncaoPublica[] = brutas.map((bruta) => {
    const doc = ehPython
      ? docAssociadaPython(bruta, varredura.comentarios, linhasCodigo)
      : docAssociadaJs(bruta, varredura.comentarios, linhasCodigo);
    return {
      nome: bruta.nome,
      arquivo: fonte.nome,
      linha: bruta.linha,
      documentada: doc !== null,
      docLinha: doc === null ? null : doc.linhaInicio,
    };
  });

  const comentarios: Comentario[] = [];
  const achados: Achado[] = [];
  for (const bruto of varredura.comentarios) {
    const classificacao = classificar(bruto, varredura.codigoMascarado);
    comentarios.push({
      arquivo: fonte.nome,
      linha: bruto.linhaInicio,
      linhas: bruto.linhaFim - bruto.linhaInicio + 1,
      texto: bruto.texto,
      categoria: classificacao.categoria,
      ehDoc: bruto.ehDoc,
    });
    if (classificacao.achado !== null) {
      achados.push({
        tipo: classificacao.achado,
        arquivo: fonte.nome,
        linha: bruto.linhaInicio,
        trecho: bruto.texto.slice(0, 90),
        mensagem: classificacao.mensagem,
      });
    }
  }
  for (const funcao of funcoes) {
    if (!funcao.documentada) {
      achados.push({
        tipo: "sem-doc",
        arquivo: fonte.nome,
        linha: funcao.linha,
        trecho: funcao.nome,
        mensagem: ehPython
          ? `${funcao.nome} é pública e não tem docstring: coral branqueado.`
          : `${funcao.nome} é exportada e não tem JSDoc: coral branqueado.`,
      });
    }
  }
  achados.sort((a, b) => a.linha - b.linha || a.tipo.localeCompare(b.tipo));

  const documentadas = funcoes.filter((f) => f.documentada).length;
  const cobertura =
    funcoes.length === 0 ? 100 : arredondar1((documentadas / funcoes.length) * 100);
  const uteis = comentarios.filter(
    (c) => c.categoria === "doc" || c.categoria === "util",
  ).length;
  const densidadeUtil =
    comentarios.length === 0
      ? 0
      : arredondar1((uteis / comentarios.length) * 100);
  const todos = comentarios.filter((c) => c.categoria === "todo").length;
  const obsoletos = comentarios.filter((c) => c.categoria === "obsoleto").length;

  const modulo: Modulo = {
    nome: fonte.nome,
    linguagem,
    linhasCodigo: totalLinhasCodigo,
    linhasComentario: varredura.linhasComentario,
    funcoes,
    documentadas,
    cobertura,
    comentarios: comentarios.length,
    uteis,
    neutros: comentarios.filter((c) => c.categoria === "neutro").length,
    ruidos: comentarios.filter((c) => c.categoria === "ruido").length,
    todos,
    obsoletos,
    densidadeUtil,
    saude: saudeDe(cobertura, densidadeUtil, todos, obsoletos, comentarios.length),
  };
  return { modulo, comentarios, achados };
}

export function analisarArquivos(fontes: ArquivoFonte[]): Relatorio {
  const ordenadas = [...fontes].sort((a, b) => a.nome.localeCompare(b.nome));
  const modulos: Modulo[] = [];
  const comentarios: Comentario[] = [];
  const achados: Achado[] = [];
  for (const fonte of ordenadas) {
    const resultado = analisarArquivo(fonte);
    modulos.push(resultado.modulo);
    comentarios.push(...resultado.comentarios);
    achados.push(...resultado.achados);
  }
  const funcoes = modulos.flatMap((m) => m.funcoes);
  const documentadas = funcoes.filter((f) => f.documentada).length;
  const cobertura =
    funcoes.length === 0 ? 100 : arredondar1((documentadas / funcoes.length) * 100);
  const uteis = comentarios.filter(
    (c) => c.categoria === "doc" || c.categoria === "util",
  ).length;
  const densidadeUtil =
    comentarios.length === 0
      ? 0
      : arredondar1((uteis / comentarios.length) * 100);
  const todos = comentarios.filter((c) => c.categoria === "todo").length;
  const obsoletos = comentarios.filter((c) => c.categoria === "obsoleto").length;
  return {
    arquivos: ordenadas.map((f) => f.nome),
    modulos,
    funcoes,
    comentarios,
    achados,
    totais: {
      arquivos: ordenadas.length,
      funcoes: funcoes.length,
      documentadas,
      comentarios: comentarios.length,
      uteis,
      neutros: comentarios.filter((c) => c.categoria === "neutro").length,
      ruidos: comentarios.filter((c) => c.categoria === "ruido").length,
      todos,
      obsoletos,
      achados: achados.length,
    },
    cobertura,
    densidadeUtil,
    saude: saudeDe(cobertura, densidadeUtil, todos, obsoletos, comentarios.length),
    profundidade: arredondar1(cobertura / 5),
  };
}

export function formatarNumero(valor: number): string {
  return valor.toFixed(1).replace(".", ",");
}
