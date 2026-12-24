"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  type DrugCatalog,
  getCategories,
  getDrugsInCategory,
  searchDrugs,
  slugify,
} from "@/lib/drugs";
import { miles } from "@/lib/cifras";
import { Icono } from "@/components/Icono";
import drugsData from "../../../public/drugs.json";

const catalog = drugsData as DrugCatalog;

export default function FarmacosPage() {
  const [query, setQuery] = useState("");
  const [visibles, setVisibles] = useState(120);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  const categories = useMemo(() => getCategories(catalog.drugs), []);
  const results = useMemo(() => {
    if (query.trim()) return searchDrugs(catalog.drugs, query);
    if (selectedCategory === "__all__")
      return [...catalog.drugs].sort((a, b) =>
        a.name.localeCompare(b.name, "es")
      );
    if (selectedCategory)
      return getDrugsInCategory(catalog.drugs, selectedCategory);
    return [];
  }, [query, selectedCategory]);

  const showCats = !query.trim() && !selectedCategory;

  return (
    <div className="wrap pagina">
      <header className="cabecera">
        <h1>Fármacos</h1>
        <p>{miles(catalog.drugs.length)} fichas en {categories.length} categorías. Busca por nombre, uso o categoría.</p>
      </header>

      <div className="search-box" style={{ marginBottom: "1.25rem" }}>
        <span className="search-icon"><Icono n="buscar" t={18} /></span>
        <input type="search" aria-label="Buscar fármaco" placeholder="Buscar fármaco, uso o categoría" value={query}
          onChange={(e) => { setQuery(e.target.value); if (e.target.value) setSelectedCategory(null); }} />
      </div>

      {selectedCategory && (
        <div style={{ marginBottom: "0.75rem" }}>
          <button type="button" onClick={() => setSelectedCategory(null)} className="miga" style={{ background: "none", border: 0, cursor: "pointer", font: "inherit" }}>
            <Icono n="atras" t={16} /> Categorías
          </button>
          <h2 className="titulo-grupo">{selectedCategory === "__all__" ? "Todos" : selectedCategory} ({miles(results.length)})</h2>
        </div>
      )}
      {query.trim() && (
        <p className="nota" role="status" style={{ marginBottom: "0.75rem" }}>
          {results.length === 0 ? `Nada coincide con «${query}». Prueba con el nombre genérico o la categoría.` : `${miles(results.length)} resultado${results.length === 1 ? "" : "s"}`}
        </p>
      )}

      {showCats && (
        <>
          <div className="rejilla">
            {categories.map((cat) => (
              <button key={cat} type="button" onClick={() => setSelectedCategory(cat)} className="tarjeta fila-categoria">
                <span className="tarjeta-titulo">{cat}</span>
                <span className="tarjeta-texto">{getDrugsInCategory(catalog.drugs, cat).length}</span>
              </button>
            ))}
          </div>
          <button type="button" onClick={() => setSelectedCategory("__all__")} className="btn btn-outline" style={{ width: "100%", marginTop: "0.75rem" }}>
            Ver todos por orden alfabético
          </button>
        </>
      )}

      {results.length > 0 && (
        <div className="rejilla">
          {results.slice(0, visibles).map((d) => (
            <Link key={d.id} href={`/farmacos/${slugify(d.name)}`} prefetch={false} className="tarjeta">
              <span className="tarjeta-titulo">{d.name}</span>
              <span className="tarjeta-texto">{d.category}{d.infusion?.some((e) => e.dose_max) ? " · con infusión" : ""}</span>
            </Link>
          ))}
        </div>
      )}
      {results.length > visibles && (
        <button type="button" onClick={() => setVisibles(visibles + 120)} className="btn btn-outline" style={{ width: "100%", marginTop: "0.75rem" }}>
          Mostrar más ({miles(results.length - visibles)} restantes)
        </button>
      )}
    </div>
  );
}
