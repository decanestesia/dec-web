import Link from "next/link";
import { getProfile, getUser } from "@/lib/auth";
import { CIFRAS, miles } from "@/lib/cifras";
import { SIN_MURO } from "@/lib/acceso";
import { MAS, type EnlaceNav } from "@/lib/nav";
import { Icono } from "@/components/Icono";
import { BotonBuscar, Recientes } from "@/components/Recientes";

export default async function Home() {
  if (!SIN_MURO && !(await getUser())) return <Portada />;
  return <Panel nombre={(await getProfile())?.display_name ?? null} />;
}

// ── Sin sesión: qué es, qué incluye y cómo entrar ───────────────────────────
function Portada() {
  const incluye = [
    [`${miles(CIFRAS.farmacos)} fármacos`, "Dosis por población, preparación, farmacología, advertencias, embarazo y presentaciones."],
    [`${CIFRAS.calculadoras} calculadoras`, "Infusión, anestésicos locales, sangrado permitido, electrolitos, vía aérea, riesgo y más."],
    [`${CIFRAS.guias} guías y ${CIFRAS.algoritmos} algoritmos`, "Crisis de quirófano y vía aérea difícil, en pasos y con referencias."],
    ["TCI / TIVA", "Simulación de propofol y remifentanilo con modelos farmacocinéticos publicados."],
    ["Preoperatorio", "Escalas de riesgo en una sola hoja, con PDF, y lista de verificación de la OMS."],
    ["Interacciones", "Compara dos o más fármacos con mecanismo y manejo."],
  ];
  return (
    <div className="wrap">
      <section className="portada">
        <h1>Dosis, diluciones y cálculos para anestesia</h1>
        <p>Referencia clínica para anestesiólogos y cuidados críticos, hecha por un anestesiólogo. Consulta la dosis, haz la cuenta y revisa la guía sin salir de la misma pantalla.</p>
        <div className="acciones">
          <Link href="/auth/signup" className="btn btn-fill">Crear cuenta gratis</Link>
          <Link href="/auth/login" className="btn btn-outline">Iniciar sesión</Link>
        </div>
        <Link href="/codigo" className="fila-codigo" style={{ marginTop: "1.5rem" }}>
          <Icono n="alerta" t={26} color="var(--red)" />
          <span><strong>Código azul</strong><small>Dosis de crisis por peso y cronómetro. Abierto siempre, sin cuenta.</small></span>
        </Link>
      </section>

      <section className="seccion">
        <h2 className="titulo-grupo">Qué incluye tu cuenta</h2>
        <div className="rejilla">
          {incluye.map(([t, d]) => (
            <div key={t} className="tarjeta" style={{ pointerEvents: "none" }}>
              <span className="tarjeta-titulo">{t}</span>
              <span className="tarjeta-texto">{d}</span>
            </div>
          ))}
        </div>
      </section>

      <p className="aviso seccion">
        <strong>Hoy es gratis.</strong> En el futuro DEC podría ser de pago, en todo o en parte. Si eso cambia, te
        avisaremos antes y nunca se te cobrará sin tu aceptación. <Link href="/pro" style={{ color: "var(--accent)" }}>Más detalles</Link>
      </p>
      <p className="nota seccion">
        Para profesionales de la salud. DEC es una referencia de apoyo: no diagnostica ni sustituye el juicio clínico, la
        ficha técnica oficial ni los protocolos de tu institución. <Link href="/legal/aviso-medico" style={{ color: "var(--accent)" }}>Aviso médico</Link>
      </p>
    </div>
  );
}

// ── Con sesión: buscar primero, después las herramientas por momento ────────
function Panel({ nombre }: { nombre: string | null }) {
  const momentos: { titulo: string; enlaces: EnlaceNav[] }[] = [
    {
      titulo: "Antes",
      enlaces: [
        ...MAS[0].enlaces,
        { href: "/calculadoras/antropometria", label: "Antropometría", desc: "IMC, peso ideal, magro y volemia", icono: "paciente" },
      ],
    },
    {
      titulo: "Durante",
      enlaces: [
        { href: "/calculadora", label: "Infusión", desc: "De dosis a mL/h y al revés", icono: "gota" },
        { href: "/tci", label: "TCI / TIVA", desc: "Propofol y remifentanilo por objetivo", icono: "onda" },
        { href: "/calculadoras", label: "Calculadoras", desc: `${CIFRAS.calculadoras} cálculos perioperatorios`, icono: "calcular" },
      ],
    },
    {
      titulo: "Si algo va mal",
      enlaces: [
        MAS[1].enlaces[0],
        { href: "/guias", label: "Guías clínicas", desc: `${CIFRAS.guias} crisis y situaciones`, icono: "guia" },
        { href: "/algoritmos", label: "Algoritmos", desc: "Vía aérea y reanimación", icono: "algoritmo" },
      ],
    },
    {
      titulo: "Consultar",
      enlaces: [
        { href: "/farmacos", label: "Fármacos", desc: `${miles(CIFRAS.farmacos)} fichas en ${CIFRAS.categorias} categorías`, icono: "farmaco" },
        ...MAS[1].enlaces.slice(1),
      ],
    },
  ];
  return (
    <div className="wrap pagina">
      <h1 className="titulo-grupo" style={{ fontSize: "1.35rem" }}>
        {nombre ? `Hola, ${nombre.trim().split(/\s+/)[0]}. ` : ""}¿Qué necesitas?
      </h1>
      <section className="seccion">
        <BotonBuscar>Buscar fármaco, cálculo o guía</BotonBuscar>
        <Link href="/codigo" className="fila-codigo">
          <Icono n="alerta" t={26} color="var(--red)" />
          <span><strong>Código azul</strong><small>Dosis de crisis por peso, pasos y cronómetro</small></span>
        </Link>
      </section>
      <Recientes />
      <div className="momentos seccion">
        {momentos.map((m) => (
          <section key={m.titulo}>
            <h2 className="titulo-grupo" style={{ marginBottom: "0.2rem" }}>{m.titulo}</h2>
            {m.enlaces.map((e) => (
              <Link key={e.href} href={e.href} className="mas-item">
                <Icono n={e.icono} color="var(--accent)" />
                <span>{e.label}<small>{e.desc}</small></span>
              </Link>
            ))}
          </section>
        ))}
      </div>
      <p className="nota">
        DEC es gratis hoy; en el futuro podría ser de pago y te avisaríamos antes. <Link href="/pro" style={{ color: "var(--accent)" }}>Detalles</Link>
      </p>
    </div>
  );
}
