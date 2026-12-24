"use client";

// ============================================================
// PatientBar — paciente activo. Aparece solo donde el peso, la talla o la
// edad se usan (calculadoras, infusión, TCI, código, valoración y fichas).
// Los datos viven en este dispositivo; exportar/importar es del usuario.
// ============================================================

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { usePatient, type Sex, type WeightType } from "@/lib/patient/PatientContext";
import { openPatientReport } from "@/lib/patient/patientReport";
import { NumInput } from "./NumInput";
import { Icono } from "./Icono";

const RUTAS = /^\/(calculadoras\/.+|calculadora|tci|codigo|valoracion|farmacos\/.+)$/;
const TIPOS: { key: WeightType; label: string }[] = [
  { key: "real", label: "Real" },
  { key: "ideal", label: "Ideal" },
  { key: "adjusted", label: "Ajustado" },
  { key: "lean", label: "Magro" },
];
const num = (v: number | null, d = 0) => (v == null || Number.isNaN(v) ? "—" : String(Number(v.toFixed(d))));

export function PatientBar() {
  const ruta = usePathname();
  const p = usePatient();
  const [open, setOpen] = useState(false);
  const [guardados, setGuardados] = useState(false);
  const [aviso, setAviso] = useState("");
  if (!RUTAS.test(ruta)) return null;

  const { active, derived, weightType } = p;
  const usado = derived[weightType] ?? null;
  const resumen = [
    active.label,
    active.weightKg != null ? `${num(active.weightKg, 1)} kg` : "sin peso",
    active.heightCm != null && `${num(active.heightCm)} cm`,
    active.ageYears != null && `${num(active.ageYears, 1)} años`,
    weightType !== "real" && usado != null && `usa ${TIPOS.find((t) => t.key === weightType)!.label.toLowerCase()}: ${num(usado, 1)} kg`,
  ].filter(Boolean).join(" · ");

  return (
    <div className="paciente no-print">
      <div className="wrap paciente-fila">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="paciente-abrir">
          <Icono n="paciente" t={18} color="var(--accent)" />
          <span>{resumen}</span>
        </button>
        <button type="button" onClick={() => setOpen(!open)} className="btn btn-outline btn-sm">{open ? "Listo" : "Editar"}</button>
      </div>

      {open && (
        <div className="wrap paciente-panel">
          <div className="paciente-campos">
            <label>Peso (kg)<NumInput value={active.weightKg} onValue={(v) => p.setActive({ weightKg: v })} /></label>
            <label>Talla (cm)<NumInput value={active.heightCm} onValue={(v) => p.setActive({ heightCm: v })} /></label>
            <label>Edad (años)<NumInput value={active.ageYears} onValue={(v) => p.setActive({ ageYears: v })} /></label>
            <label>Sexo
              <select value={active.sex} onChange={(e) => p.setActive({ sex: e.target.value as Sex })}>
                <option value="male">Masculino</option>
                <option value="female">Femenino</option>
              </select>
            </label>
            <label>Nombre o alias<input value={active.label} onChange={(e) => p.setActive({ label: e.target.value })} /></label>
            <label>Expediente (opcional)<input value={active.mrn ?? ""} onChange={(e) => p.setActive({ mrn: e.target.value })} /></label>
          </div>

          <div className="paciente-tipo">
            Peso que usan las calculadoras
            <div className="segmentos">
              {TIPOS.map((t) => (
                <button key={t.key} type="button" aria-pressed={weightType === t.key} onClick={() => p.setWeightType(t.key)}>
                  {t.label}<small>{num(derived[t.key], 1)} kg</small>
                </button>
              ))}
            </div>
            <span>IMC {num(derived.bmi, 1)} · superficie corporal {num(derived.bsa, 2)} m²</span>
          </div>

          <div className="paciente-acciones">
            <Accion onClick={() => { p.savePatient(); setAviso("Guardado en este dispositivo."); }}>Guardar</Accion>
            <Accion onClick={() => setGuardados(!guardados)}>Guardados ({p.saved.length})</Accion>
            <Accion onClick={() => { p.newPatient(); setAviso(""); }}>Nuevo</Accion>
            <Accion onClick={() => openPatientReport(active)}>Informe PDF</Accion>
            <Accion onClick={() => descargar(p.exportJSON())}>Exportar</Accion>
            <label className="btn btn-outline btn-sm">
              Importar
              <input type="file" accept="application/json" className="sr-only" onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) { p.importJSON(await f.text()); setAviso("Archivo leído."); }
              }} />
            </label>
            <Link href="/valoracion" className="btn btn-outline btn-sm">Valoración</Link>
          </div>
          {aviso && <p role="status" style={{ marginTop: "0.4rem", color: "var(--text-2)" }}>{aviso}</p>}
          {guardados && (
            <div className="paciente-guardados">
              {p.saved.length === 0 && <div style={{ padding: "0.75rem", color: "var(--text-2)" }}>Todavía no has guardado pacientes.</div>}
              {p.saved.map((s) => (
                <div key={s.id}>
                  <button type="button" onClick={() => { p.loadPatient(s.id); setGuardados(false); }}>{s.label || "Sin nombre"} · {num(s.weightKg, 1)} kg</button>
                  <button type="button" onClick={() => p.deletePatient(s.id)} aria-label={`Borrar ${s.label || "paciente"}`} style={{ color: "var(--red)" }}>Borrar</button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function Accion({ onClick, children }: { onClick: () => void; children: React.ReactNode }) {
  return <button type="button" onClick={onClick} className="btn btn-outline btn-sm">{children}</button>;
}

function descargar(json: string) {
  const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = "dec-pacientes.json";
  a.click();
  URL.revokeObjectURL(url);
}
