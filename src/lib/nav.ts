// Navegación: qué va directo en la barra y qué va en «Más».
import type { NombreIcono } from "@/components/Icono";

export interface EnlaceNav { href: string; label: string; desc?: string; icono: NombreIcono }

export const PRINCIPAL: EnlaceNav[] = [
  { href: "/farmacos", label: "Fármacos", icono: "farmaco" },
  { href: "/calculadoras", label: "Calculadoras", icono: "calcular" },
  { href: "/calculadora", label: "Infusión", icono: "gota" },
  { href: "/tci", label: "TCI", icono: "onda" },
  { href: "/guias", label: "Guías", icono: "guia" },
  { href: "/algoritmos", label: "Algoritmos", icono: "algoritmo" },
];

export const MAS: { titulo: string; enlaces: EnlaceNav[] }[] = [
  {
    titulo: "Antes de la cirugía",
    enlaces: [
      { href: "/valoracion", label: "Valoración preanestésica", desc: "Escalas de riesgo y hoja en PDF", icono: "paciente" },
      { href: "/checklist", label: "Lista de verificación", desc: "OMS y re-dosis de antibiótico", icono: "lista" },
    ],
  },
  {
    titulo: "Durante",
    enlaces: [
      { href: "/situacion", label: "¿Qué hago si…?", desc: "Del problema a los pasos y la dosis", icono: "pregunta" },
      { href: "/interacciones", label: "Interacciones", desc: "Compara dos o más fármacos", icono: "interaccion" },
      { href: "/eeg", label: "Firmas EEG", desc: "Patrones del espectrograma", icono: "cerebro" },
    ],
  },
  {
    titulo: "DEC",
    enlaces: [
      { href: "/blog", label: "Blog", icono: "nota" },
      { href: "/about", label: "Acerca del autor", icono: "info" },
      { href: "/soporte", label: "Soporte", icono: "pregunta" },
    ],
  },
];

/** /calculadora (infusión) y /calculadoras son secciones distintas. */
export const activo = (ruta: string, href: string) => ruta === href || ruta.startsWith(href + "/");

/** Abre la búsqueda global desde cualquier botón. */
export const EVENTO_BUSCAR = "dec:buscar";
