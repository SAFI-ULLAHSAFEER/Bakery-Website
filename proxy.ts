import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const LOCALES = ["en", "fr", "ar"] as const;
const DEVICE_COOKIE = "laam_device";
const DEVICE_MAX_AGE = 400 * 24 * 60 * 60;

function preferredLocale(request: NextRequest) {
  const cookie = request.cookies.get("sba_locale")?.value;
  if (cookie && (LOCALES as readonly string[]).includes(cookie)) return cookie;
  const header = request.headers.get("accept-language")?.toLowerCase() ?? "";
  if (header.startsWith("fr") || header.includes(",fr")) return "fr";
  if (header.startsWith("ar") || header.includes(",ar")) return "ar";
  return "en";
}

function withDeviceCookie(response: NextResponse, request: NextRequest) {
  const existing = request.cookies.get(DEVICE_COOKIE)?.value;
  if (!existing || existing.length < 16) {
    response.cookies.set(DEVICE_COOKIE, crypto.randomUUID(), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: DEVICE_MAX_AGE,
    });
  }
  return response;
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const first = pathname.split("/")[1];
  if ((LOCALES as readonly string[]).includes(first)) return withDeviceCookie(NextResponse.next(), request);
  const locale = preferredLocale(request);
  const url = request.nextUrl.clone();
  url.pathname = `/${locale}${pathname === "/" ? "" : pathname}`;
  url.search = search;
  return withDeviceCookie(NextResponse.redirect(url), request);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|admin|staff|brand|icons|favicon.ico|manifest.webmanifest|sw.js|.*\\..*).*)"],
};
