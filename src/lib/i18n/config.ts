export const locales = ["en", "es", "it"] as const;
export type Locale = (typeof locales)[number];
export const defaultLocale: Locale = "en";

/** Request header the middleware sets so server components know the locale. */
export const LOCALE_HEADER = "x-forum-locale";

export const localeNames: Record<Locale, string> = {
  en: "English",
  es: "Español",
  it: "Italiano",
};

/** BCP 47 tags used for <html lang>, hreflang and Intl formatting. */
export const localeTags: Record<Locale, string> = {
  en: "en",
  es: "es",
  it: "it",
};

export const ogLocales: Record<Locale, string> = {
  en: "en_US",
  es: "es_ES",
  it: "it_IT",
};

export function isLocale(value: string | null | undefined): value is Locale {
  return !!value && (locales as readonly string[]).includes(value);
}

/** Returns the locale prefix of a pathname ("/es/t/x" -> "es"), or null. */
export function getPathLocale(pathname: string): Locale | null {
  const first = pathname.split("/")[1];
  return isLocale(first) && first !== defaultLocale ? first : null;
}

/** Removes a non-default locale prefix: "/it/c/food" -> "/c/food". */
export function stripLocale(pathname: string): string {
  const loc = getPathLocale(pathname);
  if (!loc) return pathname;
  const rest = pathname.slice(loc.length + 1);
  return rest === "" ? "/" : rest;
}

/** Paths that are never localized (APIs, files, auth callbacks). */
function isUnlocalizedPath(path: string): boolean {
  return (
    path.startsWith("/api/") ||
    path.startsWith("/auth/callback") ||
    path.startsWith("/monitoring") ||
    path === "/sitemap.xml" ||
    path === "/robots.txt"
  );
}

/**
 * Prefixes an internal path with the locale: ("/c/food", "es") -> "/es/c/food".
 * English stays unprefixed so existing URLs keep working. External URLs,
 * hash links and already-prefixed paths are returned as-is.
 */
export function localizePath(path: string, locale: Locale): string {
  if (!path.startsWith("/") || path.startsWith("//")) return path;
  if (isUnlocalizedPath(path)) return path;
  const clean = stripLocale(path);
  if (locale === defaultLocale) return clean;
  if (clean === "/") return `/${locale}`;
  if (clean.startsWith("/?") || clean.startsWith("/#")) {
    return `/${locale}${clean.slice(1)}`;
  }
  return `/${locale}${clean}`;
}

/** Simple "{name}" placeholder replacement. */
export function fmt(
  template: string,
  values: Record<string, string | number>
): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in values ? String(values[key]) : match
  );
}
