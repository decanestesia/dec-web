"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { anotarReciente, leerRecientes, type Reciente } from "@/lib/recientes";
import { EVENTO_BUSCAR } from "@/lib/nav";
import { Icono } from "./Icono";

/** Va en la ficha: guarda que se abrió. */
export function AnotarReciente({ nombre, href }: Reciente) {
  useEffect(() => anotarReciente({ nombre, href }), [nombre, href]);
  return null;
}

export function Recientes() {
  const [lista, setLista] = useState<Reciente[]>([]);
  useEffect(() => {
    const t = setTimeout(() => setLista(leerRecientes())); // tras hidratar
    return () => clearTimeout(t);
  }, []);
  if (!lista.length) return null;
  return (
    <section className="seccion">
      <h2 className="titulo-grupo">Vistos hace poco</h2>
      <div className="recientes">
        {lista.map((r) => <Link key={r.href} href={r.href}>{r.nombre}</Link>)}
      </div>
    </section>
  );
}

export function BotonBuscar({ children }: { children: React.ReactNode }) {
  return (
    <button type="button" className="buscador-grande" onClick={() => window.dispatchEvent(new Event(EVENTO_BUSCAR))}>
      <Icono n="buscar" color="var(--accent)" /> {children}
    </button>
  );
}
