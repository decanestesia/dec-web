import type { Metadata } from "next";
import { IndiceHerramientas } from "@/components/IndiceHerramientas";
import { CALCULADORAS } from "@/lib/herramientas";

export const metadata: Metadata = {
  title: "Calculadoras",
  description: "Cálculos perioperatorios con la fórmula y la fuente a la vista.",
};

export default function Page() {
  return (
    <div className="wrap pagina">
      <header className="cabecera">
        <h1>Calculadoras</h1>
        <p>Cálculos perioperatorios con la fórmula y la fuente a la vista.</p>
      </header>
      <IndiceHerramientas lista={CALCULADORAS} que="calculadoras" />
      <p className="nota">Son apoyo al cálculo: verifica el resultado con la ficha técnica y tu protocolo local.</p>
    </div>
  );
}
