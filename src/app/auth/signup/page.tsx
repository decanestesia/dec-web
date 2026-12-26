// src/app/auth/signup/page.tsx

import Link from "next/link";
import { redirect } from "next/navigation";
import { getUser, safeNext } from "@/lib/auth";
import { AuthShell } from "../_components/AuthShell";
import { OAuthButtons } from "../_components/OAuthButtons";
import { EmailSignupForm } from "../_components/EmailSignupForm";

export const metadata = {
  title: "Crear cuenta",
  description: "Regístrate en DEC",
};

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;

  const user = await getUser();
  if (user) redirect(safeNext(params.next));

  return (
    <AuthShell
      title="Crear cuenta"
      subtitle="Hoy DEC es gratis y no pedimos tarjeta. En el futuro podría ser de pago; si cambia, te avisaremos antes y nunca se te cobrará sin tu aceptación."
      footer={
        <>
          Al registrarte aceptas nuestros{" "}
          <Link href="/legal/terminos" style={{ color: "var(--text-2)" }}>
            Términos
          </Link>{" "}
          y la{" "}
          <Link href="/legal/privacidad" style={{ color: "var(--text-2)" }}>
            Política de Privacidad
          </Link>
          .
          <br />
          DEC es un trabajo en progreso y puede contener errores: usa tu juicio
          clínico. La decisión y su responsabilidad son de quien la usa.
        </>
      }
    >
      <OAuthButtons next={params.next} />
      <Divider />
      <EmailSignupForm next={params.next} />

      <div
        style={{
          textAlign: "center",
          fontSize: "0.82rem",
          marginTop: "0.5rem",
        }}
      >
        ¿Ya tienes cuenta?{" "}
        <Link
          href={`/auth/login${params.next ? `?next=${encodeURIComponent(params.next)}` : ""}`}
          style={{ color: "var(--text-2)", textDecoration: "underline" }}
        >
          Inicia sesión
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
