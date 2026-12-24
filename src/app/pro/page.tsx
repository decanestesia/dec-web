import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "¿Es gratis?",
  description: "DEC es gratis hoy. En el futuro podría ser de pago; así te avisaríamos.",
};

const ACENTO = { color: "var(--accent)" };

export default function Page() {
  return (
    <div className="wrap pagina">
      <header className="cabecera">
        <h1>DEC es gratis hoy</h1>
        <p>Todas las herramientas están abiertas para cualquier profesional con cuenta. No hay plan de pago, anuncios ni tarjeta que registrar.</p>
      </header>
      <div className="prose" style={{ maxWidth: "65ch" }}>
        <h2>¿Podría cobrarse más adelante?</h2>
        <p>Sí. Mantener y actualizar DEC cuesta dinero, y en el futuro el uso de todo o de una parte podría requerir un pago. Todavía no hay fecha ni precio.</p>
        <p>Si eso ocurre:</p>
        <ul>
          <li>Lo anunciaremos en la página y en tu correo antes de que empiece.</li>
          <li>Nunca se te cobrará sin que lo aceptes expresamente.</li>
          <li>Podrás borrar tu cuenta y tus datos cuando quieras, desde tu perfil.</li>
        </ul>
        <h2>¿Por qué hace falta una cuenta?</h2>
        <p>DEC es para profesionales de la salud. La cuenta nos permite avisarte de correcciones y cambios importantes. Los pacientes que guardas se quedan en tu dispositivo; no se envían a nuestros servidores.</p>
        <p>El <Link href="/codigo" style={ACENTO}>código azul</Link> no la necesita: en una emergencia nadie debe detenerse a iniciar sesión.</p>
        <h2>¿Algo no está claro?</h2>
        <p>Escríbenos a <a href="mailto:soporte@decanestesia.com" style={ACENTO}>soporte@decanestesia.com</a>.</p>
      </div>
    </div>
  );
}
