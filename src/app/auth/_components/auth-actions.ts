// src/app/auth/_components/auth-actions.ts
//
// Server Actions invocadas desde formularios client-side.
// "use server" hace que cada función sea un endpoint POST.

"use server";

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { safeNext } from "@/lib/auth";

/** Origen de la web que atiende la petición (sirve igual en vista previa). */
async function origen(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  if (!host) return process.env.NEXT_PUBLIC_SITE_URL ?? "https://decanestesia.com";
  return `${h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https")}://${host}`;
}

export type AuthActionResult =
  | { ok: true; redirect?: string }
  | { ok: false; error: string };

// ─── Sign in con email + password ─────────────────────────────────
export async function signInWithPassword(
  formData: FormData
): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");

  if (!email || !password) {
    return { ok: false, error: "Escribe tu correo y tu contraseña." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });

  if (error) {
    return { ok: false, error: traduceError(error.message) };
  }

  revalidatePath("/", "layout");
  redirect(safeNext(String(formData.get("next") ?? "")));
}

// ─── Sign up con email + password ─────────────────────────────────
export async function signUpWithPassword(
  formData: FormData
): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const displayName = String(formData.get("display_name") ?? "").trim();
  const next = safeNext(String(formData.get("next") ?? ""));

  if (!email || !password) {
    return { ok: false, error: "Escribe tu correo y tu contraseña." };
  }
  if (password.length < 8) {
    return { ok: false, error: "La contraseña debe tener al menos 8 caracteres." };
  }

  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: displayName || email.split("@")[0] },
      emailRedirectTo: `${await origen()}/auth/callback?next=${encodeURIComponent(next)}`,
    },
  });

  if (error) {
    return { ok: false, error: traduceError(error.message) };
  }

  // Con confirmación de correo desactivada ya hay sesión → directo a su destino.
  // Con confirmación activada, el login le pide que abra el enlace del correo.
  if (data.session) {
    revalidatePath("/", "layout");
    return { ok: true, redirect: next };
  }
  return {
    ok: true,
    redirect: `/auth/login?registered=1&next=${encodeURIComponent(next)}`,
  };
}

// ─── Solicitar email de reset password ────────────────────────────
export async function requestPasswordReset(
  formData: FormData
): Promise<AuthActionResult> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();

  if (!email) {
    return { ok: false, error: "Escribe tu correo." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${await origen()}/auth/callback?next=/auth/reset/confirm`,
  });

  if (error) {
    return { ok: false, error: traduceError(error.message) };
  }

  return { ok: true };
}

// ─── Confirmar nueva password (callback del link de email) ────────
export async function setNewPassword(
  formData: FormData
): Promise<AuthActionResult> {
  const password = String(formData.get("password") ?? "");

  if (password.length < 8) {
    return { ok: false, error: "La contraseña debe tener al menos 8 caracteres." };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });

  if (error) {
    return { ok: false, error: traduceError(error.message) };
  }

  revalidatePath("/", "layout");
  redirect("/?password_updated=1");
}

// ─── Sign out ─────────────────────────────────────────────────────
export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

// ─── Helper: traduce mensajes de error de Supabase a español ──────
function traduceError(msg: string): string {
  const map: Record<string, string> = {
    "Invalid login credentials": "Correo o contraseña incorrectos.",
    "Email not confirmed": "Confirma tu correo antes de iniciar sesión: abre el enlace que te enviamos.",
    "User already registered": "Ese correo ya tiene cuenta. Inicia sesión.",
    "Password should be at least 6 characters":
      "La contraseña debe tener al menos 8 caracteres.",
    "Email rate limit exceeded":
      "Demasiados intentos. Espera unos minutos antes de reintentar.",
    "Unable to validate email address: invalid format": "Ese correo no es válido.",
    "For security purposes, you can only request this once every 60 seconds":
      "Por seguridad, solo puedes solicitarlo cada 60 segundos.",
  };
  return map[msg] ?? msg;
}
