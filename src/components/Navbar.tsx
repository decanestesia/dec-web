"use client";

// Barra superior y, en el teléfono con sesión, barra inferior.
// Lo que se usa a diario está a un toque; el resto vive en «Más».

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useTheme } from "./ThemeProvider";
import { Icono } from "./Icono";
import { EVENTO_BUSCAR, MAS, PRINCIPAL, activo } from "@/lib/nav";

const buscar = () => window.dispatchEvent(new Event(EVENTO_BUSCAR));

export function Navbar({ userSlot, conSesion }: { userSlot?: ReactNode; conSesion: boolean }) {
  const { theme, toggle } = useTheme();
  const ruta = usePathname();
  const [abiertoEn, setAbiertoEn] = useState<string | null>(null);
  const abierto = abiertoEn === ruta; // cambiar de página lo cierra solo
  const cerrar = () => setAbiertoEn(null);
  const alternar = () => setAbiertoEn(abierto ? null : ruta);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e: MouseEvent) => {
      const t = e.target as Element;
      if (!panel.current?.contains(t) && !t.closest("[data-mas]")) setAbiertoEn(null);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setAbiertoEn(null);
    document.addEventListener("mousedown", fuera);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", fuera);
      document.removeEventListener("keydown", esc);
    };
  }, [abierto]);

  const enMas = MAS.some((g) => g.enlaces.some((e) => activo(ruta, e.href)));

  return (
    <>
      <nav className="nav no-print" aria-label="Principal">
        <div className="wrap nav-fila">
          <Link href="/" className="nav-marca" aria-label="DEC, inicio">DEC</Link>

          {conSesion && (
            <div className="nav-enlaces">
              {PRINCIPAL.map((e) => (
                <Link key={e.href} href={e.href} aria-current={activo(ruta, e.href) ? "page" : undefined} className="nav-link">
                  {e.label}
                </Link>
              ))}
              <button type="button" data-mas onClick={alternar} aria-expanded={abierto} aria-current={enMas ? "page" : undefined} className="nav-link">
                Más <Icono n="abajo" t={14} />
              </button>
            </div>
          )}

          <div className="nav-derecha">
            {conSesion && (
              <button type="button" onClick={buscar} className="nav-icono" aria-label="Buscar (⌘K)" title="Buscar (⌘K)">
                <Icono n="buscar" />
              </button>
            )}
            <Link href="/codigo" className="nav-codigo" aria-current={activo(ruta, "/codigo") ? "page" : undefined}>
              <Icono n="alerta" t={16} /> Código azul
            </Link>
            <button type="button" onClick={toggle} className="nav-icono nav-tema" aria-label={`Cambiar a tema ${theme === "dark" ? "claro" : "oscuro"}`}>
              <Icono n={theme === "dark" ? "sol" : "luna"} t={18} />
            </button>
            {userSlot}
          </div>
        </div>
      </nav>

      {abierto && (
        <div ref={panel} className="mas-panel no-print" role="dialog" aria-label="Más secciones">
          <div className="mas-principal">
            {PRINCIPAL.map((e) => (
              <Link key={e.href} href={e.href} onClick={cerrar} className="mas-item">
                <Icono n={e.icono} color="var(--accent)" /> <span>{e.label}</span>
              </Link>
            ))}
          </div>
          {MAS.map((g) => (
            <div key={g.titulo} className="mas-grupo">
              <h2>{g.titulo}</h2>
              {g.enlaces.map((e) => (
                <Link key={e.href} href={e.href} onClick={cerrar} className="mas-item">
                  <Icono n={e.icono} color="var(--accent)" />
                  <span>{e.label}{e.desc && <small>{e.desc}</small>}</span>
                </Link>
              ))}
            </div>
          ))}
          <button type="button" onClick={toggle} className="mas-item mas-tema">
            <Icono n={theme === "dark" ? "sol" : "luna"} color="var(--accent)" />
            <span>Tema {theme === "dark" ? "claro" : "oscuro"}</span>
          </button>
        </div>
      )}

      {conSesion && (
        <nav className="barra-inferior no-print" aria-label="Accesos rápidos">
          <Tab href="/farmacos" n="farmaco" ruta={ruta}>Fármacos</Tab>
          <Tab href="/calculadoras" n="calcular" ruta={ruta} extra={["/calculadora", "/tci"]}>Calcular</Tab>
          <Tab href="/codigo" n="alerta" ruta={ruta} rojo>Código</Tab>
          <Tab href="/guias" n="guia" ruta={ruta} extra={["/algoritmos"]}>Guías</Tab>
          <button type="button" data-mas onClick={alternar} aria-expanded={abierto} aria-current={enMas ? "page" : undefined}>
            <Icono n={abierto ? "cerrar" : "mas"} t={22} />
            Más
          </button>
        </nav>
      )}
    </>
  );
}

function Tab({ href, n, ruta, extra = [], rojo, children }: {
  href: string; n: Parameters<typeof Icono>[0]["n"]; ruta: string; extra?: string[]; rojo?: boolean; children: ReactNode;
}) {
  const on = [href, ...extra].some((h) => activo(ruta, h));
  return (
    <Link href={href} aria-current={on ? "page" : undefined} className={rojo ? "rojo" : undefined}>
      <Icono n={n} t={22} />
      {children}
    </Link>
  );
}
