// Últimos fármacos abiertos en este dispositivo (localStorage, no se envía).
const CLAVE = "dec.recientes";
export interface Reciente { nombre: string; href: string }

export function leerRecientes(): Reciente[] {
  try {
    const v = JSON.parse(localStorage.getItem(CLAVE) ?? "[]");
    return Array.isArray(v) ? v.filter((r) => r?.nombre && r?.href).slice(0, 8) : [];
  } catch {
    return [];
  }
}
export function anotarReciente(r: Reciente) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify([r, ...leerRecientes().filter((x) => x.href !== r.href)].slice(0, 8)));
  } catch {
    // Sin almacenamiento (modo privado): no hay recientes y ya.
  }
}
