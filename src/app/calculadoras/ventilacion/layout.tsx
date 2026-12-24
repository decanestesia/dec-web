import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Ventilación y vía aérea",
  description: "Volumen corriente protector, ventilación minuto, tubo endotraqueal y mascarilla laríngea por peso y edad.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
