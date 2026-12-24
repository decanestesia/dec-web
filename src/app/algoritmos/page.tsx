import type { Metadata } from "next";
import { IndiceHerramientas } from "@/components/IndiceHerramientas";
import { ALGORITMOS } from "@/lib/herramientas";

export const metadata: Metadata = {
  title: "Algoritmos",
  description: "Vía aérea y reanimación perioperatoria, paso a paso.",
};

export default function Page() {
  return (
    <div className="wrap pagina">
      <header className="cabecera">
        <h1>Algoritmos</h1>
        <p>Vía aérea y reanimación perioperatoria, paso a paso.</p>
      </header>
      <IndiceHerramientas lista={ALGORITMOS} que="algoritmos" />
      <p className="nota">Referencia educativa: no sustituye el entrenamiento en vía aérea ni la simulación.</p>
    </div>
  );
}
