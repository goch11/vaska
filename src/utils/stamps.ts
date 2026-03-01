// Sistema de acumulación de sellos Vaska Baking
// Reglas:
// - Tarta 4" = 1 sello
// - Tarta 6" = 3 sellos
// - Tarta 8" = 5 sellos
// - Tarta 10" = 7 sellos
// - NO aplican en productos en promoción

export interface StampCalculation {
  stampsEarned: number;
  newTotalStamps: number;
  freeTartAvailable: boolean;
}

// Mapeo de tamaños a sellos
const SIZE_TO_STAMPS: Record<string, number> = {
  '4 pulgadas': 1,
  '4"': 1,
  '6 pulgadas': 3,
  '6"': 3,
  '8 pulgadas': 5,
  '8"': 5,
  '10 pulgadas': 7,
  '10"': 7,
};

/**
 * Calcula los sellos ganados por la compra de una tarta
 * @param sizeName - Nombre del tamaño de la tarta
 * @param isPromo - Si el producto está en promoción
 * @returns Número de sellos ganados (0 si es promoción)
 */
export function calculateStampsForSize(sizeName: string, isPromo: boolean = false): number {
  // No se otorgan sellos en productos en promoción
  if (isPromo) {
    return 0;
  }

  // Buscar el tamaño en el mapeo
  for (const [size, stamps] of Object.entries(SIZE_TO_STAMPS)) {
    if (sizeName.toLowerCase().includes(size.toLowerCase())) {
      return stamps;
    }
  }

  // Si no se encuentra, retornar 0
  return 0;
}

/**
 * Calcula el total de sellos después de una compra
 * @param currentStamps - Sellos actuales del cliente
 * @param sizeName - Nombre del tamaño de la tarta comprada
 * @param isPromo - Si el producto está en promoción
 * @returns Objeto con los sellos ganados, nuevo total y si tiene tarta gratis disponible
 */
export function calculateStampUpdate(
  currentStamps: number,
  sizeName: string,
  isPromo: boolean = false
): StampCalculation {
  const stampsEarned = calculateStampsForSize(sizeName, isPromo);
  const newTotalStamps = currentStamps + stampsEarned;
  const freeTartAvailable = newTotalStamps >= 9;

  return {
    stampsEarned,
    newTotalStamps: Math.min(newTotalStamps, 9), // Máximo 9 sellos
    freeTartAvailable,
  };
}

/**
 * Canjea la tarta gratis y reinicia los sellos
 * @param currentStamps - Sellos actuales del cliente
 * @returns Nuevo total de sellos (0) y si se pudo canjear
 */
export function claimFreeTart(currentStamps: number): { success: boolean; newStamps: number } {
  if (currentStamps >= 9) {
    return { success: true, newStamps: 0 };
  }
  return { success: false, newStamps: currentStamps };
}

/**
 * Obtiene la descripción de sellos para un tamaño
 * @param sizeName - Nombre del tamaño
 * @returns Descripción de sellos
 */
export function getStampsDescription(sizeName: string): string {
  const stamps = calculateStampsForSize(sizeName, false);
  if (stamps === 0) return 'No aplica para sellos';
  return `+${stamps} ${stamps === 1 ? 'sello' : 'sellos'}`;
}
