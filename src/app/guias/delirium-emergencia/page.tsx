import type { Metadata } from "next";
import Link from "next/link";

// ============================================================
// Guía de referencia — Delirium postoperatorio y agitación al despertar
// Server Component (referencia estática, sin estado).
// EXACTITUD CLÍNICA: dosis, escalas y umbrales tomados de guías
// de sociedad y literatura aceptada. Cada dato lleva referencia.
// No inventar cifras.
// Fuentes primarias:
//  - Aldecoa C, et al. European Society of Anaesthesiology (ESA, hoy ESAIC)
//    evidence-based and consensus-based guideline on postoperative
//    delirium. Eur J Anaesthesiol 2017;34(4):192-214.
//  - Ely EW, et al. CAM-ICU. JAMA 2001;286(21):2703-2710.
//  - Sikich N, Lerman J. PAED scale. Anesthesiology 2004;100(5):1138-1145.
//  - Devlin JW, et al. PADIS Guidelines. Crit Care Med 2018;46(9):e825-e873.
//  - Vlisides P, Avidan M. Recent advances in preventing and managing
//    postoperative delirium. F1000Res 2019;8:F1000 Faculty Rev-607.
//    PMID 31105934 · doi:10.12688/f1000research.16780.1
// ============================================================

export const metadata: Metadata = {
  title: "Delirium postoperatorio y agitación al despertar — Guía clínica",
  description:
    "Referencia perioperatoria de delirium postoperatorio (CAM-ICU) y agitación al despertar / emergence delirium pediátrico (escala PAED): factores de riesgo, prevención (evitar benzodiacepinas y anticolinérgicos, profundidad guiada por EEG, ahorro de opioides, dexmedetomidina), manejo agudo y dosis de dexmedetomidina, haloperidol y propofol. Guía ESAIC 2024.",
  openGraph: {
    title: "Delirium postoperatorio y agitación al despertar — Guía clínica — DEC",
    description:
      "CAM-ICU, PAED, factores de riesgo, prevención y manejo agudo del delirium postoperatorio y la agitación al despertar. Dosis de dexmedetomidina y haloperidol. ESAIC 2024.",
    type: "article",
  },
};

// ------------------------------------------------------------
// Tipos de datos de la guía
// ------------------------------------------------------------
type Cell = string;

interface RefTable {
  headers: string[];
  rows: Cell[][];
}

type CalloutVariant = "info" | "warn" | "danger";

// ------------------------------------------------------------
// Colores de callout (mismo mapa que blog/[slug])
// ------------------------------------------------------------
const CALLOUT: Record<CalloutVariant, { border: string; icon: string }> = {
  info: { border: "var(--cyan)", icon: "ℹ" },
  warn: { border: "var(--amber)", icon: "⚠" },
  danger: { border: "var(--red)", icon: "⛔" },
};

// ------------------------------------------------------------
// Componentes de presentación
// ------------------------------------------------------------
function SectionHeader({ label, note }: { label: string; note?: string }) {
  return (
    <div style={{ margin: "2.5rem 0 1rem" }}>
      <h2
        className="mono"
        style={{
          fontSize: "0.9rem",
          fontWeight: 700,
          color: "var(--accent)",
          margin: 0,
          paddingBottom: "0.4rem",
          borderBottom: "1px solid var(--border)",
        }}
      >
        {label}
      </h2>
      {note ? (
        <p
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.78rem",
            marginTop: "0.4rem",
          }}
        >
          {note}
        </p>
      ) : null}
    </div>
  );
}

function DataTable({ table }: { table: RefTable }) {
  return (
    <div
      style={{
        overflowX: "auto",
        margin: "0 0 1.25rem",
        border: "1px solid var(--border)",
      }}
    >
      <table
        style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}
      >
        <thead>
          <tr style={{ background: "var(--bg-3)" }}>
            {table.headers.map((h, i) => (
              <th
                key={i}
                className="mono"
                style={{
                  textAlign: "left",
                  padding: "0.5rem 0.7rem",
                  fontSize: "0.78rem",
                  color: "var(--text-2)",
                  whiteSpace: "nowrap",
                }}
              >
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, ri) => (
            <tr key={ri} style={{ borderTop: "1px solid var(--border)" }}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={ci === 0 ? "mono" : undefined}
                  style={{
                    padding: "0.5rem 0.7rem",
                    fontSize: ci === 0 ? "0.7rem" : "0.78rem",
                    verticalAlign: "top",
                    color: ci === 0 ? "var(--text-0)" : "var(--text-1)",
                    fontWeight: ci === 0 ? 600 : 400,
                    lineHeight: 1.55,
                  }}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Callout({
  variant,
  children,
}: {
  variant: CalloutVariant;
  children: React.ReactNode;
}) {
  const c = CALLOUT[variant];
  return (
    <div
      className="panel"
      style={{ borderLeft: `3px solid ${c.border}`, margin: "1.25rem 0" }}
    >
      <div
        className="panel-body"
        style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}
      >
        <span style={{ color: c.border, fontSize: "0.95rem", flexShrink: 0 }}>
          {c.icon}
        </span>
        <div
          style={{
            color: "var(--text-1)",
            fontSize: "0.9rem",
            lineHeight: 1.65,
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}

// Ficha de fármaco: panel con nombre + parámetros clave
function DrugCard({
  code,
  name,
  subtitle,
  rows,
}: {
  code: string;
  name: string;
  subtitle: string;
  rows: [string, string][];
}) {
  return (
    <div className="panel" style={{ marginBottom: "1rem" }}>
      <div className="panel-header">
        <span className="dot" /> {code} · {name}
      </div>
      <div className="panel-body" style={{ display: "grid", gap: "0.5rem" }}>
        <p
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.78rem",
            margin: "0 0 0.25rem",
          }}
        >
          {subtitle}
        </p>
        {rows.map(([label, value], i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "baseline",
              gap: "0.75rem",
              paddingBottom: "0.4rem",
              borderBottom:
                i === rows.length - 1 ? "none" : "1px solid var(--border)",
            }}
          >
            <span
              className="mono"
              style={{
                color: "var(--text-2)",
                fontSize: "0.78rem",
                flexShrink: 0,
                maxWidth: "42%",
              }}
            >
              {label}
            </span>
            <span
              style={{
                color: "var(--text-1)",
                fontSize: "0.9rem",
                textAlign: "right",
                lineHeight: 1.5,
              }}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ------------------------------------------------------------
// Página
// ------------------------------------------------------------
export default function DeliriumEmergenciaPage() {
  return (
    <div
      className="wrap"
      style={{ paddingTop: "1.75rem", paddingBottom: "3rem", maxWidth: 860 }}
    >
      {/* Migas */}
      <Link href="/guias" className="miga">
        ‹ Guías
      </Link>

      {/* Header estándar */}
      <div style={{ margin: "1rem 0 1.5rem" }}>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800, lineHeight: 1.2 }}>
          Delirium postoperatorio y agitación al despertar
        </h1>
        <p
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.82rem",
            marginTop: "0.4rem",
            lineHeight: 1.7,
          }}
        >
          CAM-ICU · PAED · factores de riesgo · prevención · manejo agudo ·
          dexmedetomidina
        </p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.85rem" }}>
          <span className="tag tag-accent">Referencia</span>
          <span className="tag tag-muted">ESAIC 2024</span>
          <span className="tag tag-muted">CAM-ICU</span>
          <span className="tag tag-muted">PAED</span>
        </div>
      </div>

      {/* Aviso de encuadre */}
      <Callout variant="info">
        Son dos entidades distintas. El <b>delirium postoperatorio (DPO)</b> es un
        trastorno agudo y fluctuante de la atención y la cognición, típico de{" "}
        <b>adultos mayores</b>, que aparece en las primeras horas–días; se
        pesquisa con <b>CAM-ICU</b> o CAM. La <b>agitación al despertar</b>{" "}
        (<i>emergence delirium</i>) es un estado transitorio de agitación
        psicomotora durante la salida de la anestesia, característico del{" "}
        <b>niño</b> tras sevoflurano; se cuantifica con la escala <b>PAED</b>.
        Comparten manejo (descartar causas orgánicas primero) pero difieren en
        riesgo, curso y pronóstico.
      </Callout>

      {/* ==================== DEFINICIONES ==================== */}
      <SectionHeader
        label="1 · Delirium postop (adulto) vs agitación al despertar (niño)"
        note="Misma cara, distinto libro: uno predice mortalidad, el otro suele autolimitarse"
      />

      <DataTable
        table={{
          headers: ["Rasgo", "Delirium postop (DPO)", "Emergence delirium"],
          rows: [
            [
              "Población típica",
              "Adulto mayor (≥ 65 a), fragilidad, deterioro cognitivo previo.",
              "Pediátrico (2–7 a), preescolar; también adultos ansiosos.",
            ],
            [
              "Momento",
              "Postop inmediato hasta 5–7 días (a menudo día 1–3).",
              "En la emergencia / primeros 10–30 min tras extubar.",
            ],
            [
              "Cuadro",
              "Inatención fluctuante, pensamiento desorganizado, ± alteración de conciencia; hipo/hiper/mixto.",
              "Agitación, llanto inconsolable, no reconoce a los padres, desorientación no dirigible.",
            ],
            [
              "Herramienta",
              "CAM-ICU (intubado/UCI) o CAM / 4AT (planta).",
              "Escala PAED (≥ 10 sugiere emergence delirium).",
            ],
            [
              "Curso / pronóstico",
              "Asociado a mortalidad, estancia prolongada y deterioro cognitivo a largo plazo.",
              "Suele autolimitarse en < 30 min; riesgo de autolesión / retirada de vías durante el episodio.",
            ],
          ],
        }}
      />
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "-0.5rem 0 1rem",
        }}
      >
        Ref: Aldecoa C, et al. Eur J Anaesthesiol 2024;41(2):81-108. PMID 37599617 · doi:10.1097/eja.0000000000001876 (solo adultos) ·
        Ely EW, et al. JAMA 2001;286:2703 · PMID 11730446 ·
        doi:10.1001/jama.286.21.2703 (CAM-ICU) · Sikich N, Lerman J.
        Anesthesiology 2004;100:1138 · PMID 15114210 ·
        doi:10.1097/00000542-200405000-00015 (PAED).
      </p>

      {/* ==================== CAM-ICU ==================== */}
      <SectionHeader
        label="2 · Evaluación del DPO — CAM-ICU"
        note="Delirium = fallo agudo de atención; si no lo buscas activamente, el hipoactivo se te escapa"
      />

      <Callout variant="info">
        El <b>CAM-ICU</b> es positivo si están presentes las Características{" "}
        <b>1 y 2</b> más la <b>3 ó 4</b>. Requiere primero un nivel de conciencia
        evaluable (RASS ≥ −3; si RASS −4/−5 el paciente no es valorable). El{" "}
        <b>subtipo hipoactivo</b> es el más frecuente y el que más se pasa por
        alto en el adulto mayor.
      </Callout>

      <DataTable
        table={{
          headers: ["Característica", "Qué evalúa", "Positiva si"],
          rows: [
            [
              "1 · Inicio agudo / curso fluctuante",
              "Cambio agudo respecto al basal o fluctuación en 24 h.",
              "Presente.",
            ],
            [
              "2 · Inatención",
              "Test de letras (apretar en la 'A') o de dígitos.",
              "> 2 errores en 10 ítems.",
            ],
            [
              "3 · Nivel de conciencia alterado",
              "RASS distinto de 0 (cero).",
              "RASS ≠ 0 en el momento de la evaluación.",
            ],
            [
              "4 · Pensamiento desorganizado",
              "Preguntas sí/no y órdenes simples.",
              "> 1 error.",
            ],
          ],
        }}
      />
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "-0.5rem 0 1rem",
        }}
      >
        Ref: Ely EW, et al. Delirium in mechanically ventilated patients
        (CAM-ICU). JAMA 2001;286(21):2703-2710 · PMID 11730446 ·
        doi:10.1001/jama.286.21.2703 · Devlin JW, et al. PADIS Guidelines. Crit
        Care Med 2018;46:e825. PMID 30113379 · doi:10.1097/ccm.0000000000003299
      </p>

      {/* ==================== PAED ==================== */}
      <SectionHeader
        label="3 · Agitación al despertar (pediátrico) — escala PAED"
        note="No todo llanto es dolor, pero descarta dolor antes de llamarlo emergence delirium"
      />

      <Callout variant="info">
        La <b>Pediatric Anesthesia Emergence Delirium (PAED)</b> puntúa 5 ítems
        de 0 a 4 (rango total <b>0–20</b>). Umbral operativo habitual:{" "}
        <b>PAED ≥ 10</b> sugiere emergence delirium; puntos de corte ≥ 12 se usan
        para mayor especificidad. Los tres primeros ítems (contacto ocular,
        acciones con propósito, conciencia del entorno) son los que mejor
        discriminan del dolor.
      </Callout>

      <DataTable
        table={{
          headers: ["Ítem PAED", "Se puntúa (0–4)"],
          rows: [
            ["1 · Contacto ocular con el cuidador", "0 = mucho … 4 = nada (invertido)"],
            ["2 · Acciones con propósito", "0 = mucho … 4 = nada (invertido)"],
            ["3 · Consciente del entorno", "0 = mucho … 4 = nada (invertido)"],
            ["4 · Inquietud / intranquilidad", "0 = nada … 4 = extrema"],
            ["5 · Inconsolable", "0 = nada … 4 = extrema"],
          ],
        }}
      />
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "-0.5rem 0 1rem",
        }}
      >
        Ref: Sikich N, Lerman J. Development and psychometric evaluation of the
        PAED scale. Anesthesiology 2004;100(5):1138-1145. PMID 15114210 ·
        doi:10.1097/00000542-200405000-00015
      </p>

      <Callout variant="warn">
        Antes de etiquetar <i>emergence delirium</i> en el niño, <b>descarta
        dolor</b> (la causa reversible más frecuente y confundible): un niño con
        dolor también llora inconsolable. Si hay dolor, analgésico primero, no
        sedante.
      </Callout>

      {/* ==================== FACTORES DE RIESGO ==================== */}
      <SectionHeader
        label="4 · Factores de riesgo"
        note="La mayoría son modificables o al menos anticipables; identificarlos ES la prevención"
      />

      <DataTable
        table={{
          headers: ["Dominio", "Delirium postop (adulto)", "Emergence delirium (niño)"],
          rows: [
            [
              "Paciente",
              "Edad avanzada, deterioro cognitivo / demencia, fragilidad, depresión, déficit sensorial (visual/auditivo).",
              "Edad preescolar (2–7 a), temperamento ansioso, ansiedad preoperatoria de padre/hijo.",
            ],
            [
              "Fármacos",
              "Benzodiacepinas, anticolinérgicos, opioides a dosis altas, polifarmacia, deprivación (alcohol/BZD).",
              "Anestésicos volátiles insolubles (sevoflurano > desflurano); despertar muy rápido.",
            ],
            [
              "Basal / metabólico",
              "Deshidratación, alteraciones hidroelectrolíticas, anemia, comorbilidad (renal/hepática).",
              "Ayuno prolongado, hipoglucemia, disconfort.",
            ],
            [
              "Cirugía / entorno",
              "Cirugía mayor/urgente, cardíaca, cadera; dolor mal controlado, UCI, sueño interrumpido, sondas.",
              "ORL / oftálmica (adenoamigdalectomía, estrabismo), procedimientos cortos, despertar en entorno extraño.",
            ],
          ],
        }}
      />
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "-0.5rem 0 1rem",
        }}
      >
        Ref: Aldecoa C, et al. Eur J Anaesthesiol 2024;41(2):81-108. PMID 37599617 · doi:10.1097/eja.0000000000001876 (solo adultos) ·
        Vlisides P, Avidan M. F1000Res 2019;8:F1000 Faculty Rev-607 · PMID
        31105934 · doi:10.12688/f1000research.16780.1 · Dahmani S, et al. Br J
        Anaesth 2010;104:216 · PMID 20047899 · doi:10.1093/bja/aep376
        (metaanálisis emergence delirium pediátrico).
      </p>

      {/* ==================== PREVENCIÓN ==================== */}
      <SectionHeader
        label="5 · Prevención"
        note="Más barato y más efectivo que tratar: casi todo se juega antes de que empiece"
      />

      <Callout variant="danger">
        <b>Evitar benzodiacepinas y anticolinérgicos de acción central</b>{" "}
        (atropina, escopolamina) en el adulto mayor: son un factor de riesgo
        precipitante de DPO. La ESAIC 2024 pide revisar la polifarmacia antes de
        la cirugía y no sugiere benzodiacepinas para tratar el DPO, salvo en la
        deprivación alcohólica.
      </Callout>

      <DataTable
        table={{
          headers: ["Medida", "Contenido", "Aplica a"],
          rows: [
            [
              "No benzodiacepinas / anticolinérgicos",
              "Evitar premedicación con BZD y anticolinérgicos centrales; revisar fármacos deliriógenos.",
              "Adulto mayor.",
            ],
            [
              "Profundidad guiada por EEG",
              "Monitor de profundidad (BIS/EEG procesado) para evitar anestesia excesivamente profunda (ESAIC 2024: recomendación débil, evidencia baja). Efecto sobre el DPO inconsistente: CODA y SuDoCo lo redujeron; ENGAGES no (guiado por EEG 26.0 % vs habitual 23.0 %; P = 0.22); metaanálisis de 4 ensayos OR 0.76 (IC 95 % 0.55–1.06); metaanálisis ESAIC 2024 de 8 ensayos OR 0.78 (0.60–1.01).",
              "Adulto (esp. mayor).",
            ],
            [
              "Analgesia multimodal ahorradora de opioides",
              "Paracetamol, AINE, bloqueos regionales, dexametasona, lidocaína; el dolor controlado ↓ DPO. La ketamina intraoperatoria no redujo el DPO y aumentó alucinaciones y pesadillas (PODCAST).",
              "Ambos.",
            ],
            [
              "Dexmedetomidina",
              "Adulto: la ESAIC 2024 no sugiere ningún fármaco como profilaxis; frente a placebo redujo el DPO en cirugía no cardíaca, no en la cardíaca, con más bradicardia (OR 1.60) e hipotensión (OR 1.23). Niño: reduce la agitación al despertar tras volátiles (Dahmani 2010).",
              "Ambos.",
            ],
            [
              "Medidas no farmacológicas (bundle)",
              "Orientación, gafas/audífonos, movilización precoz, higiene del sueño (antifaz y tapones), hidratación y nutrición precoz, retirada precoz de sondas. ESAIC 2024: recomendación fuerte en todo paciente en riesgo (RR 0.62; IC 95 % 0.41–0.92).",
              "Adulto (protocolo tipo HELP).",
            ],
            [
              "Optimizar la emergencia pediátrica",
              "Considerar propofol o dexmedetomidina; reunir al niño con los padres pronto; ambiente tranquilo.",
              "Niño.",
            ],
          ],
        }}
      />
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "-0.5rem 0 1rem",
        }}
      >
        Ref: Aldecoa C, et al. Eur J Anaesthesiol 2024;41(2):81-108. PMID 37599617 · doi:10.1097/eja.0000000000001876 (solo adultos) · Inouye SK, et al. (HELP) N Engl J Med
        1999;340:669 · PMID 10053175 · doi:10.1056/nejm199903043400901 · Su X, et
        al. Dexmedetomidina profiláctica y delirium postop. Lancet 2016;388:1893.
        PMID 27542303 · doi:10.1016/s0140-6736(16)30580-3 · Vlisides P, Avidan M.
        F1000Res 2019;8:F1000 Faculty Rev-607 · PMID 31105934 ·
        doi:10.12688/f1000research.16780.1 (anestesia guiada por EEG: CODA,
        SuDoCo, ENGAGES y metaanálisis).
      </p>

      {/* ==================== MANEJO AGUDO ==================== */}
      <SectionHeader
        label="6 · Manejo agudo — primero descartar causas"
        note="Agitación al despertar = hipoxia hasta demostrar lo contrario; el sedante nunca es el paso 1"
      />

      <Callout variant="danger">
        Ante cualquier paciente agitado en recuperación, <b>descarta primero
        causas orgánicas reversibles</b> antes de sedar: la sedación sobre una
        hipoxia o una hipoglucemia puede ser letal.
      </Callout>

      <DataTable
        table={{
          headers: ["Causa a descartar", "Cómo", "Acción"],
          rows: [
            [
              "Hipoxia / hipercapnia",
              "SpO₂, capnografía, patrón respiratorio, vía aérea.",
              "O₂, permeabilizar vía aérea, ventilar; excluir obstrucción/curarización residual.",
            ],
            [
              "Dolor",
              "Evaluar signos de dolor; contexto quirúrgico.",
              "Analgesia (multimodal/opioide titulado); en niño, causa nº 1 confundible.",
            ],
            [
              "Globo vesical",
              "Palpación / ecografía vesical; sondaje.",
              "Descomprimir (sonda) — causa clásica y muy frecuente de agitación.",
            ],
            [
              "Hipoglucemia",
              "Glucemia capilar.",
              "Corregir glucosa; siempre medir en agitación inexplicada.",
            ],
            [
              "Otros metabólicos",
              "Na⁺, otros electrolitos, temperatura, deprivación.",
              "Corregir la alteración; revisar deprivación de alcohol/BZD.",
            ],
            [
              "No farmacológico",
              "Reorientar, ambiente calmado, presencia de familia; en niño, reunir con padres.",
              "Primera línea siempre; a menudo suficiente (esp. emergence delirium autolimitado).",
            ],
          ],
        }}
      />
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "-0.5rem 0 1rem",
        }}
      >
        Ref: Aldecoa C, et al. Eur J Anaesthesiol 2024;41(2):81-108. PMID 37599617 · doi:10.1097/eja.0000000000001876 (solo adultos) · Práctica de recuperación
        postanestésica (PACU) — descartar hipoxia/dolor/globo vesical antes de
        sedación farmacológica.
      </p>

      <Callout variant="warn">
        Solo tras descartar/tratar causas orgánicas y agotar medidas no
        farmacológicas se considera tratamiento farmacológico, y únicamente si
        hay angustia intensa y refractaria o <b>riesgo de daño</b> (autolesión, retirada de vías/tubo, imposibilidad
        de cuidado). No se usan fármacos para tratar el delirium <i>hipoactivo</i>.
      </Callout>

      {/* ==================== FÁRMACOS ==================== */}
      <SectionHeader
        label="7 · Fármacos en el episodio agudo"
        note="Dosis mínima eficaz, titulada; el objetivo es seguridad, no dejar al paciente inconsciente"
      />

      <DrugCard
        code="DEX"
        name="Dexmedetomidina"
        subtitle="Agonista α₂ selectivo · sedación sin depresión respiratoria significativa; también profilaxis"
        rows={[
          ["Perfusión (adulto)", "0.2–0.7 µg/kg/h IV, titular a efecto (rango hasta ~1.4)"],
          ["Bolo de carga (opcional)", "0.5–1 µg/kg IV en 10 min (vigilar bradicardia/hipotensión)"],
          ["Emergence delirium (niño)", "Rescate 0.5 µg/kg IV, dosis única (Han 2022, ECA unicéntrico, n=53, en delirium establecido, PAED ≥15); profilaxis intraop ~0.3–0.5 µg/kg"],
          ["Ventaja", "No es benzodiacepina. Para tratar el DPO, la ESAIC 2024 solo la sugiere en cirugía cardíaca; en el niño, ↓ agitación del despertar. En el adulto de UCI con ventilación mecánica, PADIS 2025 la sugiere sobre propofol cuando se prioriza sedación ligera o reducir el delirium (condicional)"],
          ["Precaución", "Bradicardia e hipotensión; evitar carga rápida"],
        ]}
      />

      <DrugCard
        code="HALO"
        name="Haloperidol (dosis baja)"
        subtitle="Antipsicótico típico · para delirium hiperactivo con agitación peligrosa en el adulto"
        rows={[
          ["Dosis baja (adulto)", "0.5–1 mg IV/IM; repetir solo si persiste el riesgo, a la mínima dosis eficaz. Total diario < 3 mg (ESAIC 2024: más mortalidad con ≥ 6 mg/día)"],
          ["Anciano", "Dosis inicial 0.125–0.25 mg; titular a la mínima eficaz (ESAIC 2024)"],
          ["Indicación", "Agitación con riesgo de daño; NO para delirium hipoactivo"],
          ["Vigilar", "QTc (ECG), riesgo torsade; extrapiramidalismo"],
          ["Evidencia", "PADIS 2018 sugiere no usarlo para prevenir el delirium y no ha demostrado acortarlo (MIND-USA); PADIS 2025 no emite recomendación sobre antipsicóticos para tratarlo. Solo control sintomático puntual"],
        ]}
      />

      <DrugCard
        code="PROP"
        name="Propofol"
        subtitle="Anestésico IV · previene la agitación pediátrica del despertar con volátiles; también se usa para abortarla"
        rows={[
          ["Emergence delirium (niño)", "Bolo 1 mg/kg IV para abortar el episodio agudo (Han 2022: menos eficaz que dexmedetomidina 0.5 µg/kg; 70 % respondió a la primera dosis)"],
          ["Profilaxis (niño)", "~1 mg/kg IV al final de la cirugía tras sevoflurano"],
          ["Ventaja", "Rápido; reduce la agitación del despertar con volátiles"],
          ["Precaución", "Depresión respiratoria e hipotensión; requiere monitorización"],
        ]}
      />

      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "0 0 1rem",
        }}
      >
        Ref: Aldecoa C, et al. Eur J Anaesthesiol 2024;41(2):81-108. PMID 37599617 · doi:10.1097/eja.0000000000001876 (solo adultos) ·
        Devlin JW, et al. PADIS. Crit Care Med 2018;46:e825 · PMID 30113379 ·
        doi:10.1097/ccm.0000000000003299 · Lewis K, et al. PADIS 2025. Crit Care Med
        2025;53(3):e711-e727 · PMID 39982143 · doi:10.1097/ccm.0000000000006574 · Girard TD, et al. (MIND-USA).
        N Engl J Med 2018;379(26):2506-2516 · PMID 30346242 · doi:10.1056/nejmoa1808217 ·
        Dahmani S, et al. Br J Anaesth 2010;104:216 · PMID 20047899 ·
        doi:10.1093/bja/aep376 (profilaxis de la agitación al despertar:
        propofol OR 0.21, agonistas α₂ OR 0.23; no evalúa el tratamiento del
        episodio establecido) · Han X, et al. Paediatr Anaesth
        2022;32(3):446-451 · PMID 34918443 · doi:10.1111/pan.14381 (ECA
        unicéntrico, n=53: rescate del emergence delirium establecido,
        dexmedetomidina 0.5 µg/kg vs propofol 1 mg/kg) · Ficha técnica de
        dexmedetomidina.
      </p>

      <Callout variant="danger">
        <b>Haloperidol:</b> PADIS 2018 sugiere no usarlo para prevenir el delirium y no
        ha demostrado acortarlo (MIND-USA); PADIS 2025 no emite recomendación para tratarlo. Es
        solo control sintomático de la agitación peligrosa. Contraindicado o de
        alto riesgo en Parkinson, demencia por cuerpos de Lewy y QTc prolongado.
        En estos, valorar dexmedetomidina (la ESAIC 2024 solo la sugiere tras
        cirugía cardíaca).
      </Callout>

      {/* ==================== PEDIÁTRICO — SEVOFLURANO ==================== */}
      <SectionHeader
        label="8 · Foco pediátrico — sevoflurano como causa"
        note="El despertar demasiado limpio y demasiado rápido tiene un precio: el niño se despierta en pánico"
      />

      <Callout variant="info">
        Los anestésicos volátiles insolubles, en especial el <b>sevoflurano</b>{" "}
        (y el desflurano), son la causa reconocida de emergence delirium
        pediátrico: producen un despertar rápido en un cerebro aún desorientado.
        La profilaxis con <b>dexmedetomidina</b> o <b>propofol</b> reduce su
        incidencia frente a mantener solo el volátil.
      </Callout>

      <DataTable
        table={{
          headers: ["Estrategia pediátrica", "Detalle"],
          rows: [
            [
              "Profilaxis con dexmedetomidina",
              "~0.3–0.5 µg/kg IV intraoperatorio; reduce emergence delirium tras sevoflurano.",
            ],
            [
              "Propofol al final",
              "~1 mg/kg IV al término; suaviza la transición del volátil al despertar.",
            ],
            [
              "Analgesia previa",
              "Bloqueo regional / analgésico eficaz: descartar dolor como gatillo.",
            ],
            [
              "Entorno",
              "Despertar tranquilo, reunir con los padres pronto, minimizar estímulos.",
            ],
            [
              "Rescate del episodio",
              "Dexmedetomidina 0.5 µg/kg IV, dosis única, o propofol 1 mg/kg IV en bolo único (Han 2022, ECA unicéntrico, n=53, PAED ≥15: respuesta con una dosis 100 % vs 70 %); casi siempre autolimitado (< 30 min).",
            ],
          ],
        }}
      />
      <p
        className="mono"
        style={{
          color: "var(--text-3)",
          fontSize: "0.78rem",
          margin: "-0.5rem 0 1.5rem",
        }}
      >
        Ref: Dahmani S, et al. Pharmacological prevention of sevoflurane- and
        desflurane-related emergence agitation in children: meta-analysis. Br J
        Anaesth 2010;104(2):216-223 · PMID 20047899 · doi:10.1093/bja/aep376
        (profilaxis; no evalúa el rescate) · Han X, et al. Paediatr Anaesth
        2022;32(3):446-451 · PMID 34918443 · doi:10.1111/pan.14381 (rescate del
        episodio establecido) · Sikich N, Lerman J. Anesthesiology
        2004;100:1138 · PMID 15114210 · doi:10.1097/00000542-200405000-00015
        (PAED).
      </p>

      {/* ==================== FUENTES ==================== */}
      <SectionHeader label="Fuentes" />
      <ul
        className="mono"
        style={{
          margin: "0 0 1.5rem",
          paddingLeft: "1.1rem",
          color: "var(--text-2)",
          fontSize: "0.82rem",
          lineHeight: 1.9,
        }}
      >
        <li>Aldecoa C, Bettelli G, Bilotta F, et al. Update of the European Society of Anaesthesiology and Intensive Care Medicine evidence-based and consensus-based guideline on postoperative delirium in adult patients. Eur J Anaesthesiol 2024;41(2):81-108. PMID 37599617 · doi:10.1097/eja.0000000000001876</li>
        <li>Ely EW, Inouye SK, Bernard GR, et al. Delirium in mechanically ventilated patients: validity and reliability of the CAM-ICU. JAMA 2001;286(21):2703-2710. PMID 11730446 · doi:10.1001/jama.286.21.2703</li>
        <li>Sikich N, Lerman J. Development and psychometric evaluation of the Pediatric Anesthesia Emergence Delirium (PAED) scale. Anesthesiology 2004;100(5):1138-1145. PMID 15114210 · doi:10.1097/00000542-200405000-00015</li>
        <li>Devlin JW, Skrobik Y, Gélinas C, et al. Clinical Practice Guidelines for the Prevention and Management of Pain, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption (PADIS). Crit Care Med 2018;46(9):e825-e873. PMID 30113379 · doi:10.1097/ccm.0000000000003299</li>
        <li>Lewis K, Balas MC, Stollings JL, et al. A Focused Update to the Clinical Practice Guidelines for the Prevention and Management of Pain, Anxiety, Agitation/Sedation, Delirium, Immobility, and Sleep Disruption in Adult Patients in the ICU. Crit Care Med 2025;53(3):e711-e727. PMID 39982143 · doi:10.1097/ccm.0000000000006574</li>
        <li>Girard TD, et al. Haloperidol and Ziprasidone for Treatment of Delirium in Critical Illness. N Engl J Med 2018;379(26):2506-2516. PMID 30346242 · doi:10.1056/nejmoa1808217</li>
        <li>Dahmani S, Stany I, Brasher C, et al. Pharmacological prevention of sevoflurane- and desflurane-related emergence agitation in children: meta-analysis. Br J Anaesth 2010;104(2):216-223. PMID 20047899 · doi:10.1093/bja/aep376</li>
        <li>Su X, Meng ZT, Wu XH, et al. Dexmedetomidine for prevention of delirium in elderly patients after non-cardiac surgery. Lancet 2016;388(10054):1893-1902. PMID 27542303 · doi:10.1016/s0140-6736(16)30580-3</li>
        <li>Inouye SK, Bogardus ST, Charpentier PA, et al. A multicomponent intervention to prevent delirium in hospitalized older patients (HELP). N Engl J Med 1999;340(9):669-676. PMID 10053175 · doi:10.1056/nejm199903043400901</li>
        <li>Vlisides P, Avidan M. Recent Advances in Preventing and Managing Postoperative Delirium. F1000Res 2019;8:F1000 Faculty Rev-607. PMID 31105934 · doi:10.12688/f1000research.16780.1</li>
        <li>Han X, Sun X, Liu X, Wang Q. Single bolus dexmedetomidine versus propofol for treatment of pediatric emergence delirium following general anesthesia. Paediatr Anaesth 2022;32(3):446-451. PMID 34918443 · doi:10.1111/pan.14381</li>
      </ul>

      {/* Disclaimer con humor negro */}
      <footer
        style={{
          marginTop: "2rem",
          paddingTop: "1.25rem",
          borderTop: "1px solid var(--border)",
        }}
      >
        <p
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.78rem",
            lineHeight: 1.8,
            textAlign: "center",
          }}
        >
          {"Dosis y escalas de literatura aceptada (ESAIC 2024 · CAM-ICU · PAED · PADIS)"}
          <br />
          {"No sustituye juicio clínico, protocolo institucional ni monitorización"}
          <br />
          Antes de sedar al agitado: O₂, dolor, vejiga, glucosa — en ese orden
        </p>
        <div style={{ display: "flex", justifyContent: "center", marginTop: "1rem" }}>
          <Link href="/guias" className="miga">
        ‹ Guías
      </Link>
        </div>
      </footer>
    </div>
  );
}
