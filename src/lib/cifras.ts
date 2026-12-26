// src/lib/cifras.ts
//
// Cifras que la web muestra al público. scripts/verificar-web.mjs las compara
// con el catálogo real: si el catálogo crece y esto no, la comprobación falla.
import { ALGORITMOS, CALCULADORAS, GUIAS } from "./herramientas";

export const CIFRAS = {
  farmacos: 1044,
  categorias: 57,
  infusion: 94,
  calculadoras: CALCULADORAS.length,
  guias: GUIAS.length,
  algoritmos: ALGORITMOS.length,
} as const;

/** 1044 → "1,044" (formato dominicano). */
export const miles = (n: number) => n.toLocaleString("en-US");
