"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { defaultLocale, localizePath, type Locale } from "./config";
import { en, type Messages } from "./messages/en";

type I18nContextValue = { locale: Locale; t: Messages };

const I18nContext = createContext<I18nContextValue>({
  locale: defaultLocale,
  t: en,
});

export function I18nProvider({
  locale,
  messages,
  children,
}: {
  locale: Locale;
  messages: Messages;
  children: React.ReactNode;
}) {
  const value = useMemo(() => ({ locale, t: messages }), [locale, messages]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

/** Current locale and its messages, for client components. */
export function useI18n(): I18nContextValue {
  return useContext(I18nContext);
}

/** Returns a function that adds the current locale prefix to a path. */
export function useLocalizePath() {
  const { locale } = useI18n();
  return useCallback((path: string) => localizePath(path, locale), [locale]);
}

/** next/navigation router whose push/replace keep the current language. */
export function useLocaleRouter() {
  const router = useRouter();
  const lp = useLocalizePath();
  return useMemo(
    () => ({
      ...router,
      push: (href: string, options?: Parameters<typeof router.push>[1]) =>
        router.push(lp(href), options),
      replace: (href: string, options?: Parameters<typeof router.replace>[1]) =>
        router.replace(lp(href), options),
      prefetch: (href: string) => router.prefetch(lp(href)),
    }),
    [router, lp]
  );
}
