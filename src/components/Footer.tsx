import Link from "next/link";
import { FooterQuip } from "./FooterQuip";

const COLUMNAS: { titulo: string; enlaces: [string, string][] }[] = [
  {
    titulo: "Herramientas",
    enlaces: [["/farmacos", "Fármacos"], ["/calculadoras", "Calculadoras"], ["/guias", "Guías"], ["/algoritmos", "Algoritmos"], ["/codigo", "Código azul"]],
  },
  {
    titulo: "DEC",
    enlaces: [["/about", "Acerca del autor"], ["/blog", "Blog"], ["/pro", "¿Es gratis?"], ["/soporte", "Soporte y ayuda"], ["mailto:errores@decanestesia.com", "Reportar un error"]],
  },
  {
    titulo: "Legal",
    enlaces: [["/legal/aviso-medico", "Aviso médico"], ["/legal/terminos", "Términos"], ["/legal/privacidad", "Privacidad"], ["/legal/cookies", "Cookies"]],
  },
];

export function Footer() {
  return (
    <footer className="pie no-print">
      <div className="wrap pie-columnas">
        <div className="pie-marca">
          <strong>DEC</strong>
          <p>Diluciones, Dosis &amp; Cálculos Anestésicos. Referencia de apoyo para profesionales de la salud; no sustituye el juicio clínico.</p>
          <p>© 2026 Dr. Jophiel Espaillat Caldentey</p>
        </div>
        {COLUMNAS.map((c) => (
          <nav key={c.titulo} aria-label={c.titulo}>
            <h2>{c.titulo}</h2>
            {c.enlaces.map(([href, t]) => <Link key={href} href={href}>{t}</Link>)}
          </nav>
        ))}
      </div>
      <div className="wrap"><FooterQuip /></div>
    </footer>
  );
}
