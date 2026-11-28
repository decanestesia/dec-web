// /api/keep-alive — segundo latido para que Supabase (plan free) no se pause.
//
// Lo dispara el cron de Vercel (vercel.json, diario). Existe porque el de
// GitHub Actions (.github/workflows/keep-alive.yml) se DESACTIVA solo tras
// 60 días sin commits en el repo — aviso recibido el 27-nov-2026. El cron de
// Vercel no depende de la actividad del repo. Quedan los dos: si uno cae, late el otro.
//
// // dos marcapasos en paralelo: redundancia, no indecisión

import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

const SUPABASE_URL = "https://smaazlgvonzcajjvbefk.supabase.co";
// anon key PÚBLICA (la misma de src/lib/drugs.ts); RLS protege los datos.
const SUPABASE_KEY =
  "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNtYWF6bGd2b256Y2FqanZiZWZrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzY1MDIyOTUsImV4cCI6MjA5MjA3ODI5NX0.LVVuXue2FljP0mvINWV84NbFaLNbgoXr8Lbg8oiiMK4";

export async function GET(request: NextRequest) {
  // Si CRON_SECRET está definido en Vercel, solo el cron puede llamarlo.
  const secret = process.env.CRON_SECRET;
  if (secret && request.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  try {
    // no-store: una respuesta cacheada no llegaría a Supabase y no contaría como actividad.
    const res = await fetch(`${SUPABASE_URL}/rest/v1/catalog_metadata?select=version&id=eq.1`, {
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}` },
      cache: "no-store",
    });
    return NextResponse.json(
      { ok: res.ok, supabase: res.status, at: new Date().toISOString() },
      { status: res.ok ? 200 : 502, headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return NextResponse.json({ ok: false, supabase: "unreachable" }, { status: 502 });
  }
}
