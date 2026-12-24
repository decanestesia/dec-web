"use client";

// Búsqueda global (⌘K / Ctrl+K o el botón de la lupa): fármacos, calculadoras,
// guías y algoritmos. El catálogo se descarga la primera vez que se abre.

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { type Drug, searchDrugs, slugify } from "@/lib/drugs";
import { ALGORITMOS, CALCULADORAS, GUIAS, type Herramienta } from "@/lib/herramientas";
import { EVENTO_BUSCAR, MAS } from "@/lib/nav";
import { Icono } from "./Icono";

interface Item { id: string; label: string; hint: string; href: string; group: string }

const plano = (s: string) => s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const de = (lista: Herramienta[], group: string): Item[] =>
  lista.map((h) => ({ id: h.href, label: h.titulo, hint: `${h.sigla} ${h.resumen}`, href: h.href, group }));

const FIJOS: Item[] = [
  { id: "codigo", label: "Código azul", hint: "Paro, crisis, dosis por peso", href: "/codigo", group: "Páginas" },
  { id: "tci", label: "TCI / TIVA", hint: "Propofol, remifentanilo, infusión por objetivo", href: "/tci", group: "Calculadoras" },
  ...de(CALCULADORAS, "Calculadoras"),
  ...de(GUIAS, "Guías"),
  ...de(ALGORITMOS, "Algoritmos"),
  ...MAS.flatMap((g) => g.enlaces.map((e) => ({ id: e.href, label: e.label, hint: e.desc ?? "", href: e.href, group: "Páginas" }))),
];
const INICIALES = ["codigo", "tci", "/calculadora", "/calculadoras/antropometria", "/calculadoras/anestesicos-locales", "/situacion", "/interacciones"];

let catalogo: Promise<Drug[]> | null = null;
const cargar = () =>
  (catalogo ??= fetch("/drugs.json")
    .then((r) => {
      if (!r.ok) throw new Error(String(r.status));
      return r.json();
    })
    .then((d) => d.drugs as Drug[])
    .catch((e) => {
      catalogo = null; // que el siguiente intento vuelva a pedirlo
      throw e;
    }));

export function CommandPalette() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") setOpen(false);
    };
    const abrir = () => setOpen(true);
    window.addEventListener("keydown", onKey);
    window.addEventListener(EVENTO_BUSCAR, abrir);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener(EVENTO_BUSCAR, abrir);
    };
  }, []);

  return open ? <Paleta cerrar={() => setOpen(false)} /> : null;
}

function Paleta({ cerrar }: { cerrar: () => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const [drugs, setDrugs] = useState<Drug[] | null>(null);
  const [fallo, setFallo] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    let vivo = true;
    cargar().then((d) => vivo && setDrugs(d), () => vivo && setFallo(true));
    return () => {
      vivo = false;
    };
  }, []);

  const items = useMemo<Item[]>(() => {
    const palabras = plano(q).split(/\s+/).filter(Boolean);
    if (!palabras.length) return FIJOS.filter((i) => INICIALES.includes(i.id));
    const farm: Item[] = drugs
      ? searchDrugs(drugs, q.trim()).slice(0, 8).map((d) => ({ id: d.id, label: d.name, hint: d.category ?? "", href: `/farmacos/${slugify(d.name)}`, group: "Fármacos" }))
      : [];
    const fijos = FIJOS.filter((i) => palabras.every((p) => plano(`${i.label} ${i.hint}`).includes(p)));
    return [...farm, ...fijos.slice(0, 14)];
  }, [q, drugs]);
  const sel = Math.min(active, Math.max(0, items.length - 1));

  const ir = useCallback((i?: Item) => {
    if (!i) return;
    cerrar();
    router.push(i.href);
  }, [router, cerrar]);

  const teclas = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowDown") { e.preventDefault(); setActive(Math.min(sel + 1, items.length - 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive(Math.max(sel - 1, 0)); }
    else if (e.key === "Enter") { e.preventDefault(); ir(items[sel]); }
  };

  return (
    <div className="paleta-fondo" onClick={cerrar}>
      <div className="paleta" role="dialog" aria-modal="true" aria-label="Buscar" onClick={(e) => e.stopPropagation()} onKeyDown={teclas}>
        <div className="paleta-campo">
          <Icono n="buscar" color="var(--accent)" />
          <input ref={inputRef} type="search" value={q} onChange={(e) => { setQ(e.target.value); setActive(0); }}
            placeholder="Fármaco, calculadora o guía" aria-label="Buscar fármaco, calculadora o guía" autoComplete="off" />
          <button type="button" onClick={cerrar} className="nav-icono" aria-label="Cerrar búsqueda"><Icono n="cerrar" /></button>
        </div>
        <div className="paleta-lista">
          {fallo && <p className="paleta-aviso">No se pudo cargar el catálogo de fármacos. Revisa tu conexión; las herramientas sí aparecen.</p>}
          {!drugs && !fallo && q.trim() !== "" && <p className="paleta-aviso">Cargando fármacos…</p>}
          {items.length === 0 && (drugs || fallo) && <p className="paleta-aviso">Nada coincide con «{q}».</p>}
          {items.map((it, i) => (
            <div key={it.group + it.id}>
              {it.group !== items[i - 1]?.group && <h2>{it.group}</h2>}
              <button type="button" onClick={() => ir(it)} onMouseEnter={() => setActive(i)} data-activo={i === sel || undefined}>
                <span>{it.label}</span>
                {it.group === "Fármacos" && <small>{it.hint}</small>}
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
