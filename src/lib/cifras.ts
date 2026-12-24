// src/lib/cifras.ts
//
// Cifras que la web muestra al público. scripts/verificar-web.mjs las compara
// con el catálogo real: si el catálogo crece y esto no, la comprobación falla.
import { ALGORITMOS, CALCULADORAS, GUIAS } from "./herramientas";

export const CIFRAS = {
  farmacos: 1047,
  categorias: 57,
  infusion: 96,
  calculadoras: CALCULADORAS.length,
  guias: GUIAS.length,
  algoritmos: ALGORITMOS.length,
} as const;

/** 1047 → "1,047" (formato dominicano). */
export const miles = (n: number) => n.toLocaleString("en-US");
