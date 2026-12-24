// src/app/perfil/page.tsx
//
// Perfil / ajustes de cuenta. Server component: gatea la sesión, carga el
// profile del usuario (RLS: solo su fila) y su estado de cuenta (tier Pro +
// can_publish), y delega el form editable a <ProfileForm> (client).
//
// Gate: sin sesión → redirect a /auth/login?next=/perfil.

import { redirect } from "next/navigation";
import {
  getUser,
  getProfile,
  type SubscriptionTier,
} from "@/lib/auth";
import { ProfileForm } from "./ProfileForm";
import { SignOutButton } from "./SignOutButton";
import { DeleteAccountButton } from "./DeleteAccountButton";

export const metadata = {
  title: "Mi perfil",
  description: "Ajusta tu perfil profesional y las preferencias de tu cuenta DEC.",
};

// Datos frescos siempre (refleja cambios recién guardados).
export const dynamic = "force-dynamic";

export default async function PerfilPage() {
  // Gate — sin sesión, a login conservando el destino.
  const user = await getUser();
  if (!user) redirect("/auth/login?next=/perfil");

  const profile = await getProfile();

  // Sesión válida pero sin fila en profiles (trigger no corrió / borrada).
  if (!profile) {
    return (
      <div className="wrap" style={{ padding: "3rem 0 4rem", maxWidth: 620 }}>
        <p style={{ color: "var(--text-1)", fontSize: "0.95rem", lineHeight: 1.6 }}>
          Tu sesión está activa pero no encontramos tu perfil. Escribe a{" "}
          <a href="mailto:soporte@decanestesia.com" style={{ color: "var(--accent)" }}>
            soporte@decanestesia.com
          </a>{" "}
          y lo arreglamos.
        </p>
        <div style={{ marginTop: "1.5rem" }}>
          <SignOutButton />
        </div>
      </div>
    );
  }

  const canPublish = profile.can_publish === true;

  return (
    <div className="wrap" style={{ padding: "3rem 0 4rem", maxWidth: 620 }}>
      {/* Encabezado */}
      <header style={{ marginBottom: "2rem" }}>
        <h1
          style={{
            fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
            fontWeight: 800,
            letterSpacing: "-0.02em",
            margin: 0,
          }}
        >
          Mi perfil
        </h1>
        <p
          className="mono"
          style={{
            color: "var(--text-3)",
            fontSize: "0.82rem",
            marginTop: "0.5rem",
          }}
        >
          Solo el nombre es obligatorio.
        </p>
      </header>

      {/* Estado de cuenta — solo lectura */}
      <section
        style={{
          display: "flex",
          flexWrap: "wrap",
          gap: "0.6rem",
          marginBottom: "2rem",
        }}
      >
        <StatusChip label="Acceso" value="Completo, gratis por ahora" accent />
        <StatusChip
          label="Blog"
          value={canPublish ? "Puede publicar" : "Solo lectura"}
          accent={canPublish}
        />
      </section>

      {/* Formulario editable */}
      <ProfileForm profile={profile} />

      {/* Cerrar sesión */}
      <div
        style={{
          marginTop: "2.5rem",
          paddingTop: "1.5rem",
          borderTop: "1px solid var(--border)",
        }}
      >
        <SignOutButton />
      </div>

      {/* Zona de peligro — eliminar cuenta (App Review 5.1.1(v)) */}
      <div
        style={{
          marginTop: "1.5rem",
          paddingTop: "1.5rem",
          borderTop: "1px solid var(--border)",
        }}
      >
        <h2
          style={{
            fontSize: "1.05rem",
                        color: "var(--red)",
            marginBottom: "0.4rem",
          }}
        >
          Eliminar cuenta
        </h2>
        <p
          style={{
            fontSize: "0.9rem",
            color: "var(--text-2, var(--muted))",
            marginBottom: "0.75rem",
            maxWidth: "42ch",
          }}
        >
          Elimina permanentemente tu cuenta y tus datos (perfil y códigos). Esta acción no se puede deshacer.
        </p>
        <DeleteAccountButton />
      </div>
    </div>
  );
}

function StatusChip({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "0.15rem",
        padding: "0.5rem 0.75rem",
        border: `1px solid ${accent ? "var(--accent-border)" : "var(--border)"}`,
        background: accent ? "var(--accent-glow)" : "var(--bg-1)",
        minWidth: 120,
      }}
    >
      <span
        className="mono"
        style={{
          fontSize: "0.78rem",
          color: "var(--text-3)",
          fontWeight: 600,
        }}
      >
        {label.toUpperCase()}
      </span>
      <span
        style={{
          fontSize: "0.9rem",
          fontWeight: 600,
          color: accent ? "var(--accent)" : "var(--text-1)",
        }}
      >
        {value}
      </span>
    </div>
  );
}
