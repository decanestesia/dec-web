"use client";

import { useState } from "react";
import Link from "next/link";
import { Icono } from "@/components/Icono";
import {
  type Drug,
  type DrugCatalog,
  searchDrugs,
  slugify,
} from "@/lib/drugs";
import drugsData from "../../../public/drugs.json";
import { InfusionCalculator } from "@/app/farmacos/[slug]/InfusionCalculator";

const catalog = drugsData as DrugCatalog;
const drugsWithCalc = catalog.drugs.filter(
  (d) => d.infusion?.some((e) => e.dose_max)
);

export default function CalculadoraPage() {
  const [searchQ, setSearchQ] = useState("");
  const [selected, setSelected] = useState<Drug | null>(null);

  const lista = searchQ.trim() ? searchDrugs(drugsWithCalc, searchQ) : drugsWithCalc;

  return (
    <div className="wrap pagina">
      <header className="cabecera">
        <h1>Infusión</h1>
        <p>De dosis a mL/h y de mL/h a dosis, con la mezcla que uses. {drugsWithCalc.length} fármacos.</p>
      </header>

      {selected ? (
        <div style={{ maxWidth: 680 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <h2 style={{ fontSize: "1.4rem", fontWeight: 700 }}>{selected.name}</h2>
            <div style={{ display: "flex", gap: "0.4rem" }}>
              <button type="button" onClick={() => setSelected(null)} className="btn btn-outline btn-sm">Cambiar</button>
              <Link href={`/farmacos/${slugify(selected.name)}`} className="btn btn-outline btn-sm">Ver ficha</Link>
            </div>
          </div>
          <InfusionCalculator key={selected.id} drugName={selected.name} entries={selected.infusion ?? []} />
        </div>
      ) : (
        <>
          <div className="search-box" style={{ marginBottom: "1.25rem" }}>
            <span className="search-icon"><Icono n="buscar" t={18} /></span>
            <input type="search" aria-label="Buscar fármaco para infusión" placeholder="Buscar fármaco" value={searchQ} onChange={(e) => setSearchQ(e.target.value)} />
          </div>
          {lista.length === 0 && (
            <p style={{ color: "var(--text-2)" }}>Ese fármaco no tiene datos de infusión. <Link href="/farmacos" style={{ color: "var(--accent)" }}>Busca su ficha en el catálogo</Link></p>
          )}
          <div className="rejilla">
            {lista.map((d) => (
              <button key={d.id} type="button" onClick={() => { setSelected(d); window.scrollTo(0, 0); }} className="tarjeta" style={{ font: "inherit", textAlign: "left", cursor: "pointer" }}>
                <span className="tarjeta-titulo">{d.name}</span>
                <span className="tarjeta-texto">{d.category}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
