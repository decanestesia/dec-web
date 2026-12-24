import type { Metadata } from "next";
import Link from "next/link";

// ============================================================
// Guía de referencia — SEPSIS Y SHOCK SÉPTICO PERIOPERATORIO
// Server Component (referencia estática, sin estado).
// EXACTITUD CLÍNICA: dosis, umbrales y objetivos tomados de la
// Surviving Sepsis Campaign 2026 y literatura aceptada. Cada
// tabla/callout cita su fuente (Vancouver breve). NO inventar cifras.
// Fuentes primarias:
//  - Evans L, Rhodes A, Alhazzani W, et al. Surviving Sepsis
//    Campaign: International Guidelines for Management of Sepsis and
//    Septic Shock 2021. Crit Care Med 2021;49(11):e1063-e1143.
//  - Singer M, et al. The Third International Consensus Definitions
//    for Sepsis and Septic Shock (Sepsis-3). JAMA 2016;315(8):801-810.
//  - Annane D, et al. Hydrocortisone plus Fludrocortisone (APROCCHSS).
//    N Engl J Med 2018;378:809-818.
//  - Miller's Anesthesia, 9.ª ed. — Anesthesia for the Septic Patient.
// ============================================================

export const metadata: Metadata = {
  title: "Sepsis y shock séptico perioperatorio — Guía clínica",
  description:
    "Referencia perioperatoria de sepsis y shock séptico según Surviving Sepsis Campaign 2026: paquete de la 1.ª hora (lactato, hemocultivos, antibiótico precoz), cristaloides 30 mL/kg, vasopresores para PAM ≥ 65 (noradrenalina, vasopresina 0.03 U/min, adrenalina), reevaluación dinámica de fluidos, control del foco, hidrocortisona 200 mg/día y manejo anestésico del paciente séptico.",
  openGraph: {
    title: "Sepsis y shock séptico perioperatorio — Guía clínica · DEC",
    description:
      "Paquete de la 1.ª hora, objetivos hemodinámicos, vasopresores, corticoides y manejo anestésico del paciente séptico. Surviving Sepsis Campaign 2026.",
    type: "article",
  },
};

// ------------------------------------------------------------
// Helpers de presentación (mismo lenguaje visual que guias/extubacion)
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
        <span style={{ color: c.border, fontSize: "0.95rem", lineHeight: 1.6, flexShrink: 0 }}>{c.icon}</span>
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
export default function SepsisPerioperatoriaPage() {
  return (
    <div className="wrap" style={{ paddingTop: "1.5rem", paddingBottom: "3rem", maxWidth: 820, margin: "0 auto" }}>
      <Link href="/guias" className="miga">
        ‹ Guías
      </Link>

      {/* Header estándar */}
      <header style={{ margin: "1rem 0 1.75rem" }}>
        <h1 style={{ fontSize: "1.7rem", fontWeight: 800, lineHeight: 1.2, color: "var(--text-0)" }}>
          Sepsis y shock séptico perioperatorio
        </h1>
        <p
          className="mono"
          style={{ color: "var(--text-3)", fontSize: "0.82rem", marginTop: "0.4rem", lineHeight: 1.7 }}
        >
          paquete de la 1.ª hora · objetivos PAM ≥ 65 · vasopresores · corticoides · control del foco · manejo anestésico
        </p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.85rem" }}>
          <span className="tag tag-accent">Referencia</span>
          <span className="tag tag-muted">SSC 2026</span>
          <span className="tag tag-muted">Sepsis-3</span>
          <span className="tag tag-muted">Miller</span>
        </div>
      </header>

      <Callout variant="info">
        <b>Definiciones (Sepsis-3).</b> <b>Sepsis</b> = disfunción orgánica potencialmente mortal por
        respuesta desregulada a la infección (↑ SOFA ≥ 2 puntos). <b>Shock séptico</b> = subgrupo con
        anomalías circulatorias y celulares/metabólicas profundas: necesidad de vasopresor para
        mantener PAM ≥ 65 mmHg <b>y</b> lactato &gt; 2 mmol/L pese a reanimación con volumen adecuada.
        La mortalidad hospitalaria del shock séptico supera el 40%.
      </Callout>
      <Src>Singer M, et al. Sepsis-3. JAMA 2016;315(8):801-810.</Src>

      {/* ========================================================= */}
      <Section n="01" title="Paquete de la 1.ª hora (Hour-1 Bundle)">
        <P>
          La Surviving Sepsis Campaign agrupa las intervenciones de reanimación inicial en un paquete
          que debe <b>iniciarse en la primera hora</b> desde el reconocimiento de la sepsis o shock
          séptico (tiempo cero = triaje en urgencias o, en el intraoperatorio, el momento de la
          sospecha clínica). La SSC 2026 da una recomendación por intervención en lugar de un paquete
          nuevo; aquí se conserva como guion práctico. No es un checklist secuencial: las medidas se ejecutan en paralelo.
        </P>
        <Table
          headers={["#", "Intervención", "Detalle"]}
          rows={[
            ["1", "Medir lactato", "Basal; repetir en 2–4 h si estaba elevado (> 2 mmol/L) para guiar la reanimación."],
            ["2", "Hemocultivos, idealmente antes del antibiótico", "Al menos 2 sets, lo antes posible y sin retrasar el antibiótico (la SSC 2021 fijaba un máximo de 45 min)."],
            ["3", "Antibiótico de amplio espectro", "IV inmediato, idealmente en < 1 h, en shock séptico posible, probable o definido y en sepsis probable o definida sin shock."],
            ["4", "Cristaloides 30 mL/kg", "Si hipotensión o lactato ≥ 4 mmol/L. Iniciar en < 3 h; empezar de inmediato."],
            ["5", "Vasopresores", "Si la hipotensión persiste tras el bolo (a la vez que el volumen si el shock es inestable), para PAM ≥ 65 mmHg; 60–65 en ≥ 65 años."],
          ]}
        />
        <Src>Prescott HC, et al. SSC 2026. Crit Care Med 2026;54(4):725-812. PMID 41869847 · doi:10.1097/ccm.0000000000007075 · Evans L, et al. SSC 2021. Crit Care Med 2021;49(11):e1063-e1143. PMID 34605781 · doi:10.1097/ccm.0000000000005337</Src>
        <Callout variant="danger">
          <b>Antibiótico precoz.</b> En <b>shock séptico</b> posible, probable o definido, y en{" "}
          <b>sepsis probable o definida</b> sin shock, administrar antimicrobiano de amplio espectro{" "}
          <b>en la primera hora</b> (SSC 2026, recomendación fuerte). Cubrir multirresistentes o
          anaerobios solo si hay factores de riesgo; sin antifúngico empírico de rutina. Cada hora de retraso
          se asocia a mayor mortalidad. No demorar por conseguir todos los cultivos: extraer
          hemocultivos primero <b>solo si no retrasa</b> el antibiótico &gt; 45 min.
        </Callout>
        <Callout variant="warn">
          En sepsis <b>posible sin</b> shock, la SSC 2026 sugiere una evaluación rápida y, si persiste la
          sospecha de infección, antibiótico en las <b>3 h</b> siguientes a la primera sospecha,
          buscando estrechar el uso empírico. La duda razonable no aplica al shock: ahí se trata ya.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="02" title="Reanimación con fluidos">
        <P>
          Ante hipoperfusión inducida por sepsis, la SSC 2026 sugiere administrar al menos{" "}
          <b>30 mL/kg de cristaloide IV</b> en las primeras 3 horas (recomendación condicional,
          certeza baja), reevaluando a menudo para no quedarse corto ni pasarse. Se usa el peso real;
          con <b>IMC &gt; 30</b>, el peso ajustado o ideal. El
          cristaloide es el fluido de <b>primera línea</b>; se sugieren{" "}
          <b>cristaloides balanceados</b> (Ringer lactato, Plasma-Lyte) sobre suero salino 0.9% para
          reducir la carga de cloro.
        </P>
        <Table
          headers={["Parámetro", "Recomendación", "Nota"]}
          accentCol={1}
          rows={[
            ["Fluido de 1.ª línea", "Cristaloide", "Coloides sintéticos (almidones) contraindicados."],
            ["Tipo de cristaloide", "Balanceado > salino 0.9%", "Menos acidosis hiperclorémica y lesión renal."],
            ["Bolo inicial", "≥ 30 mL/kg en las 1.as 3 h", "Si hipotensión o lactato ≥ 4 mmol/L. Peso ajustado o ideal si IMC > 30 (SSC 2026)."],
            ["Albúmina", "Considerar si grandes volúmenes de cristaloide", "Sugerida como añadido, no de rutina."],
            ["Almidones (HES)", "NO usar", "Mayor lesión renal y mortalidad."],
          ]}
        />
        <Src>Prescott HC, et al. SSC 2026. Crit Care Med 2026;54(4):725-812. PMID 41869847 · doi:10.1097/ccm.0000000000007075 · Evans L, et al. SSC 2021. Crit Care Med 2021;49(11):e1063-e1143. PMID 34605781 · doi:10.1097/ccm.0000000000005337 (balanceados, albúmina, almidones, PVC, lactato)</Src>
        <Callout variant="warn">
          <b>Reevaluación dinámica, no estática.</b> Tras el bolo inicial, guiar la fluidoterapia con
          medidas <b>dinámicas</b> de respuesta a volumen —elevación pasiva de piernas, variación de
          presión de pulso (VPP) / volumen sistólico (VVS), respuesta del gasto a un bolo— en lugar de
          PVC o PAM aisladas. La SSC 2021 desaconseja usar PVC como objetivo único. Guiar la
          reanimación hacia el <b>aclaramiento / normalización del lactato</b> como criterio dinámico:
          remedir a las <b>2–4 h</b> y perseguir su descenso como meta terapéutica de perfusión. La
          SSC 2026 sugiere añadir el <b>tiempo de relleno capilar</b> como complemento.
        </Callout>
        <Callout variant="danger">
          El 30 mL/kg es un <b>punto de partida</b>, no una meta que perseguir a ciegas. En
          cardiopatía, disfunción de VD o SDRA, sobre-reanimar empeora el desenlace. Tras la fase
          inicial, cada bolo adicional debe justificarse por respuesta demostrada a volumen. Superada la
          fase aguda, la SSC 2026 sugiere la <b>retirada activa de líquido</b> (diuréticos y, si no
          bastan, ultrafiltración).
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="03" title="Vasopresores y objetivo de PAM">
        <P>
          Si la hipotensión persiste tras el bolo inicial, iniciar vasopresor; en el shock inestable puede
          darse a la vez que el volumen, caso a caso. Objetivo: <b>PAM ≥ 65 mmHg</b>; en{" "}
          <b>≥ 65 años</b>, la SSC 2026 sugiere un rango inicial de <b>60–65 mmHg</b>. Se usa <b>noradrenalina como agente de
          primera línea</b>; con disfunción cardíaca, la SSC 2026 acepta noradrenalina o adrenalina
          como primer vasopresor. No sobre-objetivar la PAM: apuntar por encima de 65 mmHg no aporta
          beneficio y aumenta las arritmias.
        </P>
        <Table
          headers={["Línea", "Fármaco", "Dosis / uso"]}
          accentCol={2}
          rows={[
            [
              "1.ª línea",
              "Noradrenalina",
              "Iniciar en infusión (dosis orientativa de práctica ~0.05 µg/kg/min, no cifra de la SSC) y titular a PAM ≥ 65 mmHg. Agente vasopresor de elección.",
            ],
            [
              "Añadir 2.º",
              "Vasopresina",
              "Añadir 0.03 U/min IV (dosis fija, no titular al alza) cuando NA no logra la meta o para ahorrar catecolamina.",
            ],
            [
              "Añadir 3.º",
              "Adrenalina",
              "Añadir si la PAM no se alcanza con NA + vasopresina. Con disfunción cardíaca puede ser el primer vasopresor (SSC 2026).",
            ],
            [
              "Inotrópico",
              "Dobutamina",
              "Añadir (o adrenalina) si hipoperfusión persiste pese a volumen y PAM adecuada (disfunción miocárdica).",
            ],
          ]}
        />
        <Src>Evans L, et al. SSC 2021. Crit Care Med 2021;49(11):e1063-e1143.</Src>
        <Callout variant="info">
          <b>Objetivo de presión.</b> PAM inicial <b>≥ 65 mmHg</b> (60–65 en ≥ 65 años, SSC 2026). Objetivos más altos (p. ej.
          80–85 mmHg) no mejoran la mortalidad global (ensayo SEPSISPAM) y aumentan la fibrilación
          auricular; individualizar solo en HTA crónica no controlada.
          <br />
          <span className="mono" style={{ fontSize: "0.78rem", color: "var(--text-3)" }}>
            Asfar P, et al. SEPSISPAM. N Engl J Med 2014;370:1583-1593.
          </span>
        </Callout>
        <Callout variant="ok">
          <b>Vía y arranque precoz.</b> La noradrenalina puede iniciarse por <b>vía periférica</b>{" "}
          (idealmente vena gruesa proximal, corto plazo) para no retrasar el soporte mientras se
          coloca acceso central. En shock inestable (hipotensión grave, mala perfusión), iniciarlo{" "}
          <b>a la vez que el volumen</b>, caso a caso, restaura antes la presión de perfusión.
        </Callout>
        <Callout variant="warn">
          <b>Dopamina: no.</b> La SSC 2021 recomienda <b>no usar dopamina</b> como vasopresor de
          primera línea (mayor riesgo de arritmias frente a noradrenalina). Tampoco fenilefrina de
          rutina salvo casos concretos (arritmia por NA, gasto alto con hipotensión). La SSC 2026
          desaconseja los <b>betabloqueantes</b> en el shock séptico y considera insuficiente la
          evidencia sobre azul de metileno y midodrina.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="04" title="Corticoides en shock séptico">
        <P>
          En el <b>shock séptico</b>, la SSC 2026 sugiere <b>corticoides IV</b> (recomendación
          condicional, certeza baja) y su enunciado ya no exige un requerimiento vasopresor
          persistente. El régimen habitual es <b>hidrocortisona 200 mg/día</b>, 50 mg IV cada 6 h o en
          infusión continua. Referencia para iniciarla: noradrenalina o adrenalina ≥ 0.25 µg/kg/min,
          al menos 4 h después de empezar el vasopresor.
        </P>
        <Table
          headers={["Aspecto", "Detalle"]}
          rows={[
            ["Indicación", "Shock séptico (SSC 2026, sugerencia condicional)."],
            ["Fármaco / dosis", "Hidrocortisona 200 mg/día IV — 50 mg c/6 h o infusión continua de 200 mg/24 h."],
            ["Umbral de referencia", "Noradrenalina o adrenalina ≥ 0.25 µg/kg/min, al menos 4 h después de iniciarla (SSC 2021)."],
            ["Retirada", "Suspender cuando ya no se precise vasopresor; no requiere descenso prolongado obligatorio."],
            ["Fludrocortisona", "Opcional (APROCCHSS usó 50 µg VO/día añadida); no imprescindible con hidrocortisona IV."],
          ]}
        />
        <Src>
          Prescott HC, et al. SSC 2026. Crit Care Med 2026;54(4):725-812. PMID 41869847 · doi:10.1097/ccm.0000000000007075 · Evans L, et al. SSC 2021. Crit Care Med 2021;49(11):e1063-e1143. PMID 34605781 · doi:10.1097/ccm.0000000000005337 · Annane D, et al. APROCCHSS.
          N Engl J Med 2018;378:809-818. · Venkatesh B, et al. ADRENAL. N Engl J Med 2018;378:797-808.
        </Src>
        <Callout variant="warn">
          No se recomienda el <b>test de estimulación con ACTH</b> para decidir el uso de corticoides.
          El beneficio principal demostrado es la <b>reversión más rápida del shock</b>; el efecto
          sobre la mortalidad es discutido entre ensayos (APROCCHSS positivo, ADRENAL neutro en el
          primario). Vigilar hiperglucemia.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="05" title="Control del foco infeccioso">
        <P>
          El antibiótico no sustituye al <b>control del foco</b>: drenaje de abscesos, desbridamiento
          de tejido necrótico, retirada de dispositivos/catéteres infectados, descompresión o
          resección del origen. La SSC 2021 recomienda identificar y controlar el foco{" "}
          <b>tan pronto como sea médica y logísticamente factible</b> —idealmente en las primeras 6–12 h—.
          Muchos de estos pacientes llegan al quirófano para el control del foco: es la indicación
          quirúrgica de la sepsis.
        </P>
        <Callout variant="danger">
          En focos quirúrgicos con deterioro rápido (fascitis necrosante, colangitis, isquemia
          mesentérica, peritonitis fecaloidea), el <b>control del foco es la reanimación</b>: retrasar
          la cirugía para «optimizar» al paciente puede ser fatal. Reanimar y operar suelen ir en
          paralelo, no en secuencia.
        </Callout>
        <Src>Evans L, et al. SSC 2021. Crit Care Med 2021;49(11):e1063-e1143.</Src>
      </Section>

      {/* ========================================================= */}
      <Section n="06" title="Manejo anestésico del paciente séptico">
        <P>
          El séptico llega al quirófano vasodilatado, hipovolémico relativo, a menudo ya con
          vasopresor. La inducción es el momento de mayor riesgo: la pérdida del tono simpático y la
          vasodilatación del anestésico sobre un lecho ya depletado provoca <b>colapso hemodinámico</b>.
        </P>
        <Table
          headers={["Dominio", "Recomendación práctica"]}
          rows={[
            [
              "Antes de inducir",
              "Optimizar volemia, tener vasopresor en marcha o preparado (NA en bomba, bolos de fenilefrina/adrenalina listos), acceso adecuado, monitorización arterial invasiva si inestable.",
            ],
            [
              "Inducción",
              "Dosis reducidas y tituladas; el gasto cardíaco lento retrasa el efecto. Etomidato o ketamina preferibles a propofol por estabilidad; propofol con mucha cautela y dosis bajas.",
            ],
            [
              "Etomidato",
              "Dosis única aceptable si estabilidad prioritaria; controversia por supresión suprarrenal transitoria — evitar dosis repetidas/infusión.",
            ],
            [
              "Mantenimiento",
              "Titular halogenado/propofol al mínimo necesario; anticipar hipotensión; reponer pérdidas y vasopresor guiado por metas dinámicas.",
            ],
            [
              "Ventilación",
              "Con SDRA: Vt ≈ 6 mL/kg de peso ideal y presión meseta < 30 cmH₂O. Insuficiencia hipoxémica sin SDRA: Vt 6–8 mL/kg de peso ideal (SSC 2026).",
            ],
            [
              "Objetivos intra-op",
              "Mantener PAM ≥ 65 mmHg (60–65 en ≥ 65 años), perfusión (diuresis, lactato), normotermia, normoglucemia (objetivo glucosa ≤ 180 mg/dL).",
            ],
          ]}
        />
        <Src>
          Gropper MA, et al. Miller&apos;s Anesthesia, 9.ª ed. — Anesthesia for the Septic Patient. ·
          Evans L, et al. SSC 2021 (glucemia, ventilación protectora).
        </Src>
        <Callout variant="danger">
          <b>Inducción del séptico.</b> Reducir la dosis del hipnótico, administrarla lenta y tener el
          vasopresor <b>listo antes</b> de dormir al paciente. La combinación de vasodilatación
          farmacológica + hipovolemia + pérdida de tono simpático sobre un shock distributivo puede
          precipitar paro. Ketamina/etomidato aportan mayor estabilidad que propofol.
        </Callout>
        <Callout variant="info">
          <b>Control glucémico.</b> Iniciar insulina cuando la glucemia sea ≥ 180 mg/dL, con objetivo
          &lt; 180 mg/dL (rango típico 144–180). Evitar el control estricto (80–110) por riesgo de
          hipoglucemia (SSC 2021, tras NICE-SUGAR).
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="07" title="Resumen de dosis y objetivos clave">
        <Table
          headers={["Parámetro", "Valor", "Fuente"]}
          accentCol={1}
          rows={[
            ["Cristaloide inicial", "≥ 30 mL/kg en las 1.as 3 h", "SSC 2026"],
            ["Objetivo de PAM", "≥ 65 mmHg · 60–65 en ≥ 65 años", "SSC 2026 / SEPSISPAM"],
            ["Vasopresor 1.ª línea", "Noradrenalina", "SSC 2021"],
            ["Vasopresina (añadir)", "0.03 U/min IV (dosis fija)", "SSC 2021"],
            ["Adrenalina", "3.er agente (añadir a NA + vasopresina)", "SSC 2021"],
            ["Corticoide en shock séptico", "Hidrocortisona 200 mg/día IV", "SSC 2026 / APROCCHSS"],
            ["Umbral de corticoide", "NA o adrenalina ≥ 0.25 µg/kg/min, ≥ 4 h tras iniciarla", "SSC 2021"],
            ["Lactato para bolo de fluidos", "≥ 4 mmol/L (o hipotensión)", "SSC 2021"],
            ["Antibiótico en shock, o en sepsis probable o definida", "< 1 h desde el reconocimiento", "SSC 2026"],
            ["Antibiótico en sepsis posible sin shock", "≤ 3 h desde la sospecha, si persiste", "SSC 2026"],
            ["Objetivo de glucemia", "< 180 mg/dL", "SSC 2021"],
            ["Ventilación (SDRA)", "Vt ≈ 6 mL/kg PI · meseta < 30 cmH₂O", "SSC 2021 / ARDSNet"],
          ]}
        />
      </Section>

      {/* ========================================================= */}
      <Section n="08" title="Referencias">
        <ol
          className="mono"
          style={{ color: "var(--text-2)", fontSize: "0.82rem", lineHeight: 1.85, paddingLeft: "1.4rem", margin: 0 }}
        >
          <li>Prescott HC, Antonelli M, Alhazzani W, et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2026. Crit Care Med 2026;54(4):725-812. PMID 41869847 · doi:10.1097/ccm.0000000000007075</li>
          <li>Evans L, Rhodes A, Alhazzani W, et al. Surviving Sepsis Campaign: International Guidelines for Management of Sepsis and Septic Shock 2021. Crit Care Med 2021;49(11):e1063-e1143.</li>
          <li>Singer M, Deutschman CS, Seymour CW, et al. The Third International Consensus Definitions for Sepsis and Septic Shock (Sepsis-3). JAMA 2016;315(8):801-810.</li>
          <li>Asfar P, Meziani F, Hamel JF, et al. High versus low blood-pressure target in patients with septic shock (SEPSISPAM). N Engl J Med 2014;370(17):1583-1593.</li>
          <li>Annane D, Renault A, Brun-Buisson C, et al. Hydrocortisone plus Fludrocortisone for Adults with Septic Shock (APROCCHSS). N Engl J Med 2018;378(9):809-818.</li>
          <li>Venkatesh B, Finfer S, Cohen J, et al. Adjunctive Glucocorticoid Therapy in Patients with Septic Shock (ADRENAL). N Engl J Med 2018;378(9):797-808.</li>
          <li>NICE-SUGAR Study Investigators. Intensive versus Conventional Glucose Control in Critically Ill Patients. N Engl J Med 2009;360(13):1283-1297.</li>
          <li>Gropper MA, et al. Miller&apos;s Anesthesia, 9.ª ed. — Anesthesia for the Septic Patient.</li>
        </ol>
      </Section>

      {/* Disclaimer con humor negro seco */}
      <footer style={{ marginTop: "2.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--border)" }}>
        
        <Link href="/guias" className="miga">
        ‹ Guías
      </Link>
      </footer>
    </div>
  );
}
