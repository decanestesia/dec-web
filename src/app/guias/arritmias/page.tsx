import type { Metadata } from "next";
import Link from "next/link";

// ============================================================
// Guía de referencia — ARRITMIAS Y BLOQUEOS (perioperatorio + ACLS)
// Contenido clínico basado en literatura aceptada. Cada tabla/callout
// cita su fuente (Vancouver breve). NO inventar dosis ni energías.
// Fuentes primarias:
//  - Wigginton JG, et al. Circulation 2025;152(16_suppl_2):S538-S577. PMID 41122884 · doi:10.1161/cir.0000000000001376
//  - Kusumoto FM, et al. 2018 ACC/AHA/HRS Guideline on Bradycardia and
//    Cardiac Conduction Delay. Circulation 2019;140(8):e382-e482.
//  - Joglar JA, et al. Circulation 2024;149(1):e1-e156. PMID 38033089 · doi:10.1161/cir.0000000000001193
//  - Neal JM, et al. ASRA Practice Advisory on Local Anesthetic Systemic
//    Toxicity: 2020 version. Reg Anesth Pain Med 2021;46(1):81-82.
//  - Gropper MA, et al. Miller's Anesthesia. 9.ª ed. Elsevier; 2020.
//  - Flood P, et al. Stoelting's Pharmacology & Physiology in Anesthetic
//    Practice. 6.ª ed. Wolters Kluwer; 2022.
// ============================================================

export const metadata: Metadata = {
  title: "Arritmias y bloqueos — perioperatorio y ACLS",
  description:
    "Referencia estructurada de arritmias y bloqueos: bradiarritmias y bloqueo AV (1.º, 2.º Mobitz I/II, 3.º), taquicardia de complejo estrecho (TSV, FA, flutter) y ancho (TV, torsades), ritmos de paro (FV/TV sin pulso, asistolia, AESP), cardioversión sincronizada y contexto anestésico (vagal, LAST, hiperkalemia, QT largo). AHA 2025, ACC/AHA/HRS, ASRA.",
};

// ------------------------------------------------------------
// Helpers de presentación (mismo lenguaje visual que otras guías)
// ------------------------------------------------------------

type CalloutVariant = "info" | "warn" | "danger" | "ok";

const CALLOUT: Record<CalloutVariant, { border: string; icon: string }> = {
  info: { border: "var(--cyan)", icon: "ℹ" },
  warn: { border: "var(--amber)", icon: "⚠" },
  danger: { border: "var(--red)", icon: "⛔" },
  ok: { border: "var(--accent)", icon: "✓" },
};

function Callout({
  variant,
  children,
}: {
  variant: CalloutVariant;
  children: React.ReactNode;
}) {
  const c = CALLOUT[variant];
  return (
    <div className="panel" style={{ borderLeft: `3px solid ${c.border}`, margin: "1.25rem 0" }}>
      <div className="panel-body" style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}>
        <span style={{ color: c.border, fontSize: "0.95rem", lineHeight: 1.6 }}>{c.icon}</span>
        <div style={{ color: "var(--text-1)", fontSize: "0.9rem", lineHeight: 1.65 }}>{children}</div>
      </div>
    </div>
  );
}

function Table({
  headers,
  rows,
  accentCol,
}: {
  headers: string[];
  rows: React.ReactNode[][];
  accentCol?: number;
}) {
  return (
    <div style={{ overflowX: "auto", margin: "0 0 1.25rem", border: "1px solid var(--border)" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 480 }}>
        <thead>
          <tr style={{ background: "var(--bg-3)" }}>
            {headers.map((h, i) => (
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
          {rows.map((row, ri) => (
            <tr key={ri} style={{ borderTop: "1px solid var(--border)" }}>
              {row.map((cell, ci) => (
                <td
                  key={ci}
                  className={ci === (accentCol ?? -1) ? "mono" : undefined}
                  style={{
                    padding: "0.5rem 0.7rem",
                    fontSize: "0.9rem",
                    verticalAlign: "top",
                    color:
                      ci === 0
                        ? "var(--text-0)"
                        : ci === accentCol
                          ? "var(--accent)"
                          : "var(--text-1)",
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

function Section({
  n,
  title,
  children,
}: {
  n: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section style={{ marginTop: "2.5rem" }}>
      <div style={{ display: "flex", alignItems: "baseline", gap: "0.6rem", marginBottom: "0.5rem" }}>
        <span className="mono" style={{ color: "var(--accent)", fontSize: "0.82rem" }}>
          {n}
        </span>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-0)" }}>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <p style={{ color: "var(--text-1)", fontSize: "0.95rem", lineHeight: 1.75, margin: "0 0 1rem" }}>
      {children}
    </p>
  );
}

function Src({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="mono"
      style={{ color: "var(--text-3)", fontSize: "0.78rem", lineHeight: 1.65, margin: "-0.6rem 0 1.25rem", opacity: 0.85 }}
    >
      {children}
    </p>
  );
}

// ------------------------------------------------------------
// Página (Server Component — referencia estática)
// ------------------------------------------------------------
export default function ArritmiasPage() {
  return (
    <div className="wrap" style={{ paddingTop: "1.5rem", paddingBottom: "3rem", maxWidth: 820, margin: "0 auto" }}>
      <Link href="/guias" className="miga">
        ‹ Guías
      </Link>

      {/* Header estándar */}
      <header style={{ margin: "1rem 0 1.75rem" }}>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800, lineHeight: 1.2, color: "var(--text-0)" }}>
          Arritmias y bloqueos
        </h1>
        <p
          className="mono"
          style={{ color: "var(--text-3)", fontSize: "0.82rem", marginTop: "0.4rem", lineHeight: 1.7 }}
        >
          bradi · bloqueo AV · TSV · FA · flutter · TV · torsades · paro · cardioversión · anestésico
          <br />
          <span style={{ opacity: 0.6 }}>
            {"Toda taquicardia de complejo ancho es TV hasta que se demuestre lo contrario"}
          </span>
        </p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.85rem" }}>
          <span className="tag tag-accent">Referencia</span>
          <span className="tag tag-muted">ACLS 2025</span>
          <span className="tag tag-muted">ACC/AHA/HRS</span>
          <span className="tag tag-muted">ASRA</span>
        </div>
      </header>

      <Callout variant="danger">
        <b>La pregunta que ordena todo: ¿estable o inestable?</b> Inestabilidad = hipotensión,
        alteración aguda del estado mental, signos de shock, dolor torácico isquémico o insuficiencia
        cardíaca aguda <b>atribuibles a la arritmia</b>. Inestable + taquicardia → cardioversión
        sincronizada. Inestable + bradicardia → atropina → marcapasos/cronotrópicos. Sin pulso →
        algoritmo de paro.
      </Callout>

      {/* ========================================================= */}
      <Section n="01" title="Bradiarritmias y bloqueo AV">
        <P>
          En quirófano la bradicardia suele ser vagal (laringoscopia, tracción peritoneal/ocular,
          neumoperitoneo) o farmacológica (opioides, dexmedetomidina, betabloqueo). Lo que decide la
          conducta es el <b>nivel del bloqueo</b> y la <b>estabilidad</b>.
        </P>
        <Table
          headers={["Ritmo", "ECG", "Conducta"]}
          accentCol={2}
          rows={[
            ["Bradicardia sinusal", "P sinusal normal, FC < 60, cada P conduce", "Si estable: observar, retirar estímulo. Inestable: algoritmo bradicardia"],
            ["BAV 1.er grado", "PR > 200 ms constante, toda P conduce", "Casi siempre benigno; no requiere tratamiento. Vigilar progresión"],
            ["BAV 2.º Mobitz I (Wenckebach)", "PR se alarga hasta que una P no conduce; ciclo se repite", "Nodal, suele benigno. Tratar solo si sintomático → atropina"],
            ["BAV 2.º Mobitz II", "PR constante con P bloqueadas súbitas, sin alargamiento previo", "Infranodal, alto riesgo de progresar. Marcapasos; NO fiar de atropina"],
            ["BAV 3.º (completo)", "Disociación AV total; escape estrecho ~40-60 o ancho < 40", "Marcapasos transcutáneo ya; cronotrópicos; transvenoso/definitivo"],
          ]}
        />
        <Src>Kusumoto FM, et al. 2018 ACC/AHA/HRS Bradycardia Guideline. Circulation 2019;140(8):e382-e482.</Src>

        <Callout variant="warn">
          <b>Mobitz II y bloqueo completo suelen ser infranodales</b> (His-Purkinje): la atropina
          puede <b>no servir o empeorar</b> (acelera la aurícula sin conducir). No dependas de ella —
          prepara marcapasos.
        </Callout>

        <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-0)", margin: "1.5rem 0 0.5rem" }}>
          Algoritmo de bradicardia inestable (ACLS 2025)
        </h3>
        <Table
          headers={["Paso", "Intervención", "Dosis"]}
          accentCol={2}
          rows={[
            ["1", "Atropina IV en bolo", "1 mg c/3-5 min, máx 3 mg"],
            ["2a", "Marcapasos transcutáneo", "Preferente en Mobitz II / bloqueo completo"],
            ["2b", "Dopamina en infusión", "5-20 mcg/kg/min"],
            ["2c", "Epinefrina en infusión", "2-10 mcg/min"],
            ["3", "Marcapasos transvenoso / EF", "Si no responde"],
          ]}
        />
        <Src>Wigginton JG, et al. Circulation 2025;152(16_suppl_2):S538-S577. PMID 41122884 · doi:10.1161/cir.0000000000001376</Src>
        <Callout variant="info">
          <b>Bradicardia vagal intraop:</b> retira el estímulo primero. <b>Glicopirrolato 0.2-0.4 mg IV</b>{" "}
          (menos taquicardia/SNC) o <b>atropina 0.4-1 mg IV</b>. Si es por remifentanilo, baja o detén la infusión.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="02" title="Taquicardia de complejo estrecho (< 120 ms)">
        <P>
          Distingue primero la <b>taquicardia sinusal</b> (una respuesta, no una arritmia primaria:
          trata la causa) de las taquicardias que sí requieren intervención sobre el ritmo.
        </P>
        <Table
          headers={["Ritmo", "ECG", "Manejo (estable)"]}
          accentCol={2}
          rows={[
            ["Taquicardia sinusal", "P sinusal, > 100, cada P conduce", "Tratar la causa (dolor, plano ligero, hipovolemia, fiebre/HM, hipercapnia). NO cardiovertir"],
            ["TSV paroxística (AVNRT/AVRT)", "Regular, estrecho, ~150-250; P no visibles o retrógradas", "Vagales → adenosina 6 mg → 12 mg IV rápido; alternativa: diltiazem o betabloqueante. Inestable: cardioversión sincronizada 100 J"],
            ["Fibrilación auricular", "Irregularmente irregular, sin P organizadas", "Control de frecuencia: betabloqueante, o diltiazem/verapamilo solo si la FEVI es > 40 %. Si fallan o están contraindicados: digoxina, magnesio IV o amiodarona IV. Inestable: cardioversión sincronizada inmediata. Anticoagular según duración y CHA₂DS₂-VASc"],
            ["Flutter auricular", "Ondas F en dientes de sierra (~300), conducción 2:1 → FC ~150", "Control de frecuencia como FA; ablación curativa"],
          ]}
        />
        <Src>Wigginton JG, et al. Circulation 2025;152(16_suppl_2):S538-S577. PMID 41122884 · doi:10.1161/cir.0000000000001376 · Joglar JA, et al. Circulation 2024;149(1):e1-e156. PMID 38033089 · doi:10.1161/cir.0000000000001193</Src>

        <Callout variant="info">
          <b>Adenosina:</b> 6 mg IV push rápido + flush; si no revierte en 1-2 min → 12 mg.
          Avisa al paciente (disnea u opresión transitoria). <b>Contraindicada en asma</b> y en la FA
          preexcitada (WPW); dosis reducida en el corazón trasplantado. <b>Diltiazem:</b> 0.25 mg/kg
          IV (peso real) en 2 min, luego infusión; no con FEVI ≤ 40 %.
        </Callout>

        <Callout variant="danger">
          <b>WPW + FA:</b> NO uses bloqueadores del nodo AV (adenosina, verapamilo, diltiazem,
          digoxina, betabloqueantes) <b>ni amiodarona IV</b>: pueden acelerar la conducción por la vía
          accesoria y degenerar en FV. Inestable: <b>cardioversión</b>. Estable: <b>procainamida</b> o{" "}
          <b>ibutilida</b> IV.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="03" title="Taquicardia de complejo ancho (≥ 120 ms)">
        <Callout variant="danger">
          <b>Toda taquicardia de complejo ancho es TV hasta que se demuestre lo contrario.</b> Ante la
          duda, trátala como TV: es lo más seguro.
        </Callout>
        <Table
          headers={["Ritmo", "ECG", "Manejo"]}
          accentCol={2}
          rows={[
            ["TV monomorfa (con pulso)", "Ancho, regular, uniforme; disociación AV / capturas apoyan TV", "Estable: amiodarona 150 mg IV en 10 min (repetir si recurre; infusión 1 mg/min ×6 h → 0.5 mg/min). Inestable: cardioversión sincronizada 100 J"],
            ["TV polimorfa / Torsades", "QRS que gira alrededor de la línea de base; asociada a QT largo", "Magnesio 1-2 g IV en 15 min; corregir K/Mg/Ca; retirar fármacos QT. Sin pulso → desfibrilar (NO sincronizada)"],
            ["TV/TSV con aberrancia", "Ancho pero de origen supraventricular", "Si claramente SV con aberrancia conocida → como TSV; si hay duda → como TV"],
          ]}
        />
        <Src>Wigginton JG, et al. Circulation 2025;152(16_suppl_2):S538-S577. PMID 41122884 · doi:10.1161/cir.0000000000001376</Src>
      </Section>

      {/* ========================================================= */}
      <Section n="04" title="Ritmos de paro (sin pulso) — ACLS">
        <Callout variant="ok">
          <b>RCP de alta calidad:</b> 100-120 compresiones/min, profundidad 5-6 cm, retroceso torácico
          completo, minimizar interrupciones, 30:2 sin vía aérea avanzada. Cambiar compresor c/2 min.
        </Callout>
        <Table
          headers={["Categoría", "Ritmos", "Manejo"]}
          accentCol={2}
          rows={[
            [
              "Desfibrilables",
              "FV / TV sin pulso",
              "Desfibrilar (bifásico según el fabricante, 120-200 J; si no se conoce, la máxima) → RCP 2 min · Epinefrina 1 mg IV/IO c/3-5 min · Amiodarona 300 mg → 150 mg (alt. lidocaína 1-1.5 mg/kg → 0.5-0.75)",
            ],
            [
              "No desfibrilables",
              "Asistolia / AESP",
              "NO desfibrilar · RCP continua · Epinefrina 1 mg IV/IO c/3-5 min lo antes posible · buscar causas reversibles",
            ],
          ]}
        />
        <Src>Wigginton JG, et al. Circulation 2025;152(16_suppl_2):S538-S577. PMID 41122884 · doi:10.1161/cir.0000000000001376</Src>

        <Callout variant="warn">
          <b>Causas reversibles (H y T).</b>{" "}
          <b>H:</b> Hipovolemia · Hipoxia · Hidrogeniones (acidosis) · Hipo/Hiperkalemia · Hipotermia.{" "}
          <b>T:</b> neumotórax a Tensión · Taponamiento · Tóxicos · Trombosis pulmonar (TEP) ·
          Trombosis coronaria (IAM).
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="05" title="Cardioversión sincronizada — energías (bifásico)">
        <Table
          headers={["Ritmo", "Energía inicial", "Nota"]}
          accentCol={1}
          rows={[
            ["TSV (estrecho regular)", "100 J", "Escalar si falla"],
            ["Flutter auricular", "200 J", "Escalar si falla"],
            ["Fibrilación auricular", "≥ 200 J", "También en la cardioversión electiva"],
            ["Ancho regular (TV monomorfa con pulso)", "100 J", "Escalar si falla"],
            ["Ancho irregular (TV polimorfa)", "NO sincronizar", "Desfibrilar (dosis de desfibrilación)"],
          ]}
        />
        <Src>Wigginton JG, et al. Circulation 2025;152(16_suppl_2):S538-S577. PMID 41122884 · doi:10.1161/cir.0000000000001376</Src>
        <Callout variant="info">
          Pulsa <b>sync</b> en las de complejo con pulso y <b>seda</b> si el paciente está consciente.
          En la TV polimorfa el sincronizador no engancha → desfibrila.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="06" title="Contexto anestésico">
        <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-0)", margin: "0.5rem 0" }}>
          Bradicardia vagal aguda
        </h3>
        <P>
          Gatillos: tracción peritoneal/mesentérica, reflejo oculocardíaco, laringoscopia,
          neumoperitoneo, presión sobre seno carotídeo. <b>Retira el estímulo</b> primero; atropina
          0.4-1 mg IV o glicopirrolato 0.2-0.4 mg IV; si progresa → algoritmo bradicardia.
        </P>

        <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-0)", margin: "1.25rem 0 0.5rem" }}>
          Arritmia por LAST (toxicidad por anestésico local)
        </h3>
        <Callout variant="danger">
          Sospecha ante convulsión o colapso CV/arritmias (bradi, bloqueo, TV, asistolia) tras dosis de
          AL (bupivacaína, la más cardiotóxica). <b>Emulsión lipídica 20%</b>: <b>≥ 70 kg, 100 mL
          en 2-3 min</b> → 200-250 mL en 15-20 min; <b>&lt; 70 kg, 1.5 mL/kg</b> → 0.25 mL/kg/min. Si sigue
          inestable, repetir el bolo o duplicar la infusión; máximo 12 mL/kg. <b>Reduce epinefrina a &lt; 1 mcg/kg.</b> Evita
          vasopresina, bloqueadores de canal de Ca, betabloqueantes y más anestésico local.
        </Callout>
        <Src>Neal JM, et al. ASRA LAST checklist: 2020 version. Reg Anesth Pain Med 2021;46(1):81-82. PMID 33148630 · doi:10.1136/rapm-2020-101986</Src>

        <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-0)", margin: "1.25rem 0 0.5rem" }}>
          Hiperkalemia
        </h3>
        <P>
          ECG progresivo: T picudas → PR largo/P aplanada → QRS ancho → onda sinusoidal → paro.
        </P>
        <Table
          headers={["Objetivo", "Intervención", "Dosis"]}
          accentCol={2}
          rows={[
            ["Estabilizar membrana", "Gluconato de calcio 10% (o cloruro por vía central)", "Gluconato 10 %: 10-30 mL IV; cloruro 10 %: 5-10 mL por vía central. Efecto en minutos; repetir según ECG"],
            ["Redistribuir", "Insulina regular + dextrosa · salbutamol · bicarbonato si acidosis", "Insulina 10 U IV + dextrosa 25 g"],
            ["Eliminar", "Diuréticos · resinas · diálisis", "Diálisis = definitivo"],
          ]}
        />
        <Src>Gropper MA, et al. Miller&apos;s Anesthesia. 9.ª ed. Elsevier; 2020.</Src>

        <h3 style={{ fontSize: "1rem", fontWeight: 700, color: "var(--text-0)", margin: "1.25rem 0 0.5rem" }}>
          QT prolongado / prevención de torsades
        </h3>
        <P>
          Fármacos que prolongan QT frecuentes en quirófano: droperidol, ondansetrón, haloperidol,
          metadona, azitromicina, antipsicóticos. Identifica y suspende el agente; <b>corrige K, Mg y
          Ca</b>; evita combinaciones; monitoriza QTc. Si aparece torsades → magnesio (ver §03).
        </P>
        <Src>Stoelting&apos;s Pharmacology &amp; Physiology in Anesthetic Practice, 6.ª ed.; Miller&apos;s 9.ª ed.</Src>
      </Section>

      {/* ========================================================= */}
      <Section n="07" title="Referencias">
        <ol
          style={{
            color: "var(--text-2)",
            fontSize: "0.82rem",
            lineHeight: 1.7,
            paddingLeft: "1.2rem",
            margin: 0,
          }}
        >
          <li>Wigginton JG, Agarwal S, Bartos JA, et al. Part 9: Adult Advanced Life Support: 2025 American Heart Association Guidelines for CPR and ECC. Circulation 2025;152(16_suppl_2):S538-S577. PMID 41122884 · doi:10.1161/cir.0000000000001376</li>
          <li>Kusumoto FM, Schoenfeld MH, Barrett C, et al. 2018 ACC/AHA/HRS Guideline on the Evaluation and Management of Patients With Bradycardia and Cardiac Conduction Delay. Circulation 2019;140(8):e382-e482.</li>
          <li>Joglar JA, Chung MK, Armbruster AL, et al. 2023 ACC/AHA/ACCP/HRS Guideline for the Diagnosis and Management of Atrial Fibrillation. Circulation 2024;149(1):e1-e156. PMID 38033089 · doi:10.1161/cir.0000000000001193</li>
          <li>Neal JM, Neal EJ, Weinberg GL. ASRA Local Anesthetic Systemic Toxicity checklist: 2020 version. Reg Anesth Pain Med 2021;46(1):81-82.</li>
          <li>Gropper MA, Cohen NH, Eriksson LI, et al. Miller&apos;s Anesthesia. 9.ª ed. Elsevier; 2020.</li>
          <li>Flood P, Rathmell JP, Urman RD. Stoelting&apos;s Pharmacology &amp; Physiology in Anesthetic Practice. 6.ª ed. Wolters Kluwer; 2022.</li>
        </ol>
      </Section>

      {/* Disclaimer (tono serio, sin humor clínico) */}
      <footer style={{ marginTop: "2.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--border)" }}>
        <p
          className="mono"
          style={{ color: "var(--text-3)", fontSize: "0.78rem", lineHeight: 1.75, }}
        >
          {"Dosis y energías de literatura aceptada (ACLS 2025, ACC/AHA/HRS, ASRA)"}
          <br />
          {"Referencia educativa — no sustituye el algoritmo ACLS, la monitorización ni el juicio clínico"}
          <br />
          {"Verifica dosis y energías según tu protocolo institucional"}
          <br />
          La responsabilidad clínica final es del profesional
        </p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginTop: "1rem" }}>
          <Link href="/guias" className="miga">
        ‹ Guías
      </Link>
          <Link href="/codigo" className="btn btn-outline btn-sm" style={{ textDecoration: "none" }}>
            código azul →
          </Link>
        </div>
      </footer>
    </div>
  );
}
