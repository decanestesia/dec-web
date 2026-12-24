#!/usr/bin/env node
// Exporta a JSON los textos que la web guarda en TypeScript (índice de herramientas,
// checklist, situaciones, protocolos de código azul y opciones de la valoración)
// para que la app Android muestre la misma redacción.
// Uso: node scripts/exportar-contenido.mjs <salida.json>
import ts from "typescript";
import fs from "node:fs";

function lee(archivo, ...nombres) {
  const sf = ts.createSourceFile(archivo, fs.readFileSync(archivo, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const usa = sf.statements.filter((n) => ts.isVariableStatement(n) && nombres.includes(n.declarationList.declarations[0].name.getText()));
  const js = ts.transpileModule(usa.map((n) => n.getText().replace(/^export /, "")).join("\n"), { compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None } }).outputText;
  return new Function(`${js}\nreturn {${nombres.join(",")}};`)();
}
const h = lee("src/lib/herramientas.ts", "CALCULADORAS", "GUIAS", "ALGORITMOS");
const c = lee("src/lib/checklist.ts", "WHO_PHASES", "WHO_SOURCE", "ANTIBIOTICS", "ANTIBIOTIC_SOURCE");
const s = lee("src/lib/situaciones.ts", "CATEGORY_LABEL", "SITUATIONS");
const v = lee("src/app/valoracion/ValoracionClient.tsx", "COMORBIDITIES", "ASA_OPTIONS", "MALLAMPATI_OPTIONS", "SURGERY_RISK_OPTIONS", "SURGICAL_SITE_OPTIONS", "FUNCTIONAL_OPTIONS", "MAGNITUDE_OPTIONS", "URGENCY_OPTIONS", "GUPTA_SURGERY_OPTIONS", "CAPRINI_FIELDS");
const p = lee("src/app/codigo/CodigoClient.tsx", "PROTOCOLS");
fs.writeFileSync(process.argv[2], JSON.stringify({ ...h, ...c, ...s, ...p, valoracion: v }));
console.log(h.CALCULADORAS.length, "calculadoras ·", h.GUIAS.length + h.ALGORITMOS.length, "guías ·", s.SITUATIONS.length, "situaciones ·", c.WHO_PHASES.length, "fases ·", p.PROTOCOLS.length, "protocolos");
