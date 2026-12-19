import { getI18n } from "@/lib/i18n/server";

/** Shown on pages whose text exists only in English (legal pages). */
export function EnglishOnlyNotice() {
  const { locale, t } = getI18n();
  if (locale === "en") return null;
  return (
    <p
      role="note"
      lang={locale}
      className="mb-6 rounded-lg border border-terracotta/20 bg-terracotta/5 px-4 py-3 text-sm text-dark-text/70"
    >
      {t.legal.englishOnly}
    </p>
  );
}
