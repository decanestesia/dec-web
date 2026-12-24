import type { Metadata } from "next";
import { IndiceHerramientas } from "@/components/IndiceHerramientas";
import { GUIAS } from "@/lib/herramientas";

export const metadata: Metadata = {
  title: "Guías clínicas",
  description: "Crisis y manejo perioperatorio en pasos, con dosis, umbrales y referencias.",
};

export default function Page() {
  return (
    <div className="wrap pagina">
      <header className="cabecera">
        <h1>Guías clínicas</h1>
        <p>Crisis y manejo perioperatorio en pasos, con dosis, umbrales y referencias.</p>
      </header>
      <IndiceHerramientas lista={GUIAS} que="guías" />
      <p className="nota">Referencia clínica: no sustituye los protocolos de tu institución.</p>
    </div>
  );
}
