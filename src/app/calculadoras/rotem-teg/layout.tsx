import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ROTEM y TEG",
  description: "Interpretación de pruebas viscoelásticas con sus puntos de corte.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
