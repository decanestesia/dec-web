import type { Metadata } from "next";
import Link from "next/link";
import { CIFRAS, miles } from "@/lib/cifras";

export const metadata: Metadata = {
  title: "Apps para iPhone y Android",
  description: "Las apps de DEC Anestesia para iPhone y Android están en preparación. Mientras tanto, DEC funciona en el navegador de tu teléfono.",
};

export default function AppsPage() {
  return (
    <div className="wrap" style={{ paddingTop: "1.5rem", paddingBottom: "3rem", maxWidth: 680 }}>
      <Link href="/" className="miga">‹ Inicio</Link>
      <h1 style={{ fontSize: "1.7rem", fontWeight: 700, margin: "1rem 0 0.5rem" }}>Apps para iPhone y Android</h1>
      <p style={{ color: "var(--text-1)", lineHeight: 1.7 }}>
        Están en preparación y todavía no se pueden descargar. Mientras tanto, DEC funciona completo en el
        navegador de tu teléfono: {miles(CIFRAS.farmacos)} fármacos, calculadoras, guías y algoritmos.
      </p>
      <h2 style={{ fontSize: "1.15rem", fontWeight: 600, margin: "2rem 0 0.5rem" }}>Ponlo en tu pantalla de inicio</h2>
      <ul style={{ color: "var(--text-1)", lineHeight: 1.8, paddingLeft: "1.2rem" }}>
        <li><strong>iPhone (Safari):</strong> toca Compartir y luego «Agregar a inicio».</li>
        <li><strong>Android (Chrome):</strong> abre el menú ⋮ y toca «Agregar a la pantalla principal».</li>
      </ul>
    </div>
  );
}
