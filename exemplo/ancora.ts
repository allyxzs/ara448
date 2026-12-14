/**
 * Peso da âncora recomendado em quilos, porque fundo de areia pede
 * mais massa do que fundo de pedra para o mesmo barco.
 * @param comprimento comprimento do barco em metros
 * @returns peso em quilos
 */
export function pesoAncora(comprimento: number): number {
  return Math.round(comprimento * 1.6);
}

/**
 * Comprimento mínimo da corrente em metros. Invariante: nunca menos
 * de três vezes a profundidade do fundeio.
 */
export function correnteMinima(profundidade: number): number {
  return profundidade * 3;
}

/** Fator de segurança aplicado ao peso, para evitar garra em rajada. */
export const fatorSeguranca = (peso: number): number => peso * 1.5;

export function ancoraAntiga(): number {
  // chama calcularLastro() do módulo removido em 2023
  return 0;
  // return pesoAncora(8) * 2;
}
