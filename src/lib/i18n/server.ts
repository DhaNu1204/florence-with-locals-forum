import { headers } from "next/headers";
import type { Metadata } from "next";
import {
  defaultLocale,
  isLocale,
  LOCALE_HEADER,
  localeTags,
  localizePath,
  locales,
  type Locale,
} from "./config";
import { getMessages } from "./messages";

/** Locale of the current request, as set by the middleware. */
export function getLocale(): Locale {
  try {
    const value = headers().get(LOCALE_HEADER);
    return isLocale(value) ? value : defaultLocale;
  } catch {
    return defaultLocale;
  }
}

/** Locale plus its message dictionary, for server components. */
export function getI18n() {
  const locale = getLocale();
  return { locale, t: getMessages(locale) };
}

/**
 * Canonical + hreflang alternates for a page that exists in every language.
 * `path` is the unprefixed (English) path, e.g. "/c/food-wine".
 */
export function localizedAlternates(
  path: string,
  locale: Locale = getLocale()
): Metadata["alternates"] {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[localeTags[l]] = localizePath(path, l);
  languages["x-default"] = localizePath(path, defaultLocale);
  return { canonical: localizePath(path, locale), languages };
}
