// src/components/UserMenu.tsx
//
// Header dropdown — muestra avatar/inicial, link a cuenta, signout.
// Server component que decide qué renderizar según haya sesión o no.

import Link from "next/link";
import { getProfile, isAdmin } from "@/lib/auth";
import { UserMenuClient } from "./UserMenuClient";

export async function UserMenu() {
  const profile = await getProfile();

  // No hay sesión → CTA login
  if (!profile) {
    return (
      <Link href="/auth/login" className="btn btn-fill btn-sm" style={{ whiteSpace: "nowrap" }}>
        Entrar
      </Link>
    );
  }

  // Hay sesión → dropdown. isAdmin gatea el link a /admin (el panel y sus
  // RPC se re-verifican server-side; esto solo decide si se muestra la puerta).
  return <UserMenuClient profile={profile} isAdmin={await isAdmin()} />;
}
