"use client";

// ============================================================
// Reversión de bloqueo neuromuscular
// Decide reversor y dosis según profundidad del bloqueo (TOF/PTC)
// y clase de relajante (aminoesteroideo vs benzilisoquinolínico).
//
// LÓGICA CLÍNICA (constantes/umbrales exactos de la especificación
// y de literatura aceptada):
//
// SUGAMMADEX — solo aminoesteroideos (rocuronio, vecuronio). Niveles ASA 2023:
//   - Profundo (PTC ≥ 1, TOF-count 0):                      4 mg/kg (ficha: PTC 1–2).
//   - Moderado con 1 respuesta (TOF-count 1, sin T2): la ficha FDA no lo cubre;
//     ficha EMA: 4 mg/kg desde al menos PTC 1–2 hasta la reaparición de T2.
//     Alternativa: esperar T2 → 2 mg/kg. Dosis menores → recurarización (ficha FDA 5.8).
//   - Moderado (TOF-count 2–3), superficial (TOF-count 4, TOFR < 0.4) y
//     mínimo (TOFR 0.4 a < 0.9):                            2 mg/kg (desde T2).
//   - Reversión inmediata ~3 min post-rocuronio 1.2 mg/kg:  16 mg/kg
//     (SOLO rocuronio; con vecuronio, ficha técnica: no estudiado).
//   - Vecuronio + intenso (PTC 0): sin dosis publicada → esperar PTC 1–2 (4 mg/kg).
//   Vial 200 mg/2 mL → 100 mg/mL.
//
// NEOSTIGMINA — solo a profundidad mínima (TOF-count 4 sin fade, TOF-ratio 0.4
//   a < 0.9). Monitor cuantitativo preferido (criterio DEC): la ausencia de fade
//   al tacto no garantiza TOFR ≥ 0.4. Guía ASA 2023: alternativa en roc/vec,
//   sugerida en atracurio/cisatracurio; sin monitor cuantitativo, esperar
//   ≥ 10 min tras la neostigmina antes de extubar.
//   - Dosis 0.03–0.07 mg/kg (máx 5 mg total).
//   - Requiere anticolinérgico: glicopirrolato 0.2 mg por cada 1 mg de
//     neostigmina (o atropina).
//   - NO revierte bloqueo profundo/intenso (inefectiva).
//
// FUENTES (Vancouver breve):
//  - Ficha técnica/prospecto Bridion (sugammadex), Merck/EMA-FDA.
//  - Thilen SR, et al. 2023 ASA Practice Guidelines for Monitoring and
//    Antagonism of Neuromuscular Blockade. Anesthesiology. 2023;138(1):13-41. PMID 36520073 · doi:10.1097/aln.0000000000004379
//  - Brull SJ, Kopman AF. Current Status of Neuromuscular Reversal and
//    Monitoring. Anesthesiology. 2017;126(1):173-190. PMID 27820709 · doi:10.1097/aln.0000000000001409
//  - Thilen SR, Liang T, Kruse TN, et al. Anesth Analg 2023;136(6):1143-1153. PMID 37205804 · doi:10.1213/ane.0000000000006510
//  - Duvaldestin P, et al. Anesth Analg 2010;110(1):74-82. PMID 19933538 · doi:10.1213/ane.0b013e3181c3be3c
//  - Lemmens HJ, et al. BMC Anesthesiol 2010;10:15. PMID 20809967 · doi:10.1186/1471-2253-10-15
//  - Frerk C, et al. Br J Anaesth 2015;115(6):827-48. PMID 26556848 · doi:10.1093/bja/aev371
//  - Miller's Anesthesia, 9.ª ed. (farmacología de reversión).
//
// Dosis/umbrales de literatura aceptada. NO inventados.
// ============================================================

import { useMemo, useState } from "react";
import Link from "next/link";
import { usePatient } from "@/lib/patient/PatientContext";

// ------------------------------------------------------------
// Parsing — acepta coma o punto como separador decimal
// ------------------------------------------------------------
function parseNumber(text: string): number | null {
  const raw = text.trim();
  if (raw.length === 0) return null;
  const n = Number(raw.replace(",", "."));
  return Number.isNaN(n) ? null : n;
}

// ------------------------------------------------------------
// Clase de relajante
// ------------------------------------------------------------
type RelaxantKey = "rocuronio" | "vecuronio" | "atracurio" | "cisatracurio";

interface RelaxantDef {
  key: RelaxantKey;
  label: string;
  aminosteroid: boolean; // true → reversible con sugammadex
  note: string;
}

const RELAXANTS: RelaxantDef[] = [
  {
    key: "rocuronio",
    label: "Rocuronio",
    aminosteroid: true,
    note: "aminoesteroideo — encapsula sugammadex",
  },
  {
    key: "vecuronio",
    label: "Vecuronio",
    aminosteroid: true,
    note: "aminoesteroideo — encapsula sugammadex",
  },
  {
    key: "atracurio",
    label: "Atracurio",
    aminosteroid: false,
    note: "benzilisoquinolínico — sugammadex NO lo revierte",
  },
  {
    key: "cisatracurio",
    label: "Cisatracurio",
    aminosteroid: false,
    note: "benzilisoquinolínico — sugammadex NO lo revierte",
  },
];

// ------------------------------------------------------------
// Profundidad del bloqueo (picker)
// ------------------------------------------------------------
type DepthKey =
  | "intenso"
  | "profundo"
  | "moderado_t1"
  | "moderado"
  | "superficial"
  | "minimo";

interface DepthDef {
  key: DepthKey;
  label: string;
  monitor: string; // descriptor del monitoreo
  // dosis de sugammadex (mg/kg) para aminoesteroideos en esta profundidad;
  // "intenso" = 16 mg/kg de reversión inmediata, SOLO rocuronio (vecuronio + PTC 0
  // no tiene dosis publicada: se maneja aparte en buildRecommendation).
  sugammadexMgKg: number;
  // ¿la neostigmina es apropiada en esta profundidad?
  neostigmineOk: boolean;
}

const DEPTHS: DepthDef[] = [
  {
    key: "intenso",
    label: "Intenso",
    monitor: "PTC 0 — sin respuesta postetánica",
    sugammadexMgKg: 16,
    neostigmineOk: false,
  },
  {
    key: "profundo",
    label: "Profundo",
    monitor: "PTC ≥ 1, TOF-count 0",
    sugammadexMgKg: 4,
    neostigmineOk: false,
  },
  {
    key: "moderado_t1",
    label: "Moderado (1 respuesta)",
    monitor: "TOF-count 1 — solo T1, T2 aún ausente",
    sugammadexMgKg: 4,
    neostigmineOk: false,
  },
  {
    key: "moderado",
    label: "Moderado",
    monitor: "TOF-count 2–3 (T2 presente)",
    sugammadexMgKg: 2,
    neostigmineOk: false,
  },
  {
    key: "superficial",
    label: "Superficial",
    monitor: "TOF-count 4, TOF-ratio < 0.4",
    sugammadexMgKg: 2,
    neostigmineOk: false,
  },
  {
    key: "minimo",
    label: "Mínimo",
    monitor:
      "TOF-count 4 sin fade, TOF-ratio 0.4 a < 0.9 (preferible monitor cuantitativo)",
    sugammadexMgKg: 2,
    neostigmineOk: true,
  },
];

// ------------------------------------------------------------
// Constantes de dosificación
// ------------------------------------------------------------
const SUGAMMADEX_CONC_MG_ML = 100; // 200 mg / 2 mL
const NEOSTIGMINE_MG_KG_MIN = 0.03;
const NEOSTIGMINE_MG_KG_MAX = 0.07;
const NEOSTIGMINE_MAX_MG = 5;
const NEOSTIGMINE_CONC_MG_ML = 1; // vial habitual 0.5 mg/mL o 1 mg/mL; usamos 1 mg/mL para volumen aprox.
const GLYCOPYRROLATE_PER_NEOSTIGMINE = 0.2; // 0.2 mg glicopirrolato por cada 1 mg neostigmina

type Severity = "ok" | "warn" | "danger";

interface Recommendation {
  reverser: "sugammadex" | "neostigmina" | "ninguno";
  headline: string;
  color: string;
  severity: Severity;
  doseLine: string | null; // dosis principal (mg) + rango
  volumeLine: string | null; // volumen aprox.
  anticholinergicLine: string | null; // anticolinérgico asociado
  detail: string;
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function buildRecommendation(
  weight: number | null,
  relaxant: RelaxantDef,
  depth: DepthDef
): Recommendation {
  // Sin peso válido no calculamos dosis, pero sí la conducta cualitativa.
  const w = weight !== null && weight > 0 ? weight : null;

  // ---- Vecuronio + bloqueo intenso (PTC 0): la ficha no publica dosis ----
  // Bridion (FDA SPL §2.2): 16 mg/kg solo para rocuronio; con vecuronio, eficacia
  // no estudiada. Con vecuronio, la primera dosis de ficha es a PTC 1–2 (4 mg/kg).
  // No se calcula ninguna dosis en este escenario.
  if (relaxant.key === "vecuronio" && depth.key === "intenso") {
    return {
      reverser: "ninguno",
      headline: "Sin dosis publicada a PTC 0 — esperar a PTC 1–2 (4 mg/kg)",
      color: "var(--amber)",
      severity: "warn",
      doseLine: null,
      volumeLine: null,
      anticholinergicLine: null,
      detail:
        "Vecuronio con bloqueo intenso (PTC 0): la ficha técnica de sugammadex no publica dosis para esta profundidad tras vecuronio. Los 16 mg/kg son solo para rocuronio (reversión ~3 min tras dosis única de 1.2 mg/kg); con vecuronio, su eficacia no se ha estudiado. Conducta: mantener ventilación/sedación y medir el PTC; al alcanzar PTC 1–2 sin respuesta al TOF, la dosis de ficha es 4 mg/kg. La neostigmina es inefectiva a esta profundidad. Si no se puede intubar ni oxigenar, rige el algoritmo de vía aérea difícil (DAS 2015); la ficha no publica dosis de sugammadex para esta situación tras vecuronio.",
    };
  }

  // ---- Aminoesteroideos (rocuronio / vecuronio) → sugammadex ----
  if (relaxant.aminosteroid) {
    const mgKg = depth.sugammadexMgKg;
    const totalMg = w !== null ? Math.round(w * mgKg) : null;
    const volMl = totalMg !== null ? round1(totalMg / SUGAMMADEX_CONC_MG_ML) : null;

    const immediate = depth.key === "intenso";
    const headline = immediate
      ? "Sugammadex 16 mg/kg — solo rocuronio (reversión inmediata)"
      : `Sugammadex ${mgKg} mg/kg`;

    const detail = immediate
      ? "Reversión inmediata (bloqueo intenso, PTC 0): la ficha técnica recomienda 16 mg/kg SOLO tras rocuronio, si hay necesidad clínica de revertir ~3 min después de una dosis única de 1.2 mg/kg (p. ej. escenario no-intubo-no-ventilo). Con vecuronio, la eficacia de 16 mg/kg no se ha estudiado: la ficha solo publica dosis a partir de PTC 1–2 (4 mg/kg) o de la reaparición de T2 (2 mg/kg). Sugammadex no requiere anticolinérgico."
      : depth.key === "profundo"
      ? "Bloqueo profundo (PTC ≥ 1, TOF-count 0): 4 mg/kg de sugammadex (ficha: recuperación hasta PTC 1–2 sin respuesta al TOF). No requiere anticolinérgico. La neostigmina es inefectiva a esta profundidad."
      : depth.key === "moderado_t1"
      ? "Solo T1 (TOF-count 1, T2 aún ausente): la ficha FDA publica 4 mg/kg con PTC 1–2 sin respuesta al TOF y 2 mg/kg a partir de la reaparición de T2, así que no cubre TOF-count 1. La ficha EMA recomienda 4 mg/kg si la recuperación alcanzó al menos PTC 1–2 y 2 mg/kg desde la reaparición de T2: TOF-count 1 cae en el tramo de 4 mg/kg. Dosis menores que las recomendadas aumentan el riesgo de recurarización (ficha FDA, 5.8). Alternativa: esperar la reaparición de T2 y usar 2 mg/kg. No requiere anticolinérgico."
      : depth.key === "moderado"
      ? "Bloqueo moderado (TOF-count 2–3, T2 presente): 2 mg/kg de sugammadex. No requiere anticolinérgico."
      : depth.key === "superficial"
      ? "Bloqueo superficial (TOF-count 4, TOF-ratio < 0.4): 2 mg/kg de sugammadex. La guía ASA 2023 recomienda sugammadex sobre neostigmina en bloqueo profundo, moderado y superficial por aminoesteroideos. No requiere anticolinérgico."
      : "Profundidad mínima (TOF-count 4 sin fade, TOF-ratio 0.4 a < 0.9; preferible medirlo con monitor cuantitativo): 2 mg/kg de sugammadex. Alternativa razonable según la guía ASA 2023: neostigmina + anticolinérgico, manteniendo el monitoreo cuantitativo hasta TOF-ratio ≥ 0.9; sin monitor cuantitativo, la guía sugiere esperar al menos 10 min tras la neostigmina antes de extubar.";

    return {
      reverser: "sugammadex",
      headline,
      color: "var(--accent)",
      severity: "ok",
      doseLine:
        totalMg !== null
          ? `${totalMg} mg  ( ${mgKg} mg/kg × ${w} kg )`
          : `${mgKg} mg/kg — ingresa el peso para el total en mg`,
      volumeLine:
        volMl !== null
          ? `≈ ${volMl} mL  ( vial 200 mg/2 mL = ${SUGAMMADEX_CONC_MG_ML} mg/mL )`
          : null,
      anticholinergicLine: "no requiere anticolinérgico",
      detail,
    };
  }

  // ---- Benzilisoquinolínicos (atracurio / cisatracurio) ----
  // Sugammadex NO los revierte → neostigmina, pero solo si hay recuperación.
  if (!depth.neostigmineOk) {
    // Bloqueo intenso/profundo/moderado sin recuperación suficiente:
    // neostigmina inefectiva y sugammadex no aplica → esperar recuperación.
    return {
      reverser: "ninguno",
      headline: "Esperar recuperación espontánea",
      color: "var(--red)",
      severity: "danger",
      doseLine: null,
      volumeLine: null,
      anticholinergicLine: null,
      detail: `${relaxant.label} es benzilisoquinolínico: el sugammadex NO lo revierte. Con bloqueo ${depth.label.toLowerCase()} (${depth.monitor}) la neostigmina no está indicada: para atracurio/cisatracurio la guía ASA 2023 la sugiere a profundidad mínima (TOF-count 4 sin fade, TOF-ratio 0.4 a < 0.9), y es inefectiva en bloqueo profundo/intenso. Conducta: mantener ventilación/sedación y esperar la recuperación espontánea hasta profundidad mínima antes de administrar neostigmina. Preferible confirmarla con monitor cuantitativo (TOF-ratio ≥ 0.4): la ausencia de fade al tacto no lo garantiza.`,
    };
  }

  // Benzilisoquinolínico a profundidad mínima (TOF-ratio 0.4 a < 0.9) → neostigmina.
  const lowMg = w !== null ? round1(w * NEOSTIGMINE_MG_KG_MIN) : null;
  const highMgRaw = w !== null ? w * NEOSTIGMINE_MG_KG_MAX : null;
  const highMg = highMgRaw !== null ? round1(Math.min(highMgRaw, NEOSTIGMINE_MAX_MG)) : null;
  const capped = highMgRaw !== null && highMgRaw > NEOSTIGMINE_MAX_MG;

  // Dosis "de referencia" para volumen y anticolinérgico: la dosis alta (limitada al máx).
  const doseForAnticholinergic = highMg;
  const glyco =
    doseForAnticholinergic !== null
      ? round1(doseForAnticholinergic * GLYCOPYRROLATE_PER_NEOSTIGMINE)
      : null;
  const volMl =
    doseForAnticholinergic !== null
      ? round1(doseForAnticholinergic / NEOSTIGMINE_CONC_MG_ML)
      : null;

  return {
    reverser: "neostigmina",
    headline: "Neostigmina 0.03–0.07 mg/kg + anticolinérgico",
    color: "var(--amber)",
    severity: "warn",
    doseLine:
      lowMg !== null && highMg !== null
        ? `${lowMg}–${highMg} mg  ( 0.03–0.07 mg/kg × ${w} kg${capped ? ", limitada a máx 5 mg" : ""} )`
        : `0.03–0.07 mg/kg (máx 5 mg) — ingresa el peso para el total en mg`,
    volumeLine:
      volMl !== null
        ? `≈ ${volMl} mL a la dosis alta ( vial ${NEOSTIGMINE_CONC_MG_ML} mg/mL )`
        : null,
    anticholinergicLine:
      glyco !== null
        ? `Glicopirrolato ≈ ${glyco} mg ( 0.2 mg por cada 1 mg de neostigmina ), o atropina ≈0.4 mg por cada 1 mg de neostigmina`
        : "Glicopirrolato 0.2 mg por cada 1 mg de neostigmina, o atropina",
    detail: `${relaxant.label} solo se revierte con neostigmina. Administrar a profundidad mínima (TOF-count 4 sin fade, TOF-ratio 0.4 a < 0.9). Preferible medirlo con monitor cuantitativo: la ausencia de fade al tacto no garantiza TOF-ratio ≥ 0.4. Coadministrar anticolinérgico para bloquear los efectos muscarínicos (bradicardia, secreciones). Con monitor cuantitativo, confirmar TOF-ratio ≥ 0.9 antes de extubar; sin él, la guía ASA 2023 sugiere esperar al menos 10 min tras la neostigmina antes de extubar. Vigilar recurarización.`,
  };
}

// ------------------------------------------------------------
// Componente
// ------------------------------------------------------------
export default function ReversionNMClient() {
  // Peso ← paciente activo (barra superior), bidireccional. No duplicamos
  // estado: el value del input es el peso del contexto y al editar se escribe
  // de vuelta con setActive → se propaga a todas las calculadoras.
  // Sugammadex y neostigmina se dosifican por PESO REAL (total body weight),
  // por eso el cálculo usa active.weightKg (real), no el tipo derivado.
  const { active, setActive } = usePatient();
  const [relaxantKey, setRelaxantKey] = useState<RelaxantKey>("rocuronio");
  const [depthKey, setDepthKey] = useState<DepthKey>("moderado");

  const weightText = active.weightKg != null ? String(active.weightKg) : "";
  const setWeightText = (text: string) =>
    setActive({ weightKg: parseNumber(text) });

  const weight = active.weightKg;

  const relaxant = useMemo(
    () => RELAXANTS.find((r) => r.key === relaxantKey) ?? RELAXANTS[0],
    [relaxantKey]
  );
  const depth = useMemo(
    () => DEPTHS.find((d) => d.key === depthKey) ?? DEPTHS[0],
    [depthKey]
  );

  const rec = useMemo(
    () => buildRecommendation(weight, relaxant, depth),
    [weight, relaxant, depth]
  );

  const weightValid = weight !== null && weight > 0 && weight <= 300;

  const clearAll = () => {
    setWeightText("");
    setRelaxantKey("rocuronio");
    setDepthKey("moderado");
  };

  const labelStyle: React.CSSProperties = {
    color: "var(--text-3)",
    fontSize: "0.6rem",
    display: "block",
    marginBottom: "0.25rem",
    letterSpacing: "0.05em",
    textTransform: "uppercase",
  };

  return (
    <div
      className="wrap"
      style={{ paddingTop: "1.5rem", paddingBottom: "3rem", maxWidth: 820, margin: "0 auto" }}
    >
      {/* Header estándar */}
      <div style={{ marginBottom: "1.25rem" }}>
        <div className="prompt mono blink" style={{ marginBottom: "0.5rem" }}>
          <b>$</b> ./reversion-nm.sh
        </div>
        <h1 style={{ fontSize: "1.6rem", fontWeight: 700 }}>
          Reversión de bloqueo neuromuscular
        </h1>
        <p
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.65rem",
            marginTop: "0.25rem",
            lineHeight: 1.7,
          }}
        >
          reversor y dosis según profundidad (TOF/PTC) y clase de relajante
          <br />
          {/* humor negro — no aplica al contenido clínico */}
          <span style={{ opacity: 0.6 }}>
            {"// el bloqueo residual no avisa: lo hace el estimulador"}
          </span>
        </p>
      </div>

      {/* ==================== PARÁMETROS ==================== */}
      <div className="panel" style={{ marginBottom: "1rem" }}>
        <div className="panel-header">
          <span className="dot" /> PARÁMETROS
        </div>
        <div className="panel-body" style={{ display: "grid", gap: "0.9rem" }}>
          {/* Peso */}
          <div style={{ maxWidth: 220 }}>
            <label className="mono" style={labelStyle}>
              Peso (kg)
            </label>
            <input
              type="number"
              inputMode="decimal"
              className="calc-input mono"
              placeholder="70"
              value={weightText}
              onChange={(e) => setWeightText(e.target.value)}
              min={0}
              max={300}
              step="any"
            />
            {!weightValid && weightText.trim().length > 0 ? (
              <div
                className="mono"
                style={{ color: "var(--red)", fontSize: "0.55rem", marginTop: "0.3rem" }}
              >
                {"// peso fuera de rango (0–300 kg)"}
              </div>
            ) : null}
            <div
              className="mono"
              style={{ color: "var(--text-3)", fontSize: "0.55rem", marginTop: "0.3rem", opacity: 0.75 }}
            >
              {"// usa el paciente activo (barra superior) · peso real"}
            </div>
          </div>

          {/* Relajante (picker) */}
          <div>
            <label className="mono" style={labelStyle}>
              Relajante administrado
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "1px",
                background: "var(--border)",
                border: "1px solid var(--border)",
              }}
            >
              {RELAXANTS.map((r) => {
                const active = r.key === relaxantKey;
                return (
                  <button
                    key={r.key}
                    type="button"
                    onClick={() => setRelaxantKey(r.key)}
                    className="mono"
                    style={{
                      padding: "0.55rem 0.5rem",
                      fontSize: "0.7rem",
                      cursor: "pointer",
                      border: "none",
                      textAlign: "left",
                      background: active ? "var(--accent)" : "var(--bg-1)",
                      color: active ? "#000" : "var(--text-2)",
                      transition: "all 0.15s",
                    }}
                  >
                    {r.label}
                    <span
                      style={{
                        display: "block",
                        fontSize: "0.5rem",
                        marginTop: "0.15rem",
                        opacity: active ? 0.75 : 0.6,
                      }}
                    >
                      {r.aminosteroid ? "aminoesteroideo" : "benzilisoquinolínico"}
                    </span>
                  </button>
                );
              })}
            </div>
            <div
              className="mono"
              style={{ color: "var(--text-3)", fontSize: "0.55rem", marginTop: "0.35rem" }}
            >
              {"// " + relaxant.note}
            </div>
          </div>

          {/* Profundidad (picker) */}
          <div>
            <label className="mono" style={labelStyle}>
              Profundidad del bloqueo
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(2, 1fr)",
                gap: "1px",
                background: "var(--border)",
                border: "1px solid var(--border)",
              }}
            >
              {DEPTHS.map((d) => {
                const active = d.key === depthKey;
                return (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => setDepthKey(d.key)}
                    className="mono"
                    style={{
                      padding: "0.55rem 0.5rem",
                      fontSize: "0.7rem",
                      cursor: "pointer",
                      border: "none",
                      textAlign: "left",
                      background: active ? "var(--accent)" : "var(--bg-1)",
                      color: active ? "#000" : "var(--text-2)",
                      transition: "all 0.15s",
                    }}
                  >
                    {d.label}
                    <span
                      style={{
                        display: "block",
                        fontSize: "0.5rem",
                        marginTop: "0.15rem",
                        opacity: active ? 0.75 : 0.6,
                      }}
                    >
                      {d.monitor}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ==================== RESULTADO ==================== */}
      <div className="panel fade-up" style={{ marginBottom: "1rem" }}>
        <div className="panel-header">
          <span className="dot" /> RECOMENDACIÓN
        </div>
        <div className="panel-body" style={{ display: "grid", gap: "0.85rem" }}>
          {/* Reversor grande */}
          <div style={{ textAlign: "center", padding: "0.5rem 0 0.25rem" }}>
            <div
              className="mono"
              style={{
                color: "var(--text-3)",
                fontSize: "0.6rem",
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                marginBottom: "0.3rem",
              }}
            >
              Reversor recomendado
            </div>
            <div
              className="calc-result"
              style={{ color: rec.color, fontSize: "1.5rem" }}
            >
              {rec.reverser === "sugammadex"
                ? "SUGAMMADEX"
                : rec.reverser === "neostigmina"
                ? "NEOSTIGMINA"
                : "— ESPERAR —"}
            </div>
          </div>

          {/* Bloque de dosis */}
          <div
            className="panel"
            style={{
              borderLeft: `3px solid ${rec.color}`,
              background: "var(--bg-1)",
            }}
          >
            <div className="panel-body" style={{ display: "grid", gap: "0.5rem" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  flexWrap: "wrap",
                }}
              >
                <span
                  className="mono"
                  style={{
                    color: rec.color,
                    fontWeight: 700,
                    fontSize: "0.85rem",
                  }}
                >
                  {rec.headline}
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: "0.55rem",
                    padding: "0.1rem 0.4rem",
                    background: "var(--bg-3)",
                    color: "var(--text-2)",
                    border: "1px solid var(--border-hi)",
                    borderRadius: "9999px",
                    whiteSpace: "nowrap",
                  }}
                >
                  {relaxant.label} · {depth.label.toLowerCase()}
                </span>
              </div>

              {/* Líneas de dosis / volumen / anticolinérgico */}
              {rec.doseLine ? (
                <div style={{ display: "grid", gap: "0.35rem" }}>
                  <div
                    className="mono"
                    style={{ fontSize: "0.55rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em" }}
                  >
                    Dosis
                  </div>
                  <div
                    className="mono"
                    style={{ fontSize: "0.9rem", color: "var(--text-0)", fontWeight: 700 }}
                  >
                    {rec.doseLine}
                  </div>
                </div>
              ) : null}

              {rec.volumeLine ? (
                <div style={{ display: "grid", gap: "0.35rem" }}>
                  <div
                    className="mono"
                    style={{ fontSize: "0.55rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em" }}
                  >
                    Volumen aprox.
                  </div>
                  <div
                    className="mono"
                    style={{ fontSize: "0.8rem", color: "var(--cyan)", fontWeight: 600 }}
                  >
                    {rec.volumeLine}
                  </div>
                </div>
              ) : null}

              {rec.anticholinergicLine ? (
                <div style={{ display: "grid", gap: "0.35rem" }}>
                  <div
                    className="mono"
                    style={{ fontSize: "0.55rem", color: "var(--text-3)", textTransform: "uppercase", letterSpacing: "0.05em" }}
                  >
                    Anticolinérgico
                  </div>
                  <div
                    className="mono"
                    style={{ fontSize: "0.8rem", color: "var(--text-1)", fontWeight: 600 }}
                  >
                    {rec.anticholinergicLine}
                  </div>
                </div>
              ) : null}

              <p
                style={{
                  color: "var(--text-1)",
                  fontSize: "0.78rem",
                  lineHeight: 1.6,
                  margin: "0.2rem 0 0",
                }}
              >
                {rec.detail}
              </p>
            </div>
          </div>

          {/* Aviso de seguridad para neostigmina en bloqueo insuficiente */}
          {rec.severity === "danger" ? (
            <div
              className="mono"
              style={{
                fontSize: "0.6rem",
                color: "var(--red)",
                lineHeight: 1.6,
                border: "1px dashed var(--red)",
                padding: "0.6rem 0.75rem",
                background: "var(--bg-1)",
              }}
            >
              {"// no revertir con neostigmina antes de la profundidad mínima (TOF-ratio ≥ 0.4) — en bloqueo profundo/intenso es inefectiva"}
              <br />
              {"// sugammadex no aplica a benzilisoquinolínicos — mantener soporte y esperar"}
            </div>
          ) : null}
        </div>
      </div>

      {/* Limpiar */}
      <div style={{ display: "flex", gap: "0.5rem", marginBottom: "1.5rem" }}>
        <button
          type="button"
          onClick={clearAll}
          className="btn btn-outline btn-sm"
        >
          reiniciar
        </button>
      </div>

      {/* ==================== REFERENCIA: sugammadex ==================== */}
      <div className="panel" style={{ marginBottom: "1rem" }}>
        <div className="panel-header">
          <span className="dot" /> SUGAMMADEX — solo aminoesteroideos (roc/vec)
        </div>
        <div className="panel-body" style={{ padding: 0 }}>
          <div style={{ overflowX: "auto" }}>
            <table
              style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}
            >
              <thead>
                <tr style={{ background: "var(--bg-3)" }}>
                  {["Profundidad", "Monitoreo", "Dosis"].map((h) => (
                    <th
                      key={h}
                      className="mono"
                      style={{
                        textAlign: "left",
                        padding: "0.5rem 0.7rem",
                        fontSize: "0.6rem",
                        textTransform: "uppercase",
                        letterSpacing: "0.06em",
                        color: "var(--text-2)",
                      }}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  {
                    d: "Moderado a mínimo",
                    m: "desde la reaparición de T2 (TOF-count ≥ 2)",
                    dose: "2 mg/kg",
                  },
                  {
                    d: "TOF-count 1 (solo T1)",
                    m: "ficha EMA: desde al menos PTC 1–2 hasta T2 (la FDA no lo cubre); alternativa: esperar T2 → 2 mg/kg",
                    dose: "4 mg/kg",
                  },
                  {
                    d: "Profundo",
                    m: "PTC ≥ 1, TOF-count 0 (ficha: PTC 1–2)",
                    dose: "4 mg/kg",
                  },
                  {
                    d: "Reversión inmediata",
                    m: "solo rocuronio: ~3 min tras dosis única de 1.2 mg/kg (vecuronio: no estudiado)",
                    dose: "16 mg/kg",
                  },
                ].map((row) => (
                  <tr key={row.d} style={{ borderTop: "1px solid var(--border)" }}>
                    <td
                      style={{
                        padding: "0.5rem 0.7rem",
                        fontSize: "0.76rem",
                        color: "var(--text-0)",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {row.d}
                    </td>
                    <td
                      style={{
                        padding: "0.5rem 0.7rem",
                        fontSize: "0.72rem",
                        color: "var(--text-1)",
                      }}
                    >
                      {row.m}
                    </td>
                    <td
                      className="mono"
                      style={{
                        padding: "0.5rem 0.7rem",
                        fontSize: "0.76rem",
                        color: "var(--accent)",
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                      }}
                    >
                      {row.dose}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* ==================== REFERENCIA: neostigmina ==================== */}
      <div className="panel" style={{ marginBottom: "1rem" }}>
        <div className="panel-header">
          <span className="dot" /> NEOSTIGMINA — cualquier no-despolarizante
        </div>
        <div className="panel-body">
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.1rem",
              color: "var(--text-1)",
              fontSize: "0.78rem",
              lineHeight: 1.7,
            }}
          >
            <li style={{ marginBottom: "0.4rem" }}>
              Dosis <strong>0.03–0.07 mg/kg</strong> (máximo{" "}
              <strong>5 mg</strong> totales).
            </li>
            <li style={{ marginBottom: "0.4rem" }}>
              Solo con <strong>recuperación espontánea avanzada</strong>: la guía
              ASA 2023 la sugiere a <strong>profundidad mínima</strong> (TOF-count 4
              sin fade, TOF-ratio 0.4 a &lt; 0.9), como alternativa al sugammadex en
              roc/vec y como reversor en atracurio/cisatracurio. Preferible medirla
              con <strong>monitor cuantitativo</strong>: la ausencia de fade al tacto
              no garantiza TOF-ratio ≥ 0.4. Sin monitor cuantitativo, esperar al
              menos 10 min tras la neostigmina antes de extubar.{" "}
              <strong>No revierte</strong> bloqueo profundo/intenso: es inefectiva.
            </li>
            <li style={{ marginBottom: "0" }}>
              Siempre con <strong>anticolinérgico</strong>: glicopirrolato 0.2 mg
              por cada 1 mg de neostigmina (o atropina), para bloquear los efectos
              muscarínicos (bradicardia, secreciones).
            </li>
          </ul>
        </div>
      </div>

      {/* ==================== NOTAS CLÍNICAS ==================== */}
      <div className="panel" style={{ marginBottom: "1.25rem" }}>
        <div className="panel-header">
          <span className="dot" /> NOTAS
        </div>
        <div className="panel-body">
          <ul
            style={{
              margin: 0,
              paddingLeft: "1.1rem",
              color: "var(--text-1)",
              fontSize: "0.78rem",
              lineHeight: 1.7,
            }}
          >
            <li style={{ marginBottom: "0.4rem" }}>
              El sugammadex encapsula fármacos <strong>aminoesteroideos</strong>
              {" "}(rocuronio, vecuronio); no revierte
              benzilisoquinolínicos (atracurio, cisatracurio).
            </li>
            <li style={{ marginBottom: "0.4rem" }}>
              Dosificar sugammadex por el <strong>peso real</strong> y la
              profundidad medida objetivamente. Confirmar recuperación con
              TOF-ratio ≥ 0.9 antes de extubar; vigilar recurarización.
            </li>
            <li style={{ marginBottom: "0.4rem" }}>
              Sugammadex se une a <strong>anticonceptivos hormonales</strong>
              {" "}(equivale a una dosis omitida) y puede causar bradicardia y,
              raramente, anafilaxia.
            </li>
            <li style={{ marginBottom: "0" }}>
              La <strong>monitorización cuantitativa</strong> (aceleromiografía) es
              el estándar recomendado por la guía ASA 2023 para decidir reversor,
              dosis y momento de extubación.
            </li>
          </ul>
        </div>
      </div>

      {/* ==================== FUENTES ==================== */}
      <div
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.6rem",
          lineHeight: 1.8,
          marginBottom: "1.25rem",
        }}
      >
        <div style={{ color: "var(--text-2)", marginBottom: "0.3rem" }}>Fuentes</div>
        Ficha técnica/prospecto de sugammadex (Bridion), Merck — EMA (4.2) / FDA
        (2.2, 5.8): 2 mg/kg desde la reaparición de T2; 4 mg/kg con PTC 1–2 (EMA:
        desde al menos PTC 1–2 hasta T2; FDA: sin respuesta al TOF); 16 mg/kg solo
        rocuronio: reversión inmediata ~3 min tras dosis única de 1.2 mg/kg (con
        vecuronio no estudiado). Dosis menores que las recomendadas aumentan el
        riesgo de recurarización (FDA 5.8).
        <br />
        Thilen SR, Weigel WA, Todd MM, et al. 2023 ASA Practice Guidelines for
        Monitoring and Antagonism of Neuromuscular Blockade. Anesthesiology.
        2023;138(1):13-41. PMID 36520073 · doi:10.1097/aln.0000000000004379
        <br />
        Brull SJ, Kopman AF. Current Status of Neuromuscular Reversal and
        Monitoring. Anesthesiology. 2017;126(1):173-190. PMID 27820709 ·
        doi:10.1097/aln.0000000000001409
        <br />
        Thilen SR, Liang T, Kruse TN, et al. Evaluation of a Protocol for the
        Management of Maintenance and Reversal of Rocuronium Block Using
        Neostigmine or Sugammadex. Anesth Analg 2023;136(6):1143-1153. PMID
        37205804 · doi:10.1213/ane.0000000000006510
        <br />
        Duvaldestin P, Kuizenga K, Saldien V, et al. A randomized, dose-response
        study of sugammadex given for the reversal of deep rocuronium- or
        vecuronium-induced neuromuscular blockade under sevoflurane anesthesia.
        Anesth Analg 2010;110(1):74-82. PMID 19933538 ·
        doi:10.1213/ane.0b013e3181c3be3c
        <br />
        Lemmens HJ, El-Orbany MI, Berry J, et al. Reversal of profound
        vecuronium-induced neuromuscular block under sevoflurane anesthesia:
        sugammadex versus neostigmine. BMC Anesthesiol 2010;10:15. PMID 20809967 ·
        doi:10.1186/1471-2253-10-15
        <br />
        Frerk C, Mitchell VS, McNarry AF, et al. Difficult Airway Society 2015
        guidelines for management of unanticipated difficult intubation in
        adults. Br J Anaesth 2015;115(6):827-48. PMID 26556848 ·
        doi:10.1093/bja/aev371
      </div>

      {/* Disclaimer con humor negro */}
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.55rem",
          opacity: 0.6,
          textAlign: "center",
          lineHeight: 1.7,
        }}
      >
        {"// dosis de prospecto y guía aceptada — verifica peso, vial y monitoreo"}
        <br />
        {"// no sustituye el estimulador de nervio ni el juicio clínico"}
        <br />
        {"// el bloqueo residual no se ve; se mide"}
      </p>

      {/* Volver */}
      <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
        <Link
          href="/calculadoras"
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.7rem",
            textDecoration: "none",
          }}
        >
          ← /calculadoras
        </Link>
      </div>
    </div>
  );
}
