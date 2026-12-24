// Sitemap: solo las páginas que se abren sin cuenta (ver src/lib/acceso.ts).
// Las demás redirigen a iniciar sesión, así que indexarlas no sirve de nada.
import type { MetadataRoute } from "next";

const BASE = "https://decanestesia.com";
const ABIERTAS = ["", "/codigo", "/soporte", "/pro", "/auth/login", "/auth/signup", "/legal/aviso-medico", "/legal/terminos", "/legal/privacidad", "/legal/cookies", "/legal/disclaimer"];

export default function sitemap(): MetadataRoute.Sitemap {
  return ABIERTAS.map((ruta) => ({ url: `${BASE}${ruta}`, changeFrequency: "monthly", priority: ruta === "" ? 1 : ruta === "/codigo" ? 0.8 : 0.4 }));
}
