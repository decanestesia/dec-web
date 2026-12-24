// src/lib/acceso.ts
//
// MURO DE CUENTA: qué rutas se ven sin iniciar sesión.
// Decisión del dueño (dic-2026): todo pide cuenta menos el código azul.
// Quedan abiertas además las páginas sin las que nadie podría registrarse ni
// pedir ayuda (portada, auth, legales, soporte, precio) y las rutas técnicas.
//
// // en un paro nadie se acuerda de su contraseña

const EXACTAS = new Set([
  "/",
  "/codigo",
  "/soporte",
  "/pro",
  "/manifest.json",
  "/robots.txt",
  "/sitemap.xml",
  "/api/keep-alive",
]);

const PREFIJOS = ["/auth/", "/legal/", "/opengraph-image"];

export function esRutaAbierta(pathname: string): boolean {
  const p = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return EXACTAS.has(p) || PREFIJOS.some((x) => p.startsWith(x));
}

/** Solo en desarrollo local, para revisar las pantallas internas sin sesión.
 *  En Vercel NODE_ENV es siempre «production»: aquí no hay forma de activarlo. */
export const SIN_MURO = process.env.NODE_ENV === "development" && process.env.DEC_SIN_MURO === "1";
