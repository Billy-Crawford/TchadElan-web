import { NextResponse, type NextRequest } from "next/server";

/**
 * Cloisonnement strict entre le portail public et la console d'administration.
 *
 * - APP_MODE=public (défaut en production) : toute requête vers /admin* renvoie 404.
 * - APP_MODE=admin (instance dédiée ex. admin.tchadelan.td) : toute route publique redirige vers /admin.
 * - APP_MODE=both (défaut en développement local uniquement) : les deux espaces sont accessibles.
 */
function resolveAppMode(): "public" | "admin" | "both" {
  const raw = (process.env.APP_MODE || "").trim().toLowerCase();
  if (raw === "public" || raw === "admin" || raw === "both") {
    return raw;
  }
  return process.env.NODE_ENV === "production" ? "public" : "both";
}

export function proxy(request: NextRequest) {
  const mode = resolveAppMode();
  const { pathname } = request.nextUrl;

  const isAdminPath = pathname === "/admin" || pathname.startsWith("/admin/");

  if (mode === "public" && isAdminPath) {
    return new NextResponse("Not Found", {
      status: 404,
      headers: {
        "Cache-Control": "no-store",
        "X-Robots-Tag": "noindex, nofollow",
      },
    });
  }

  if (mode === "admin" && !isAdminPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/admin";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|images/|favicon.ico|robots.txt).*)",
  ],
};
