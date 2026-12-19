import Link from "@/components/ui/LocaleLink";
import { Button } from "@/components/ui/Button";
import { getI18n } from "@/lib/i18n/server";

export default function NotFound() {
  const { t } = getI18n();
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="text-6xl">&#x1F5FA;&#xFE0F;</p>
      <h1 className="mt-6 font-heading text-3xl font-bold text-tuscan-brown">
        {t.errors.notFoundTitle}
      </h1>
      <p className="mt-3 text-dark-text/60">
        {t.errors.notFoundText}
      </p>

      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Link href="/">
          <Button>{t.errors.goBackHome}</Button>
        </Link>
        <Link href="/search">
          <Button variant="secondary">{t.errors.searchForum}</Button>
        </Link>
      </div>

      <div className="mt-8 text-sm text-dark-text/40">
        <p>{t.errors.youMightAlso}</p>
        <div className="mt-2 flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="text-terracotta hover:underline"
          >
            {t.errors.browseCategories}
          </Link>
          <Link
            href="/gallery"
            className="text-terracotta hover:underline"
          >
            {t.errors.viewGallery}
          </Link>
        </div>
      </div>
    </div>
  );
}
