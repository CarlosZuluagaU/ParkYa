/** Hash simple y deterministico de un string a un entero positivo. */
export function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) | 0;
  }
  return Math.abs(h) || 1;
}

/**
 * Codigo de espacio determinista tipo "B-14" derivado de un id (p. ej. el
 * de la reserva). El modelo de datos no modela numeros de celda individuales
 * dentro de un `Space`, asi que se sintetiza uno estable para mostrar en la
 * sesion activa (igual que el mockup, que asigna "Espacio B-14").
 */
export function spotLabel(id: string, totalSlots = 40): string {
  const hash = hashSeed(id);
  const letter = String.fromCharCode(65 + (hash % 6)); // A-F
  const number = (hash % Math.max(1, totalSlots)) + 1;
  return `${letter}-${String(number).padStart(2, '0')}`;
}
