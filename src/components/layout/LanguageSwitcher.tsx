"use client";

import { useI18n } from "@/lib/i18n/I18nProvider";
import {
  localeNames,
  localizePath,
  locales,
  stripLocale,
  type Locale,
} from "@/lib/i18n/config";
import { cn } from "@/lib/utils/cn";

/**
 * Switches the interface language by moving to the same page under /es, /it
 * or the unprefixed English URL. Uses a full page load so the whole layout
 * is rendered again in the new language.
 */
export function LanguageSwitcher({
  variant = "desktop",
  className,
}: {
  variant?: "desktop" | "mobile" | "footer";
  className?: string;
}) {
  const { locale, t } = useI18n();

  const switchTo = (next: Locale) => {
    if (next === locale) return;
    const { pathname, search, hash } = window.location;
    window.location.href =
      localizePath(stripLocale(pathname), next) + search + hash;
  };

  if (variant === "desktop") {
    // Compact "IT ▾" label with a transparent native <select> on top, so the
    // navbar stays narrow but the list still shows full language names.
    return (
      <label
        className={cn(
          "relative flex items-center gap-0.5 rounded-lg px-2 py-2 text-sm font-semibold uppercase text-dark-text/70 transition-colors hover:bg-light-stone hover:text-dark-text focus-within:ring-2 focus-within:ring-terracotta/30",
          className
        )}
        title={t.nav.language}
      >
        <GlobeIcon className="h-4 w-4" />
        <span aria-hidden="true">{locale}</span>
        <select
          value={locale}
          onChange={(e) => switchTo(e.target.value as Locale)}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          aria-label={t.nav.language}
        >
          {locales.map((l) => (
            <option key={l} value={l} lang={l}>
              {localeNames[l]}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return (
    <div className={cn("flex flex-wrap items-center gap-2", className)}>
      <span
        className={cn(
          "text-sm font-semibold uppercase tracking-wider",
          variant === "footer" ? "text-warm-cream/60" : "text-dark-text/60"
        )}
      >
        {t.nav.language}
      </span>
      {locales.map((l) => (
        <button
          key={l}
          type="button"
          onClick={() => switchTo(l)}
          aria-current={l === locale ? "true" : undefined}
          lang={l}
          className={cn(
            "min-h-[36px] rounded-full px-3 py-1 text-sm transition-colors",
            variant === "footer"
              ? l === locale
                ? "bg-warm-cream text-tuscan-brown font-semibold"
                : "text-warm-cream/70 hover:text-warm-cream"
              : l === locale
                ? "bg-terracotta text-white font-semibold"
                : "bg-light-stone text-dark-text/80 hover:bg-warm-cream"
          )}
        >
          {localeNames[l]}
        </button>
      ))}
    </div>
  );
}

function GlobeIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth="1.8"
      stroke="currentColor"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 21a9 9 0 100-18 9 9 0 000 18zm0 0c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3 7.5 7.03 7.5 12s2.015 9 4.5 9zm-8.716-6.747h17.432M3.284 9.747h17.432"
      />
    </svg>
  );
}
