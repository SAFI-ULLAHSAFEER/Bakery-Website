import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOCALES = ["en", "fr", "ar"] as const;

function preferredLocale(request: NextRequest) {
  const cookie = request.cookies.get("sba_locale")?.value;
  if (cookie && (LOCALES as readonly string[]).includes(cookie)) return cookie;
  const header = request.headers.get("accept-language")?.toLowerCase() ?? "";
  if (header.startsWith("fr") || header.includes(",fr")) return "fr";
  if (header.startsWith("ar") || header.includes(",ar")) return "ar";
  return "en";
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1];
  if ((LOCALES as readonly string[]).includes(first)) return NextResponse.next();
  const locale = preferredLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|admin|staff|brand|icons|favicon.ico|manifest.webmanifest|sw.js|.*\\..*).*)"],
};
