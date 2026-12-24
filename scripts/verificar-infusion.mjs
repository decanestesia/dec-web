// Comprueba la conversión de infusión: casos conocidos, ida y vuelta en todo el
// catálogo y que ninguna fila quede sin unidad soportada.
// Uso: node scripts/verificar-infusion.mjs
import { readFileSync } from "node:fs";
import { dosisAMlh, mlhADosis, esBolo } from "../src/lib/infusion.ts";
let mal = 0;
const cerca = (n, a, b) => { if (a == null || Math.abs(a - b) > 1e-6 * Math.max(1, b)) { mal++; console.log("FALLA", n, a, "≠", b); } };
const m = (cantidad, volumen, unidadAmpolla) => ({ cantidad, volumen, unidadAmpolla });
cerca("noradrenalina 0.1 µg/kg/min 70 kg 4mg/250", dosisAMlh(0.1, "µg/kg/min", m(4, 250, "mg"), 70), 26.25);
cerca("adrenalina 4 µg/min 1mg/250", dosisAMlh(4, "µg/min", m(1, 250, "mg"), null), 60);
cerca("vasopresina 0.03 U/min 20U/100", dosisAMlh(0.03, "U/min", m(20, 100, "U"), null), 9);
cerca("propofol 6 mg/kg/h 70 kg 1%", dosisAMlh(6, "mg/kg/h", m(200, 20, "mg"), 70), 42);
cerca("dexmedetomidina 0.7 µg/kg/h 70 kg", dosisAMlh(0.7, "µg/kg/h", m(200, 50, "µg"), 70), 12.25);
cerca("lípidos 0.25 mL/kg/min 70 kg = 1050 mL/h", dosisAMlh(50, "mg/kg/min", m(20000, 100, "mg"), 70), 1050);
let n = 0;
for (const d of JSON.parse(readFileSync("public/drugs.json", "utf8")).drugs)
  for (const e of d.infusion ?? []) {
    if (esBolo(e)) continue;
    const x = m(e.ampule_amount, e.standard_dilution_ml, e.ampule_unit);
    const r = dosisAMlh(e.dose_max, e.dose_unit, x, 70);
    if (r == null) { mal++; console.log("SIN UNIDAD", d.name, e.dose_unit, e.ampule_unit); continue; }
    cerca(d.name + " ida y vuelta", mlhADosis(r, e.dose_unit, x, 70), e.dose_max);
    if (r > 1500) console.log("aviso: volumen poco práctico", d.name, e.label, Math.round(r), "mL/h");
    n++;
  }
console.log(mal ? `${mal} fallos` : `ok · ${n} infusiones`);
process.exit(mal ? 1 : 0);
