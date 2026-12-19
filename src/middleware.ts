import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import {
  defaultLocale,
  getPathLocale,
  LOCALE_HEADER,
  localizePath,
  stripLocale,
} from "@/lib/i18n/config";

const protectedPrefixes = ["/settings", "/admin", "/notifications"];

export async function middleware(request: NextRequest) {
  const originalPath = request.nextUrl.pathname;

  // Language comes from the URL: /es/... and /it/... are Spanish and Italian,
  // everything else is English. The prefixed URL is rewritten internally to
  // the normal route, and the locale travels in a request header.
  const locale = getPathLocale(originalPath) ?? defaultLocale;
  const pathname = stripLocale(originalPath);

  // "/en/..." is never used: send it to the unprefixed English URL.
  if (originalPath === "/en" || originalPath.startsWith("/en/")) {
    const url = request.nextUrl.clone();
    url.pathname = originalPath.slice(3) || "/";
    return NextResponse.redirect(url, 308);
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LOCALE_HEADER, locale);

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = pathname;
  const isRewrite = pathname !== originalPath;

  const makeResponse = () =>
    isRewrite
      ? NextResponse.rewrite(rewriteUrl, { request: { headers: requestHeaders } })
      : NextResponse.next({ request: { headers: requestHeaders } });

  let supabaseResponse = makeResponse();

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = makeResponse();
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
        },
      },
    }
  );

  // Refresh the session
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Check if this route requires authentication
  const isProtected =
    protectedPrefixes.some((prefix) => pathname.startsWith(prefix)) ||
    /^\/c\/[^/]+\/new$/.test(pathname);

  if (isProtected && !user) {
    const loginUrl = new URL(localizePath("/auth/login", locale), request.url);
    loginUrl.searchParams.set("redirectTo", originalPath);
    return NextResponse.redirect(loginUrl);
  }

  return supabaseResponse;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
