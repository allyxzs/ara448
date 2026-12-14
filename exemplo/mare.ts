/**
 * Altura da maré em metros para a hora do dia, pelo modelo harmônico
 * simplificado do porto. Assume maré semidiurna.
 * @param hora hora local, de 0 a 24
 * @returns altura em metros, sempre maior ou igual a zero
 */
export function alturaMare(hora: number): number {
  return Math.max(0, 1.8 + 1.6 * Math.sin((hora / 12.42) * Math.PI * 2));
}

/** Converte nós para km/h porque o painel do barco fala em nós. */
export function nosParaKmh(nos: number): number {
  return nos * 1.852;
}

export function janelaSegura(hora: number): boolean {
  // por enquanto usa a tabela fixa do verão
  return alturaMare(hora) > 0.8;
}

////////////////////////////////////////
// incrementa o contador
export function proximaMare(hora: number): number {
  return hora + 12.42;
}
