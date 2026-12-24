// Comprueba que las listas y cifras de la web coincidan con lo que existe.
// Uso: node scripts/verificar-web.mjs
import { readFileSync, readdirSync, existsSync } from "node:fs";
const fallos = [];
const lee = (f) => readFileSync(new URL(`../${f}`, import.meta.url), "utf8");
const h = lee("src/lib/herramientas.ts");
const hrefs = [...h.matchAll(/href: "([^"]+)"/g)].map((m) => m[1]);
for (const s of ["calculadoras", "guias", "algoritmos"]) {
  for (const d of readdirSync(new URL(`../src/app/${s}`, import.meta.url), { withFileTypes: true }))
    if (d.isDirectory() && !hrefs.includes(`/${s}/${d.name}`)) fallos.push(`falta en herramientas.ts: /${s}/${d.name}`);
}
for (const r of hrefs) if (!existsSync(new URL(`../src/app${r}/page.tsx`, import.meta.url))) fallos.push(`no existe la página: ${r}`);
if (new Set(hrefs).size !== hrefs.length) fallos.push("hay enlaces repetidos en herramientas.ts");
const c = lee("src/lib/cifras.ts");
const n = (k) => Number(c.match(new RegExp(`${k}: (\\d+)`))[1]);
const slim = JSON.parse(lee("public/drugs.json")), full = JSON.parse(lee("public/drugs-full.json"));
const real = { farmacos: slim.drugs.length, categorias: new Set(slim.drugs.map((d) => d.category)).size, infusion: slim.drugs.filter((d) => d.infusion?.some((e) => e.dose_max)).length };
for (const k in real) if (real[k] !== n(k)) fallos.push(`cifras.ts ${k}: dice ${n(k)}, hay ${real[k]}`);
if (full.drugs.length !== slim.drugs.length) fallos.push("drugs.json y drugs-full.json no tienen los mismos fármacos");
console.log(fallos.length ? fallos.join("\n") : `ok · ${hrefs.length} herramientas · ${real.farmacos} fármacos · ${real.infusion} con infusión`);
process.exit(fallos.length ? 1 : 0);
