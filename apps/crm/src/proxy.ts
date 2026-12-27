import { NextResponse, type NextRequest } from "next/server";

/**
 * Comprobación optimista: sin cookie de sesión → /login. La autorización real se hace en cada página y acción
 * (requireUser), nunca solo aquí. Rutas públicas: login, seguimiento de clics, preferencias, baja y APIs firmadas.
 */
const PUBLIC = [/^\/login$/, /^\/recuperar-clave$/, /^\/agendar\//, /^\/r\//, /^\/preferencias/, /^\/demo-extension/, /^\/api\/public\//, /^\/api\/ingest\//, /^\/api\/asistente\//, /^\/api\/cron$/, /^\/api\/health$/, /^\/_next\//, /^\/favicon/, /^\/marca\//, /^\/apple-touch-icon/, /^\/robots\.txt$/];

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  if (PUBLIC.some((r) => r.test(pathname))) return NextResponse.next();
  if (!request.cookies.get("crm_session")?.value) {
    const url = new URL("/login", request.url);
    // Conserva la consulta (p. ej. ?abrir=<demo> de los avisos internos) para volver al mismo punto tras iniciar sesión.
    if (pathname !== "/" || search) url.searchParams.set("next", `${pathname}${search}`);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = { matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"] };
