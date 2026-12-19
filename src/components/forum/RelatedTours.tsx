import { mainSiteUrl, type Tour } from "@/lib/constants/business";
import { getI18n } from "@/lib/i18n/server";


export function RelatedTours({
  tours,
  threadSlug,
}: {
  tours: Tour[];
  threadSlug: string;
}) {
  if (tours.length === 0) return null;
  const { locale, t } = getI18n();
  const priceFormat = new Intl.NumberFormat(
    locale === "es" ? "es-ES" : locale === "it" ? "it-IT" : "en-IE",
    { style: "currency", currency: "EUR" }
  );

  return (
    <section
      aria-labelledby="related-tours-heading"
      className="mt-6 rounded-lg border border-olive-green/30 bg-olive-green/5 p-5 sm:p-7"
    >
      <h2
        id="related-tours-heading"
        className="font-heading text-lg font-semibold text-tuscan-brown sm:text-xl"
      >
        {t.relatedTours.heading}
      </h2>
      <p className="mt-1 text-sm text-dark-text/60">
        {t.relatedTours.intro}
      </p>

      <ul className="mt-4 grid gap-3 sm:grid-cols-3">
        {tours.map((tour) => (
          <li
            key={tour.slug}
            className="flex flex-col rounded-lg border border-light-stone bg-white p-4"
          >
            <p className="text-base font-semibold leading-snug text-dark-text">
              {tour.name}
            </p>
            <p className="mb-4 mt-1 flex-1 text-sm text-dark-text/60">
              {t.relatedTours.from}{" "}
              <span className="font-semibold text-tuscan-brown">
                {priceFormat.format(tour.price)}
              </span>{" "}
              {t.relatedTours.perPerson}
            </p>
            <a
              href={mainSiteUrl(`/tours/${tour.slug}`, "related_tours", threadSlug, "book")}
              target="_blank"
              rel="noopener"
              className="inline-flex items-center justify-center rounded-full bg-olive-green px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-olive-green/90"
            >
              {t.relatedTours.checkAvailability}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
