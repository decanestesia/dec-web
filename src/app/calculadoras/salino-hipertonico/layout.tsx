import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Salino hipertónico",
  description: "Mezclas de cloruro de sodio hipertónico: volúmenes y composición final.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
