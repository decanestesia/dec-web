import type { Metadata, Viewport } from "next";
import "./globals.css";
import { UserMenu } from "@/components/UserMenu";
import { ThemeProvider } from "@/components/ThemeProvider";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { CommandPalette } from "@/components/CommandPalette";
import { PatientProvider } from "@/lib/patient/PatientContext";
import { PatientBar } from "@/components/PatientBar";
import { getUser } from "@/lib/auth";
import { CIFRAS, miles } from "@/lib/cifras";
import { SIN_MURO } from "@/lib/acceso";

export const viewport: Viewport = {
  themeColor: "#0d0f14",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export const metadata: Metadata = {
  title: {
    default: "DEC — Diluciones, Dosis & Cálculos Anestésicos",
    template: "%s | DEC Anestesia",
  },
  description:
    `Referencia clínica para anestesia y cuidados críticos: ${miles(CIFRAS.farmacos)} fármacos con dosis y farmacología, ${CIFRAS.calculadoras} calculadoras, ${CIFRAS.guias} guías y ${CIFRAS.algoritmos} algoritmos. Gratis con tu cuenta.`,
  keywords: [
    "anestesiología",
    "fármacos",
    "dosis",
    "diluciones",
    "cuidados críticos",
    "UCI",
    "infusión",
    "vasopresores",
    "opioides",
    "calculadora",
    "ROTEM",
    "TEG",
    "farmacología clínica",
    "interacciones",
    "embarazo categoría FDA",
  ],
  authors: [{ name: "Dr. Jophiel Espaillat C." }],
  creator: "Dr. Jophiel Espaillat C.",
  metadataBase: new URL("https://decanestesia.com"),
  openGraph: {
    title: "DEC — Diluciones, Dosis & Cálculos Anestésicos",
    description:
      `${miles(CIFRAS.farmacos)} fármacos, ${CIFRAS.calculadoras} calculadoras y ${CIFRAS.guias} guías para anestesia y cuidados críticos.`,
    type: "website",
    locale: "es_LA",
    siteName: "DEC Anestesia",
    url: "https://decanestesia.com",
  },
  twitter: {
    card: "summary_large_image",
    title: "DEC Anestesia",
    description:
      `${miles(CIFRAS.farmacos)} fármacos, calculadoras y guías para anestesia.`,
  },
  manifest: "/manifest.json",
  robots: { index: true, follow: true },
  other: {
    "apple-mobile-web-app-capable": "yes",
    "apple-mobile-web-app-status-bar-style": "black-translucent",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const conSesion = SIN_MURO || (await getUser()) !== null;
  return (
    <html lang="es" suppressHydrationWarning>
      <body className={"min-h-screen flex flex-col " + (conSesion ? "con-barra" : "")}>
        <ThemeProvider>
          {/* Navbar recibe UserMenu como userSlot — UserMenu es server
              component (lee la sesión), Navbar es client component (theme toggle).
              Next.js permite pasar server components como props a client components. */}
          <PatientProvider>
            <Navbar conSesion={conSesion} userSlot={<UserMenu />} />
            <PatientBar />
            <main className="flex-1">{children}</main>
          </PatientProvider>
          <Footer />
          {conSesion && <CommandPalette />}
        </ThemeProvider>
      </body>
    </html>
  );
}
