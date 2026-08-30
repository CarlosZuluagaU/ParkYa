const COP = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** "$ 4.500" — pesos colombianos sin decimales. */
export function formatCOP(value: number): string {
  return COP.format(Math.round(value));
}

/** Solo el numero con separador de miles: "4.500". */
export function formatCOPNumber(value: number): string {
  return new Intl.NumberFormat('es-CO', { maximumFractionDigits: 0 }).format(
    Math.round(value),
  );
}
