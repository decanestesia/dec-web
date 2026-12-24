// src/app/auth/login/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser, safeNext } from "@/lib/auth";
import { AuthShell } from "../_components/AuthShell";
import { OAuthButtons } from "../_components/OAuthButtons";
import { EmailLoginForm } from "../_components/EmailLoginForm";

export const metadata = {
  title: "Iniciar sesión",
  description: "Accede a tu cuenta de DEC",
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; registered?: string }>;
}) {
  const params = await searchParams;

  // Si ya hay sesión, redirigir (next saneado: solo rutas internas).
  const user = await getUser();
  if (user) redirect(safeNext(params.next));

  return (
    <AuthShell
      title="Iniciar sesión"
      subtitle="DEC es gratis; solo necesitas una cuenta para usar las herramientas."
      footer={
        <>
          ¿Problemas? Escribe a <a href="mailto:soporte@decanestesia.com" style={{ color: "var(--text-2)" }}>soporte@decanestesia.com</a>
          <br />
          {"Se nos olvidan las contraseñas a todos"}
        </>
      }
    >
      {params.registered && (
        <div
          style={{
            padding: "0.6rem 0.7rem",
            background: "var(--bg-0)",
            borderLeft: "2px solid var(--accent)",
            marginBottom: "0.25rem",
          }}
        >
          <p
            className="mono"
            style={{
              fontSize: "0.82rem",
              color: "var(--text-1)",
              lineHeight: 1.5,
              margin: 0,
            }}
          >
            Te enviamos un correo de confirmación. Abre el enlace que contiene y luego inicia sesión. Si no llega, revisa el correo no deseado.
          </p>
        </div>
      )}

      <OAuthButtons next={params.next} />

      <Divider />

      <EmailLoginForm next={params.next} />

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          fontSize: "0.82rem",
          marginTop: "0.5rem",
          flexWrap: "wrap",
          gap: "0.5rem",
        }}
      >
        <Link
          href="/auth/reset"
          style={{ color: "var(--text-2)", textDecoration: "underline" }}
        >
          Olvidé mi contraseña
        </Link>
        <Link
          href={`/auth/signup${params.next ? `?next=${encodeURIComponent(params.next)}` : ""}`}
          style={{ color: "var(--text-2)", textDecoration: "underline" }}
        >
          Crear cuenta nueva
        </Link>
      </div>
    </AuthShell>
  );
}

function Divider() {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: "0.6rem",
        margin: "0.25rem 0",
      }}
    >
      <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
      <span
        className="mono"
        style={{
          fontSize: "0.78rem",
          color: "var(--text-3)",
        }}
      >
        o con tu correo
      </span>
      <div style={{ flex: 1, height: "1px", background: "var(--border)" }} />
    </div>
  );
}
