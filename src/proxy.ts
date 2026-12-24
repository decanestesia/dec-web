// src/proxy.ts (en Next 16 «middleware» pasó a llamarse «proxy»; con src/app
// tiene que vivir en src/, en la raíz se compilaba pero no se ejecutaba)
//
// Refresca la sesión de Supabase y aplica el muro de cuenta en cada request.
// Excluye assets estáticos y archivos .well-known.

import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/middleware";

export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (archivos estáticos)
     * - _next/image (optimización imágenes)
     * - favicon.ico
     * - .well-known (Apple domain verification, robots, etc.)
     * - imágenes (svg, png, jpg, jpeg, gif, webp)
     */
    "/((?!_next/static|_next/image|favicon.ico|.well-known|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
