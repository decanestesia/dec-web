import type { Metadata } from "next";
import Link from "next/link";

// ============================================================
// Guía de referencia — INSUFICIENCIA SUPRARRENAL Y ESTEROIDES DE ESTRÉS
// Server Component (referencia estática, sin estado).
// EXACTITUD CLÍNICA: dosis, umbrales y esquemas tomados de literatura
// aceptada. Cada tabla/callout cita su fuente (Vancouver breve).
// NO inventar dosis ni cifras.
// Fuentes primarias:
//  - Woodcock T, Barker P, Daniel S, et al. Guidelines for the management
//    of glucocorticoids during the peri-operative period for patients with
//    adrenal insufficiency. AAGBI/Assoc of Anaesthetists. Anaesthesia
//    2020;75(5):654-663.
//  - Bornstein SR, et al. Diagnosis and Treatment of Primary Adrenal
//    Insufficiency: An Endocrine Society Clinical Practice Guideline.
//    J Clin Endocrinol Metab 2016;101(2):364-389.
//  - Beuschlein F, et al. ESE/Endocrine Society Joint Guideline: Glucocorticoid-induced
//    Adrenal Insufficiency. J Clin Endocrinol Metab 2024;109(7):1657-1683. PMID 38724043 · doi:10.1210/clinem/dgae250
//  - Rushworth RL, Torpy DJ, Falhammar H. Adrenal Crisis. N Engl J Med
//    2019;381(9):852-861.
//  - Liu MM, Reidy AB, Saatee S, Collard CD. Perioperative Steroid
//    Management. Anesthesiology 2017;127(1):166-172.
//  - Stoelting's Pharmacology & Physiology in Anesthetic Practice.
// ============================================================

export const metadata: Metadata = {
  title:
    "Insuficiencia suprarrenal y esteroides de estrés — Guía clínica · DEC",
  description:
    "Referencia perioperatoria de insuficiencia suprarrenal: manejo de la crisis addisoniana (hidrocortisona 100 mg IV bolo + 200 mg/24h), dosis de esteroides de estrés por magnitud quirúrgica, identificación de pacientes en riesgo por corticoides crónicos y equivalencias de glucocorticoides. Guías AAGBI 2020, Endocrine Society.",
  openGraph: {
    title:
      "Insuficiencia suprarrenal y esteroides de estrés — Guía clínica · DEC",
    description:
      "Crisis addisoniana, dosis de estrés perioperatorias por magnitud quirúrgica y pacientes en riesgo por corticoides crónicos. AAGBI 2020.",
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
    <div
      className="panel"
      style={{ borderLeft: `3px solid ${c.border}`, margin: "1.25rem 0" }}
    >
      <div
        className="panel-body"
        style={{ display: "flex", gap: "0.6rem", alignItems: "flex-start" }}
      >
        <span style={{ color: c.border, fontSize: "0.9rem", lineHeight: 1.6 }}>
          {c.icon}
        </span>
        <div
          style={{ color: "var(--text-1)", fontSize: "0.82rem", lineHeight: 1.65 }}
        >
          {children}
        </div>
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
    <div
      style={{
        overflowX: "auto",
        margin: "0 0 1.25rem",
        border: "1px solid var(--border)",
      }}
    >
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
                  fontSize: "0.6rem",
                  textTransform: "uppercase",
                  letterSpacing: "0.06em",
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
                    fontSize: "0.76rem",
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
      <div
        style={{
          display: "flex",
          alignItems: "baseline",
          gap: "0.6rem",
          marginBottom: "0.5rem",
        }}
      >
        <span className="mono" style={{ color: "var(--accent)", fontSize: "0.7rem" }}>
          {n}
        </span>
        <h2 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--text-0)" }}>
          {title}
        </h2>
      </div>
      {children}
    </section>
  );
}

function P({ children }: { children: React.ReactNode }) {
  return (
    <p
      style={{
        color: "var(--text-1)",
        fontSize: "0.9rem",
        lineHeight: 1.75,
        margin: "0 0 1rem",
      }}
    >
      {children}
    </p>
  );
}

function Src({ children }: { children: React.ReactNode }) {
  return (
    <p
      className="mono"
      style={{
        color: "var(--text-3)",
        fontSize: "0.6rem",
        lineHeight: 1.65,
        margin: "-0.6rem 0 1.25rem",
        opacity: 0.85,
      }}
    >
      {children}
    </p>
  );
}

// ------------------------------------------------------------
// Página (Server Component — referencia estática)
// ------------------------------------------------------------
export default function InsuficienciaSuprarrenalPage() {
  return (
    <div
      className="wrap"
      style={{
        paddingTop: "1.5rem",
        paddingBottom: "3rem",
        maxWidth: 820,
        margin: "0 auto",
      }}
    >
      <Link
        href="/guias"
        className="mono"
        style={{ color: "var(--text-3)", fontSize: "0.7rem", textDecoration: "none" }}
      >
        ← /guias
      </Link>

      {/* Header estándar */}
      <header style={{ margin: "1rem 0 1.75rem" }}>
        <div className="prompt mono blink" style={{ marginBottom: "0.5rem" }}>
          <b>$</b> cat insuficiencia-suprarrenal.md
        </div>
        <h1
          style={{ fontSize: "1.7rem", fontWeight: 800, lineHeight: 1.2, color: "var(--text-0)" }}
        >
          Insuficiencia suprarrenal y esteroides de estrés
        </h1>
        <p
          className="mono"
          style={{ color: "var(--text-3)", fontSize: "0.66rem", marginTop: "0.4rem", lineHeight: 1.7 }}
        >
          crisis addisoniana · dosis de estrés perioperatorias · pacientes en riesgo · equivalencias
          <br />
          <span style={{ opacity: 0.6 }}>
            {"// la suprarrenal exhausta no avisa: colapsa a mitad del caso y sin diagnóstico"}
          </span>
        </p>
        <div style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginTop: "0.85rem" }}>
          <span className="tag tag-accent">REFERENCIA</span>
          <span className="tag tag-muted">AAGBI 2020</span>
          <span className="tag tag-muted">Endocrine Society 2016</span>
        </div>
      </header>

      <Callout variant="info">
        Dos escenarios distintos con manejo distinto:{" "}
        <b>(1) crisis addisoniana</b> — emergencia con hidrocortisona a dosis plena y reanimación
        con fluidos; y <b>(2) profilaxis perioperatoria de esteroides de estrés</b> — suplemento
        dosificado por la magnitud quirúrgica en el paciente en riesgo. Ante la duda en un paciente
        inestable con posible supresión del eje, se trata la crisis: el esteroide no daña y su
        omisión puede ser fatal.
      </Callout>

      {/* ========================================================= */}
      <Section n="01" title="Crisis addisoniana (crisis suprarrenal aguda)">
        <P>
          Emergencia que amenaza la vida por déficit agudo de cortisol. Sospéchala ante{" "}
          <b>hipotensión / shock que no responde a fluidos ni vasopresores</b> en un paciente en
          riesgo (corticoides crónicos, Addison, hipofisario), a menudo con hiponatremia,
          hiperpotasemia, hipoglucemia, náusea/vómito, dolor abdominal y fiebre. El tratamiento{" "}
          <b>no debe esperar</b> a la confirmación de laboratorio.
        </P>
        <Table
          headers={["Paso", "Intervención", "Dosis / detalle"]}
          accentCol={2}
          rows={[
            [
              "1 · Hidrocortisona",
              "Bolo IV inmediato, luego mantenimiento",
              "100 mg IV en bolo → después 200 mg/24 h (infusión continua o 50 mg IV c/6 h)",
            ],
            [
              "2 · Fluidos",
              "Reanimación con cristaloide + dextrosa",
              "Salino 0.9% 1 L rápido; añadir dextrosa (p. ej. glucosado) para corregir hipoglucemia",
            ],
            [
              "3 · Hipoglucemia",
              "Corregir con glucosa IV",
              "Dextrosa IV según glucemia (p. ej. 25 g); vigilar glucemia seriada",
            ],
            [
              "4 · Hiperpotasemia",
              "Tratar según severidad / ECG",
              "Protección miocárdica y desplazamiento de K⁺; la hidrocortisona y el volumen ayudan",
            ],
            [
              "5 · Causa desencadenante",
              "Buscar y tratar el gatillo",
              "Infección/sepsis, cirugía, IAM, omisión del esteroide, deshidratación",
            ],
          ]}
        />
        <Src>
          Rushworth RL, Torpy DJ, Falhammar H. Adrenal Crisis. N Engl J Med 2019;381(9):852-861. ·
          Bornstein SR, et al. Endocrine Society. J Clin Endocrinol Metab 2016;101(2):364-389.
        </Src>
        <Callout variant="danger">
          <b>Hidrocortisona 100 mg IV en bolo</b> es la primera medida. Mantenimiento{" "}
          <b>200 mg/24 h</b> por infusión continua (preferida) o <b>50 mg IV cada 6 h</b>. A dosis
          de estrés (≥ 200 mg/día de hidrocortisona) el efecto mineralocorticoide es suficiente: no
          se necesita fludrocortisona añadida en la fase aguda.
        </Callout>
        <Callout variant="warn">
          En la crisis, la hidrocortisona parenteral es de elección por su acción gluco- y
          mineralocorticoide. Si solo dispones de dexametasona, sirve como puente (no interfiere con
          el test de cortisol posterior) pero <b>carece de efecto mineralocorticoide</b>: prioriza
          hidrocortisona en cuanto esté disponible.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="02" title="Esteroides de estrés perioperatorios por magnitud quirúrgica">
        <P>
          En el paciente con supresión del eje hipotálamo-hipófiso-suprarrenal, la respuesta de
          cortisol a la cirugía puede ser insuficiente. La cobertura depende del{" "}
          <b>tipo de anestesia</b> y de la <b>magnitud del procedimiento</b>. El corticoide habitual
          del paciente <b>no debe suspenderse</b>: con anestesia local sola se mantiene por vía oral
          (llevado a hidrocortisona 40 mg/día o prednisona 10 mg/día si toma menos); con anestesia
          general o regional, la hidrocortisona IV lo sustituye mientras no tolere vía oral.
        </P>
        <Table
          headers={["Magnitud quirúrgica", "Ejemplos", "Suplemento de hidrocortisona"]}
          accentCol={2}
          rows={[
            [
              "Menor · solo anestesia local",
              "Procedimiento con anestesia local sola, sin sedación ni anestesia general o regional",
              "Vía oral. Si la dosis diaria es menor que hidrocortisona 40 mg (o prednisona 10 mg), o no toma corticoide a diario, llevarla a ese nivel el día del procedimiento (p. ej. hidrocortisona 20 mg 1 h antes, 10 mg 6 h después y 10 mg 6 h más tarde; o prednisona 10 mg 1 h antes). Si ya es igual o mayor, mantener la dosis habitual, salvo signos de inestabilidad hemodinámica (entonces, vía parenteral). Si queda mal tras el procedimiento, mantener la dosis aumentada hasta que esté estable",
            ],
            [
              "Superficial o intermedia · anestesia general o regional",
              "Cirugía superficial, hernia, endoscopia bajo anestesia, ortopédica, abdominal baja, vascular periférica",
              "Hidrocortisona 100 mg IV en la inducción → 200 mg/24 h en infusión continua (o 50 mg IV c/6 h); al reanudar la vía oral, dosis aumentada 48 h (AAGBI: el doble de la dosis habitual) y luego dosis habitual",
            ],
            [
              "Mayor",
              "Cirugía cardíaca, torácica, esofágica, hepatobiliar mayor, sepsis quirúrgica",
              "Hidrocortisona 100 mg IV en la inducción → 200 mg/24 h en infusión continua (o 50 mg c/6 h IV/IM) mientras no tolere vía oral; luego doble de la dosis oral habitual 48 h (hasta 1 semana si la evolución es complicada) y regreso a la dosis habitual",
            ],
          ]}
        />
        <Src>
          Woodcock T, et al. AAGBI/Assoc of Anaesthetists. Anaesthesia 2020;75(5):654-663. PMID
          32017012 · doi:10.1111/anae.14963 · Beuschlein F, et al. ESE/Endocrine Society. J Clin
          Endocrinol Metab 2024;109(7):1657-1683. PMID 38724043 · doi:10.1210/clinem/dgae250 ·
          Bornstein SR, et al. Endocrine Society. J Clin Endocrinol Metab 2016;101(2):364-389. PMID
          26760044 · doi:10.1210/jc.2015-1710 · Liu MM, et al. Perioperative Steroid Management.
          Anesthesiology 2017;127(1):166-172. PMID 28452806 · doi:10.1097/aln.0000000000001659
        </Src>
        <Callout variant="ok">
          Regla operativa: <b>no suspendas el corticoide</b> del paciente el día de la cirugía. Con
          anestesia local sola se mantiene por vía oral, llevado a hidrocortisona 40 mg/día (o
          prednisona 10 mg/día) si toma menos; con anestesia general o regional, la hidrocortisona
          IV lo sustituye mientras no tolere vía oral. Tras cirugía mayor: hidrocortisona 200 mg/24 h
          IV mientras no tolere vía oral; después, el doble de la dosis oral habitual durante 48 h
          (hasta una semana si la cirugía es más compleja o complicada) y luego volver a la dosis de
          base. No hace falta un descenso escalonado prolongado si la dosis de base se reanuda.
        </Callout>
        <Callout variant="warn">
          Con anestesia local sola, el paciente que ya toma hidrocortisona ≥ 40 mg/día (o prednisona
          ≥ 10 mg/día) no necesita aumento, salvo signos de inestabilidad hemodinámica. La sedación
          sin anestesia general ni regional no es «solo anestesia local» y ninguna de las dos guías
          la clasifica de forma explícita en adultos. Cualquier procedimiento con anestesia general o
          regional lleva cobertura parenteral, sea cual sea su magnitud. Ante la duda, cubrir: un
          curso corto de glucocorticoide no deja consecuencias adversas a largo plazo.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="03" title="Identificar al paciente en riesgo de supresión del eje">
        <P>
          El riesgo de insuficiencia suprarrenal perioperatoria depende de la dosis, la duración y
          la vía del corticoide. El punto clave para el anestesiólogo:{" "}
          <b>
            corticoides crónicos equivalentes a ≥ 5 mg/día de prednisolona durante ≥ 4 semanas (1
            mes)
          </b>
          , por cualquier vía (oral, inhalada, intranasal, intraarticular o tópica), deben
          considerarse con eje potencialmente suprimido y requieren cobertura perioperatoria.
        </P>
        <Table
          headers={["Categoría", "Exposición a corticoide", "Conducta"]}
          accentCol={0}
          rows={[
            [
              "Alto riesgo",
              "≥ 5 mg/día de prednisolona (o equivalente) durante ≥ 4 semanas, por cualquier vía; Addison / panhipopituitarismo; dosis altas recientes",
              "Asumir eje suprimido → dar esteroides de estrés según magnitud (§02)",
            ],
            [
              "Riesgo intermedio",
              "Dosis intermedias o cursos repetidos; corticoide inhalado/tópico de alta potencia y dosis altas",
              "Individualizar; ante duda, cubrir. Considerar test si hay tiempo electivo",
            ],
            [
              "Bajo riesgo",
              "< 5 mg/día de prednisona, cualquier duración; corticoide puntual",
              "Eje típicamente intacto → dosis habitual, sin suplemento de estrés",
            ],
          ]}
        />
        <Src>
          Woodcock T, et al. Anaesthesia 2020;75(5):654-663. · Liu MM, et al. Anesthesiology
          2017;127(1):166-172.
        </Src>
        <Callout variant="info">
          Señales de alarma en la valoración preanestésica: facies cushingoide, corticoide crónico
          por asma/EPOC/reumatológico/trasplante, hipotensión ortostática inexplicada,
          hiperpigmentación (Addison) e hiponatremia. Documenta la dosis, la duración y la última
          toma.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="04" title="Equivalencias de glucocorticoides">
        <P>
          Convertir a un patrón común facilita evaluar la exposición acumulada y elegir el
          suplemento. Las equivalencias son aproximadas y la potencia mineralocorticoide es un dato
          aparte (relevante en la crisis).
        </P>
        <Table
          headers={["Glucocorticoide", "Dosis equipotente (glucocorticoide)", "Potencia mineralocorticoide"]}
          accentCol={1}
          rows={[
            ["Hidrocortisona (cortisol)", "20 mg", "Sí (referencia = 1)"],
            ["Prednisona / prednisolona", "5 mg", "Baja"],
            ["Metilprednisolona", "4 mg", "Mínima"],
            ["Dexametasona", "0.75 mg", "Nula"],
            ["Cortisona", "25 mg", "Sí"],
          ]}
        />
        <Src>
          Stoelting&apos;s Pharmacology &amp; Physiology in Anesthetic Practice — Corticosteroids. ·
          Liu MM, et al. Anesthesiology 2017;127(1):166-172.
        </Src>
        <Callout variant="warn">
          La <b>dexametasona no tiene efecto mineralocorticoide</b>: útil como antiemético o cuando
          se quiere preservar el eje diagnóstico, pero no reemplaza a la hidrocortisona en la crisis
          suprarrenal, donde se necesita también el componente mineralocorticoide.
        </Callout>
      </Section>

      {/* ========================================================= */}
      <Section n="05" title="Resumen de dosis clave">
        <Table
          headers={["Escenario", "Dosis", "Fuente"]}
          accentCol={1}
          rows={[
            ["Crisis · bolo inicial", "Hidrocortisona 100 mg IV", "N Engl J Med 2019"],
            ["Crisis · mantenimiento", "200 mg/24 h (infusión) o 50 mg IV c/6 h", "Endocrine Society 2016"],
            [
              "Solo anestesia local",
              "VO: subir a hidrocortisona 40 mg/día (prednisona 10 mg) si toma menos; si no, dosis habitual",
              "ESE/Endocrine Society 2024",
            ],
            [
              "Cirugía superficial/intermedia",
              "100 mg IV inducción → 200 mg/24 h; luego oral aumentada 48 h (AAGBI: doble)",
              "AAGBI 2020 · ESE/Endocrine Society 2024",
            ],
            [
              "Cirugía mayor",
              "100 mg IV inducción → 200 mg/24 h; luego oral doble 48 h",
              "AAGBI 2020 · Endocrine Society 2016",
            ],
            ["Umbral de riesgo", "≥ 5 mg/día prednisolona ≥ 4 semanas (cualquier vía)", "AAGBI 2020"],
            ["Equivalencia hidrocortisona", "20 mg = 5 mg prednisona = 0.75 mg dexametasona", "Stoelting"],
          ]}
        />
      </Section>

      {/* ========================================================= */}
      <Section n="06" title="Referencias">
        <ol
          className="mono"
          style={{
            color: "var(--text-2)",
            fontSize: "0.66rem",
            lineHeight: 1.85,
            paddingLeft: "1.4rem",
            margin: 0,
          }}
        >
          <li>
            Woodcock T, Barker P, Daniel S, et al. Guidelines for the management of glucocorticoids
            during the peri-operative period for patients with adrenal insufficiency. Association of
            Anaesthetists (AAGBI). Anaesthesia 2020;75(5):654-663.
          </li>
          <li>
            Bornstein SR, Allolio B, Arlt W, et al. Diagnosis and Treatment of Primary Adrenal
            Insufficiency: An Endocrine Society Clinical Practice Guideline. J Clin Endocrinol Metab
            2016;101(2):364-389.
          </li>
          <li>
            Beuschlein F, Else T, Bancos I, et al. European Society of Endocrinology and Endocrine
            Society Joint Clinical Guideline: Diagnosis and Therapy of Glucocorticoid-induced Adrenal
            Insufficiency. J Clin Endocrinol Metab 2024;109(7):1657-1683. PMID 38724043 ·
            doi:10.1210/clinem/dgae250
          </li>
          <li>
            Rushworth RL, Torpy DJ, Falhammar H. Adrenal Crisis. N Engl J Med 2019;381(9):852-861.
          </li>
          <li>
            Liu MM, Reidy AB, Saatee S, Collard CD. Perioperative Steroid Management: Approaches
            Based on Current Evidence. Anesthesiology 2017;127(1):166-172.
          </li>
          <li>
            Flood P, Rathmell JP, Shafer S. Stoelting&apos;s Pharmacology &amp; Physiology in
            Anesthetic Practice — Corticosteroids (equivalencias y potencias).
          </li>
        </ol>
      </Section>

      {/* Disclaimer con humor negro seco */}
      <footer
        style={{ marginTop: "2.5rem", paddingTop: "1.25rem", borderTop: "1px solid var(--border)" }}
      >
        <p
          className="mono"
          style={{ color: "var(--text-3)", fontSize: "0.6rem", lineHeight: 1.75, opacity: 0.7 }}
        >
          {"// dosis y umbrales de literatura aceptada (AAGBI 2020 · ESE/Endocrine Society 2024 · Endocrine Society 2016 · Stoelting)"}
          <br />
          {"// referencia educativa — no sustituye juicio clínico, monitorización ni protocolo institucional"}
          <br />
          {"// ante shock refractario en paciente corticoideo: 100 mg de hidrocortisona antes que otro litro de fluido"}
          <br />
          {"// si dudas entre cubrir o no cubrir, el esteroide se perdona; la crisis omitida no"}
        </p>
        <Link
          href="/guias"
          className="btn btn-outline btn-sm"
          style={{ marginTop: "1rem", textDecoration: "none" }}
        >
          ← más guías
        </Link>
      </footer>
    </div>
  );
}
