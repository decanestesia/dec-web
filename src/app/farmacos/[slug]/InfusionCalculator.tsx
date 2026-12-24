"use client";

// Calculadora de infusión en ambos sentidos: dosis → mL/h y mL/h → dosis.
// La mezcla propuesta es editable, porque cada hospital prepara la suya.

import { useState } from "react";
import type { DrugInfusionEntry } from "@/lib/drugs";
import { usePatient } from "@/lib/patient/PatientContext";
import { leerNumero, NumInput } from "@/components/NumInput";
import { cifra, dosisAMlh, esBolo, leerUnidad, mlhADosis, unidadVisible } from "@/lib/infusion";

interface Props { drugName: string; entries: DrugInfusionEntry[] }

export function InfusionCalculator({ drugName, entries }: Props) {
  const infusiones = entries.filter((e) => !esBolo(e));
  const bolos = entries.filter(esBolo);
  const [i, setI] = useState(0);
  const e = infusiones[Math.min(i, infusiones.length - 1)];
  return (
    <div className="panel">
      <div className="panel-body" style={{ display: "grid", gap: "1rem" }}>
        {bolos.map((b) => <p key={b.label} style={{ color: "var(--text-1)" }}>{b.label}</p>)}
        {infusiones.length > 1 && (
          <label className="campo">
            Indicación
            <select className="calc-select" value={i} onChange={(ev) => setI(Number(ev.target.value))}>
              {infusiones.map((x, k) => (
                <option key={k} value={k}>{x.label}: {x.dose_min === x.dose_max ? x.dose_min : `${x.dose_min}–${x.dose_max}`} {unidadVisible(x.dose_unit, x.ampule_presentation)}</option>
              ))}
            </select>
          </label>
        )}
        {e ? <Cuenta key={`${drugName}-${i}`} e={e} titulo={infusiones.length === 1 ? e.label : null} /> : <p style={{ color: "var(--text-2)" }}>Se administra en bolo; no hay infusión continua que calcular.</p>}
        <p className="nota">Verifica la dilución con la ficha técnica y tu farmacia antes de programar la bomba.</p>
      </div>
    </div>
  );
}

function Cuenta({ e, titulo }: { e: DrugInfusionEntry; titulo: string | null }) {
  const { active, setActive } = usePatient();
  const [cantidad, setCantidad] = useState<number | null>(e.ampule_amount);
  const [volumen, setVolumen] = useState<number | null>(e.standard_dilution_ml);
  const [sentido, setSentido] = useState<"dosis" | "ritmo">("dosis");
  const [texto, setTexto] = useState(cifra(e.dose_min).replace(/,/g, ""));

  const unidad = unidadVisible(e.dose_unit, e.ampule_presentation);
  const uAmp = unidadVisible(e.ampule_unit ?? "mg", e.ampule_presentation);
  const porKg = leerUnidad(e.dose_unit)?.porKg ?? false;
  const mezcla = { cantidad: cantidad ?? 0, volumen: volumen ?? 0, unidadAmpolla: e.ampule_unit ?? "mg" };
  const peso = active.weightKg;
  const v = leerNumero(texto);

  const mlh = v == null ? null : sentido === "dosis" ? dosisAMlh(v, e.dose_unit, mezcla, peso) : v;
  const dosis = v == null ? null : sentido === "dosis" ? v : mlhADosis(v, e.dose_unit, mezcla, peso);
  const conc = cantidad && volumen ? cantidad / volumen : null;
  const listo = mlh != null && dosis != null && v! > 0;
  const margen = 1e-9;
  const fuera = !listo ? null
    : dosis > e.dose_max * (1 + margen) ? `Por encima del máximo de referencia (${e.dose_max} ${unidad}).`
    : dosis < e.dose_min * (1 - margen) ? `Por debajo del mínimo de referencia (${e.dose_min} ${unidad}).` : null;

  const cambiar = (a: "dosis" | "ritmo") => {
    if (a === sentido) return;
    const n = a === "dosis" ? dosis : mlh;
    setSentido(a);
    setTexto(n == null || n <= 0 ? "" : String(Number(n.toPrecision(4))));
  };

  return (
    <>
      {titulo && <strong>{titulo}</strong>}
      <div className="campos">
        {porKg && <label className="campo">Peso real (kg)<NumInput className="calc-input" value={peso} onValue={(n) => setActive({ weightKg: n })} placeholder="70" /></label>}
        <label className="campo">Fármaco en la mezcla ({uAmp})<NumInput className="calc-input" value={cantidad} onValue={setCantidad} /></label>
        <label className="campo">Volumen final (mL)<NumInput className="calc-input" value={volumen} onValue={setVolumen} /></label>
      </div>
      <p style={{ color: "var(--text-2)", fontSize: "0.9rem" }}>
        Presentación: {e.ampule_presentation}.
        {conc != null && <> Concentración: <strong style={{ color: "var(--text-0)" }}>{cifra(conc)} {uAmp}/mL</strong>{uAmp === "mg" && conc < 1 && ` (${cifra(conc * 1000)} µg/mL)`}.</>}
      </p>

      <div className="segmentos" role="group" aria-label="Qué dato tienes">
        <button type="button" aria-pressed={sentido === "dosis"} onClick={() => cambiar("dosis")}>Tengo la dosis</button>
        <button type="button" aria-pressed={sentido === "ritmo"} onClick={() => cambiar("ritmo")}>Tengo los mL/h</button>
      </div>
      <label className="campo">
        {sentido === "dosis" ? `Dosis (${unidad}) · referencia ${e.dose_min === e.dose_max ? e.dose_min : `${e.dose_min}–${e.dose_max}`}` : "Ritmo de la bomba (mL/h)"}
        <input className="calc-input" type="text" inputMode="decimal" autoComplete="off" value={texto}
          onChange={(ev) => /^\d*[.,]?\d*$/.test(ev.target.value) && setTexto(ev.target.value)} />
      </label>

      <div className="resultado" aria-live="polite">
        {listo ? (
          <>
            <strong>{sentido === "dosis" ? `${cifra(mlh)} mL/h` : `${cifra(dosis)} ${unidad}`}</strong>
            {sentido === "dosis" && mlh < 1 && <span>Ritmo muy bajo para una bomba: considera una mezcla más diluida.</span>}
            {sentido === "dosis" && mlh > 1200 && <span>Más de 1,200 mL/h: revisa la mezcla o usa infusión rápida.</span>}
            {fuera && <span style={{ color: "var(--amber)", fontWeight: 600 }}>{fuera}</span>}
          </>
        ) : (
          <span>{porKg && !peso ? "Escribe el peso del paciente." : !conc ? "Completa la mezcla." : sentido === "dosis" ? "Escribe la dosis." : "Escribe los mL/h."}</span>
        )}
      </div>
    </>
  );
}
