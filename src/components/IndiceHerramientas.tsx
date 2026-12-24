"use client";

// Índice común de calculadoras, guías y algoritmos: agrupado y con filtro.

import Link from "next/link";
import { useState } from "react";
import { porGrupo, type Herramienta } from "@/lib/herramientas";
import { Icono } from "./Icono";

const plano = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export function IndiceHerramientas({ lista, que }: { lista: Herramienta[]; que: string }) {
  const [q, setQ] = useState("");
  const palabras = plano(q).split(/\s+/).filter(Boolean);
  const vistas = lista.filter((h) => {
    const t = plano(`${h.titulo} ${h.resumen} ${h.sigla} ${h.grupo}`);
    return palabras.every((p) => t.includes(p));
  });
  return (
    <>
      <div className="search-box" style={{ maxWidth: 460, marginBottom: "1.5rem" }}>
        <span className="search-icon"><Icono n="buscar" t={18} /></span>
        <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={`Filtrar ${que}`} aria-label={`Filtrar ${que}`} />
      </div>
      {vistas.length === 0 && <p style={{ color: "var(--text-2)" }}>Nada coincide con «{q}». Prueba con otra palabra o su sigla.</p>}
      {porGrupo(vistas).map(([grupo, hs]) => (
        <section key={grupo} style={{ marginBottom: "2rem" }}>
          <h2 className="titulo-grupo">{grupo}</h2>
          <div className="rejilla">
            {hs.map((h) => (
              <Link key={h.href} href={h.href} className="tarjeta">
                <span className="tarjeta-titulo">{h.titulo}</span>
                <span className="tarjeta-texto">{h.resumen}</span>
              </Link>
            ))}
          </div>
        </section>
      ))}
    </>
  );
}
