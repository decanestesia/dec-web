// src/lib/infusion.ts
//
// Conversión dosis ⇄ mL/h para cualquier unidad «masa[/kg]/tiempo».
// Una sola función: antes había una rama por unidad y faltaban µg/min, µg/h y
// U/min (adrenalina, nitroglicerina, vasopresina daban «unidad no soportada»).

import type { DrugInfusionEntry } from "./drugs";

const EN_MG: Record<string, number> = { µg: 0.001, mg: 1, g: 1000 };

export interface Unidad { masa: string; porKg: boolean; porMin: boolean }

const normal = (u: string) => u.trim().replace(/^mcg|^μg/i, "µg").replace(/^UI?(?=\/|$)/i, "U");

export function leerUnidad(u: string): Unidad | null {
  const m = normal(u).match(/^(µg|mg|g|U|mEq|mmol)(\/kg)?\/(min|h)$/);
  return m ? { masa: m[1], porKg: !!m[2], porMin: m[3] === "min" } : null;
}

/** Cuántas unidades de ampolla hay en una unidad de dosis; null si no son comparables (mg y U). */
function factor(dosis: string, ampolla: string): number | null {
  const a = normal(ampolla);
  if (dosis === a) return 1;
  return EN_MG[dosis] && EN_MG[a] ? EN_MG[dosis] / EN_MG[a] : null;
}

export interface Mezcla { cantidad: number; volumen: number; unidadAmpolla: string }

/** mL/h que entrega 1 unidad de dosis. Es la base de los dos sentidos. */
function mlhPorUnidad(unidad: string, m: Mezcla, peso: number | null): number | null {
  const u = leerUnidad(unidad);
  if (!u || !(m.cantidad > 0) || !(m.volumen > 0)) return null;
  if (u.porKg && !(peso != null && peso > 0)) return null;
  const f = factor(u.masa, m.unidadAmpolla);
  if (f == null) return null;
  return (f * (u.porKg ? peso! : 1) * (u.porMin ? 60 : 1)) / (m.cantidad / m.volumen);
}

export function dosisAMlh(dosis: number, unidad: string, m: Mezcla, peso: number | null): number | null {
  const k = mlhPorUnidad(unidad, m, peso);
  return k == null ? null : dosis * k;
}

export function mlhADosis(mlh: number, unidad: string, m: Mezcla, peso: number | null): number | null {
  const k = mlhPorUnidad(unidad, m, peso);
  return k == null ? null : mlh / k;
}

/** Filas con dosis 0-0: son bolos descritos en la etiqueta, no infusiones. */
export const esBolo = (e: DrugInfusionEntry) => !e.dose_max && !e.dose_min;

/** La base guarda mEq y mmol como «U»: se rotulan según la presentación. */
export function unidadVisible(u: string, presentacion?: string | null): string {
  const real = presentacion?.match(/\b(mEq|mmol)\b/)?.[1];
  return real ? u.replace(/^U(?=\/|$)/, real) : normal(u);
}

/** Tres cifras significativas, sin perder dosis pequeñas (0.00125). */
export function cifra(n: number, sig = 3): string {
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  return Math.abs(n) >= 100 ? n.toLocaleString("en-US", { maximumFractionDigits: 1 }) : String(Number(n.toPrecision(sig)));
}
