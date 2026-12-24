import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Electrolitos y gases",
  description: "Interpretación de electrolitos y gases arteriales, con brecha aniónica y correcciones.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
