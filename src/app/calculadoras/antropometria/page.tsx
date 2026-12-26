"use client";

// ============================================================
// Antropometría — port de la calculadora iOS a la web
// FUENTE: Calculator/ContentView.swift + Calculator/CalculatorEngine.swift
// Cada fórmula, coeficiente, umbral e interpretación se copia
// EXACTAMENTE del Swift. No inventar. No redondear distinto.
// ============================================================

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePatient } from "@/lib/patient/PatientContext";
import { InputDecimal } from "@/components/NumInput";

// ------------------------------------------------------------
// Tipos / enums — port de CalculatorEngine.swift:8-27
// ------------------------------------------------------------

// port de CalculatorEngine.swift:8-12
type Sex = "male" | "female";
const SEX_LABEL: Record<Sex, string> = {
  male: "Masculino",
  female: "Femenino",
};

// port de CalculatorEngine.swift:14-21
type Race = "white" | "mexican" | "hispanic" | "black" | "other";
const RACE_LABEL: Record<Race, string> = {
  white: "Blanca",
  mexican: "Mexicoamericana",
  hispanic: "Hispana / latinoamericana",
  black: "Negra / afrodescendiente",
  other: "Otra",
};
const RACE_ORDER: Race[] = ["white", "mexican", "hispanic", "black", "other"];

// port de CalculatorEngine.swift:23-27
type TBVMethod = "age" | "sex";
const TBV_METHOD_LABEL: Record<TBVMethod, string> = {
  age: "Ajuste por edad",
  sex: "Ajuste por sexo",
};

// ------------------------------------------------------------
// Motor de cálculo — port de CalculatorEngine.swift:51-145
// ------------------------------------------------------------

interface CalcInputs {
  heightCm: number | null;
  weightKg: number | null;
  ageYears: number | null;
  sex: Sex;
  hctPercent: number | null;
  race: Race;
  targetBMI: number;
  tbvMethod: TBVMethod;
  cohortHctPercent: number;
}

interface CalcOutputs {
  bmi: number;
  bmiClass: string;
  ibw: number;
  lbm: number;
  tbvMl: number;
  abw: number;
  pspMl: number | null;
}

// port de CalculatorEngine.swift:85-88
function BMI(weightKg: number, heightCm: number): number {
  const hm = heightCm / 100.0;
  return weightKg / (hm * hm);
}

// port de CalculatorEngine.swift:90-93
function IBW(heightCm: number, targetBMI: number): number {
  const hm = heightCm / 100.0;
  return 2.2 * targetBMI + 3.5 * targetBMI * (hm - 1.5);
}

// port de CalculatorEngine.swift:95-118
function LBM(
  sex: Sex,
  ageYears: number,
  heightCm: number,
  weightKg: number,
  race: Race
): number {
  // port de CalculatorEngine.swift:96-98
  const menAdj: Record<Race, number> = {
    mexican: -0.441,
    hispanic: 0.32,
    black: 1.821,
    other: -0.784,
    white: 0,
  };
  // port de CalculatorEngine.swift:99-101
  const womenAdj: Record<Race, number> = {
    mexican: -0.448,
    hispanic: -0.047,
    black: 1.128,
    other: -0.384,
    white: 0,
  };

  switch (sex) {
    // port de CalculatorEngine.swift:104-109
    case "male":
      return (
        -14.729 -
        0.071 * ageYears +
        0.21 * heightCm +
        0.468 * weightKg +
        (menAdj[race] ?? 0)
      );
    // port de CalculatorEngine.swift:111-116
    case "female":
      return (
        -14.292 -
        0.046 * ageYears +
        0.201 * heightCm +
        0.347 * weightKg +
        (womenAdj[race] ?? 0)
      );
  }
}

// port de CalculatorEngine.swift:120-127
function TBV(
  ibwKg: number,
  sex: Sex,
  ageYears: number,
  method: TBVMethod
): number {
  switch (method) {
    case "age":
      return ibwKg * (ageYears < 65 ? 70 : 60);
    case "sex":
      return ibwKg * (sex === "male" ? 75 : 65);
  }
}

// port de CalculatorEngine.swift:129-131
function PSP(
  tbvMl: number,
  hctPercent: number,
  cohortHctPercent: number
): number {
  // Clamp a >=0: si el Hct del paciente ya está por debajo del objetivo/cohorte,
  // no hay margen de pérdida permisible (evita mostrar valores negativos absurdos).
  return Math.max(0, tbvMl * ((hctPercent - cohortHctPercent) / hctPercent));
}

// port de CalculatorEngine.swift:133-135
function ABW(ibwKg: number, weightKg: number): number {
  return weightKg <= ibwKg ? weightKg : ibwKg + 0.4 * (weightKg - ibwKg);
}

// port de CalculatorEngine.swift:137-144
function classifyBMI(bmi: number): string {
  if (bmi < 18.5) return "Bajo peso";
  if (bmi < 25) return "Normopeso";
  if (bmi < 30) return "Sobrepeso";
  if (bmi < 35) return "Obesidad clase 1";
  if (bmi < 40) return "Obesidad clase 2";
  return "Obesidad clase 3";
}

// port de CalculatorEngine.swift:53-83
function compute(input: CalcInputs): CalcOutputs | null {
  // guard: talla > 0, peso > 0, edad > 0, BMI objetivo > 0
  if (
    input.heightCm === null ||
    !(input.heightCm > 0) ||
    input.weightKg === null ||
    !(input.weightKg > 0) ||
    input.ageYears === null ||
    !(input.ageYears > 0) ||
    !(input.targetBMI > 0)
  ) {
    return null;
  }

  const h = input.heightCm;
  const w = input.weightKg;
  const a = input.ageYears;

  const bmi = BMI(w, h);
  const ibw = IBW(h, input.targetBMI);
  const lbm = LBM(input.sex, a, h, w, input.race);
  const tbv = TBV(ibw, input.sex, a, input.tbvMethod);
  const abw = ABW(ibw, w);

  let psp: number | null;
  if (input.hctPercent !== null && input.hctPercent > 0) {
    psp = PSP(tbv, input.hctPercent, input.cohortHctPercent);
  } else {
    psp = null;
  }

  return {
    bmi,
    bmiClass: classifyBMI(bmi),
    ibw,
    lbm,
    tbvMl: tbv,
    abw,
    pspMl: psp,
  };
}

// ------------------------------------------------------------
// Parsing — port de ContentView.swift:35-39
// acepta coma o punto como separador decimal
// ------------------------------------------------------------
function parseDouble(text: string): number | null {
  const raw = text.trim();
  if (raw.length === 0) return null;
  const n = Number(raw.replace(",", "."));
  return Number.isNaN(n) ? null : n;
}

// Cohorte Hcto: rango 10...40 — port de ContentView.swift:114
const COHORT_RANGE: number[] = Array.from({ length: 40 - 10 + 1 }, (_, i) => 10 + i);

// ------------------------------------------------------------
// Página
// ------------------------------------------------------------
const FUENTES = [
  "IMC y clases de peso: World Health Organization. Obesity: preventing and managing the global epidemic. WHO Tech Rep Ser 2000;894:i-xii,1-253. PMID 11234459",
  "Peso ideal a un IMC objetivo: Peterson CM, et al. Universal equation for estimating ideal body weight and body weight at any BMI. Am J Clin Nutr 2016;103(5):1197-1203. PMID 27030535 · doi:10.3945/ajcn.115.121178",
  "Fe de erratas de Peterson 2016: Am J Clin Nutr 2017;105(3):772. PMID 28251943 · doi:10.3945/ajcn.116.151985",
  "Masa magra (ecuaciones NHANES por sexo y etnia): Lee DH, et al. Br J Nutr 2017;118(10):858-866. PMID 29110742 · doi:10.1017/s0007114517002665",
  "Peso ajustado (IBW + 0.4 × exceso): Bauer LA, et al. Eur J Clin Pharmacol 1983;24:643-647. PMID 6873144 · doi:10.1007/bf00542215",
  "Volemia (IBW × 70 mL/kg <65 años, × 60 ≥65; o × 75/65 por sexo): Muraki R, et al. Interact Cardiovasc Thorac Surg 2018;27(6):802-807. PMID 29873728 · doi:10.1093/icvts/ivy173",
  "Pérdida permisible: forma simplificada VSC × (Hcto − Hcto mínimo) / Hcto. Versión corregida por hemodilución: Gross JB. Anesthesiology 1983;58:277-280. PMID 6829965 · doi:10.1097/00000542-198303000-00016",
];

export default function AntropometriaPage() {
  // Peso/talla/edad/sexo viven en el PACIENTE ACTIVO (barra superior).
  // Antropometría es el punto de ENTRADA: lee y escribe bidireccional +
  // reactivo, para que poblar aquí actualice la barra y toda calculadora.
  const { active, setActive } = usePatient();

  // Solo lo específico de esta calculadora es estado local.
  // port de ContentView.swift:18-28 (defaults: BMI objetivo "22", cohorte 30)
  const [hctText, setHctText] = useState("");
  const [targetBmiText, setTargetBmiText] = useState("22");
  const [cohortHct, setCohortHct] = useState(30);
  const [race, setRace] = useState<Race>("white");
  const [tbvMethod, setTbvMethod] = useState<TBVMethod>("age");

  // port de ContentView.swift:41-53
  const inputs: CalcInputs = useMemo(
    () => ({
      heightCm: active.heightCm,
      weightKg: active.weightKg,
      ageYears: active.ageYears,
      sex: active.sex,
      hctPercent: parseDouble(hctText),
      race,
      targetBMI: parseDouble(targetBmiText) ?? 22,
      tbvMethod,
      cohortHctPercent: cohortHct,
    }),
    [active.heightCm, active.weightKg, active.ageYears, active.sex, hctText, targetBmiText, race, tbvMethod, cohortHct]
  );

  // port de ContentView.swift:55
  const outputs = useMemo(() => compute(inputs), [inputs]);

  // port de ContentView.swift:85-89
  // Limpia el paciente activo (talla/peso/edad) + campos locales.
  const clearAll = () => {
    setActive({ heightCm: null, weightKg: null, ageYears: null });
    setHctText("");
    setTargetBmiText("22");
  };

  const labelStyle: React.CSSProperties = {
    color: "var(--text-3)",
    fontSize: "0.78rem",
    display: "block",
    marginBottom: "0.25rem",
  };

  return (
    <div
      className="wrap"
      style={{ paddingTop: "1.5rem", paddingBottom: "3rem", maxWidth: 760 }}
    >
      <Link href="/calculadoras" className="miga">
        ‹ Calculadoras
      </Link>

      {/* Header estándar */}
      <div style={{ marginBottom: "1.25rem" }}>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 700 }}>Antropometría</h1>
        <p
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.82rem",
            marginTop: "0.25rem",
            lineHeight: 1.7,
          }}
        >
          IMC · peso ideal, ajustado y magro · volumen sanguíneo · pérdida permisible
        </p>
      </div>

      {/* ==================== DATOS DEL PACIENTE ==================== */}
      <div className="panel" style={{ marginBottom: "1rem" }}>
        <div className="panel-header">
          <span className="dot" /> Datos del paciente
        </div>
        <div className="panel-body" style={{ display: "grid", gap: "0.75rem" }}>
          <p
            className="mono"
            style={{ color: "var(--text-3)", fontSize: "0.78rem", }}
          >
            Usa el paciente activo (barra superior) — editar aquí actualiza la barra y todas las calculadoras
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(2, 1fr)",
              gap: "0.75rem",
            }}
          >
            {/* Talla */}
            <div>
              <label className="mono" style={labelStyle}>
                Talla (cm)
              </label>
              <InputDecimal
                type="number"
                inputMode="decimal"
                className="calc-input mono"
                placeholder="170"
                value={active.heightCm ?? ""}
                onChange={(e) => setActive({ heightCm: parseDouble(e.target.value) })}
                min={0}
                step="any"
              />
            </div>

            {/* Peso real */}
            <div>
              <label className="mono" style={labelStyle}>
                Peso real (kg)
              </label>
              <InputDecimal
                type="number"
                inputMode="decimal"
                className="calc-input mono"
                placeholder="72.5"
                value={active.weightKg ?? ""}
                onChange={(e) => setActive({ weightKg: parseDouble(e.target.value) })}
                min={0}
                step="any"
              />
            </div>

            {/* Edad */}
            <div>
              <label className="mono" style={labelStyle}>
                Edad (años)
              </label>
              <InputDecimal
                type="number"
                inputMode="decimal"
                className="calc-input mono"
                placeholder="45"
                value={active.ageYears ?? ""}
                onChange={(e) => setActive({ ageYears: parseDouble(e.target.value) })}
                min={0}
                step="any"
              />
            </div>

            {/* Hcto (opcional) */}
            <div>
              <label className="mono" style={labelStyle}>
                Hcto (%){" "}
                <span style={{ color: "var(--text-3)", textTransform: "none" }}>
                  — opcional
                </span>
              </label>
              <InputDecimal
                type="number"
                inputMode="decimal"
                className="calc-input mono"
                placeholder="Opcional"
                value={hctText}
                onChange={(e) => setHctText(e.target.value)}
                min={0}
                step="any"
              />
            </div>

            {/* BMI objetivo */}
            <div>
              <label className="mono" style={labelStyle}>
                IMC objetivo
              </label>
              <InputDecimal
                type="number"
                inputMode="decimal"
                className="calc-input mono"
                placeholder="22"
                value={targetBmiText}
                onChange={(e) => setTargetBmiText(e.target.value)}
                min={0}
                step="any"
              />
            </div>

            {/* Sexo (segmented) — port de ContentView.swift:100-103 */}
            <div>
              <label className="mono" style={labelStyle}>
                Sexo
              </label>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "1px",
                  background: "var(--border)",
                  border: "1px solid var(--border)",
                }}
              >
                {(Object.keys(SEX_LABEL) as Sex[]).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setActive({ sex: s })}
                    className="mono"
                    style={{
                      padding: "0.5rem 0.25rem",
                      fontSize: "0.82rem",
                      cursor: "pointer",
                      border: "none",
                      background: s === active.sex ? "var(--accent)" : "var(--bg-1)",
                      color: s === active.sex ? "var(--sobre-color)" : "var(--text-2)",
                      transition: "all 0.15s",
                    }}
                  >
                    {SEX_LABEL[s]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ==================== CONFIGURACIÓN ==================== */}
      <div className="panel" style={{ marginBottom: "1rem" }}>
        <div className="panel-header">
          <span className="dot" /> Configuración
        </div>
        <div className="panel-body" style={{ display: "grid", gap: "0.75rem" }}>
          {/* Raza/Etnia — port de ContentView.swift:107-109 */}
          <div>
            <label className="mono" style={labelStyle}>
              Población{" "}
              <span style={{ color: "var(--text-3)", textTransform: "none" }}>
                — ajusta la masa magra
              </span>
            </label>
            <select
              className="calc-select mono"
              value={race}
              onChange={(e) => setRace(e.target.value as Race)}
            >
              {RACE_ORDER.map((r) => (
                <option key={r} value={r}>
                  {RACE_LABEL[r]}
                </option>
              ))}
            </select>
          </div>

          {/* Método VSC — port de ContentView.swift:110-112 */}
          <div>
            <label className="mono" style={labelStyle}>
              Volumen sanguíneo
            </label>
            <select
              className="calc-select mono"
              value={tbvMethod}
              onChange={(e) => setTbvMethod(e.target.value as TBVMethod)}
            >
              {(Object.keys(TBV_METHOD_LABEL) as TBVMethod[]).map((m) => (
                <option key={m} value={m}>
                  {TBV_METHOD_LABEL[m]}
                </option>
              ))}
            </select>
          </div>

          {/* Hematocrito mínimo aceptado — port de ContentView.swift:113-115 (rango 10...40) */}
          <div>
            <label className="mono" style={labelStyle}>
              Hematocrito mínimo aceptado
            </label>
            <select
              className="calc-select mono"
              value={cohortHct}
              onChange={(e) => setCohortHct(Number(e.target.value))}
            >
              {COHORT_RANGE.map((v) => (
                <option key={v} value={v}>
                  {v}%
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* ==================== RESULTADOS ==================== */}
      {/* port de ContentView.swift:118-145 — solo si hay outputs */}
      {outputs ? (
        <div className="panel fade-up" style={{ marginBottom: "1rem" }}>
          <div className="panel-header">
            <span className="dot" /> Resultados
          </div>
          <div className="panel-body" style={{ display: "grid", gap: "0.6rem" }}>
            {/* IMC + clasificación — port de ContentView.swift:120 (%.2f) */}
            <ResultRow
              title="IMC"
              value={outputs.bmi.toFixed(2)}
              badge={outputs.bmiClass}
            />
            {active.ageYears != null && active.ageYears < 18 ? (
              <p style={{ color: "var(--amber)", fontSize: "0.85rem", lineHeight: 1.6, margin: 0 }}>
                Menor de 18 años: la clasificación del IMC, el peso ideal, la masa magra y la
                volemia usan fórmulas de adulto. En niños usa percentiles de IMC y volemia por
                edad (≈ 70–90 mL/kg).
              </p>
            ) : null}
            {/* IBW — port de ContentView.swift:121 (%.1f kg) */}
            <ResultRow title="Peso ideal" value={`${outputs.ibw.toFixed(1)} kg`} />
            {/* LBM — port de ContentView.swift:122 (%.1f kg) */}
            <ResultRow title="Masa magra" value={`${outputs.lbm.toFixed(1)} kg`} />
            {/* ABW — port de ContentView.swift:123 (%.1f kg, badge "fentanilo") */}
            <ResultRow
              title="Peso ajustado"
              value={`${outputs.abw.toFixed(1)} kg`}
              badge="fentanilo"
            />
            {/* VSC — port de ContentView.swift:124 (%.0f mL) */}
            <ResultRow title="Volumen sanguíneo" value={`${outputs.tbvMl.toFixed(0)} mL`} />

            {/* PSP — port de ContentView.swift:126-143 */}
            {outputs.pspMl !== null ? (
              <div
                style={{
                  borderTop: "1px solid var(--border)",
                  paddingTop: "0.6rem",
                  marginTop: "0.2rem",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "baseline",
                    gap: "0.5rem",
                  }}
                >
                  <span
                    className="mono"
                    style={{ color: "var(--text-1)", fontSize: "0.9rem" }}
                  >
                    Pérdida permisible
                  </span>
                  {/* %.0f mL, en negrita, color acento */}
                  <span
                    className="mono"
                    style={{
                      color: "var(--accent)",
                      fontWeight: 700,
                      fontSize: "1rem",
                    }}
                  >
                    {outputs.pspMl.toFixed(0)} mL
                  </span>
                </div>
                {/* subtítulo — port de ContentView.swift:135 */}
                <div
                  className="mono"
                  style={{
                    color: "var(--text-3)",
                    fontSize: "0.78rem",
                    marginTop: "0.2rem",
                  }}
                >
                  volumen sanguíneo × (hematocrito − {cohortHct}) / hematocrito
                </div>
              </div>
            ) : (
              /* port de ContentView.swift:140-142 */
              <div
                className="mono"
                style={{
                  borderTop: "1px solid var(--border)",
                  paddingTop: "0.6rem",
                  marginTop: "0.2rem",
                  color: "var(--text-3)",
                  fontSize: "0.82rem",
                }}
              >
                Escribe el hematocrito para calcular la pérdida permisible
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Si faltan inputs, no mostrar resultados basura — hint */
        <div
          className="mono"
          style={{
            padding: "1.5rem",
            textAlign: "center",
            color: "var(--text-3)",
            fontSize: "0.82rem",
            border: "1px dashed var(--border)",
            background: "var(--bg-1)",
            marginBottom: "1rem",
          }}
        >
          Ingresa talla, peso y edad para calcular.
        </div>
      )}

      {/* Limpiar — port de ContentView.swift:147-149 */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <button
          type="button"
          onClick={clearAll}
          className="btn btn-outline btn-sm"
        >
          Limpiar campos
        </button>
      </div>

      <div className="mono" style={{ color: "var(--text-2)", fontSize: "0.78rem", lineHeight: 1.7, marginBottom: "1rem" }}>
        <div style={{ color: "var(--text-1)", fontWeight: 600 }}>Fuentes</div>
        {FUENTES.map((f) => <div key={f}>{f}</div>)}
      </div>

      {/* Disclaimer con humor negro */}
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          textAlign: "center",
          lineHeight: 1.7,
        }}
      >
        {"Fórmulas de literatura aceptada; las fuentes están arriba"}
        <br />
        {"Ajusta según respuesta clínica, comorbilidades y monitorización"}
        <br />
        La responsabilidad clínica final es del profesional
      </p>
    </div>
  );
}

// ------------------------------------------------------------
// Fila de resultado — réplica de compactResult (ContentView.swift:180-197)
// ------------------------------------------------------------
function ResultRow({
  title,
  value,
  badge,
}: {
  title: string;
  value: string;
  badge?: string;
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.5rem",
      }}
    >
      <span
        className="mono"
        style={{ color: "var(--text-1)", fontSize: "0.9rem" }}
      >
        {title}
      </span>
      {badge && (
        <span
          className="mono"
          style={{
            fontSize: "0.78rem",
            padding: "0.1rem 0.4rem",
            background: "var(--bg-3)",
            color: "var(--text-2)",
            border: "1px solid var(--border-hi)",
            borderRadius: "9999px",
            whiteSpace: "nowrap",
          }}
        >
          {badge}
        </span>
      )}
      <span style={{ flex: 1 }} />
      <span
        className="mono"
        style={{
          color: "var(--accent)",
          fontWeight: 600,
          fontSize: "0.95rem",
          whiteSpace: "nowrap",
        }}
      >
        {value}
      </span>
    </div>
  );
}
