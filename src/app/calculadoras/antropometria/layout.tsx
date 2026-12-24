import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Antropometría",
  description: "IMC, peso ideal, magro y ajustado, superficie corporal y volemia.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
