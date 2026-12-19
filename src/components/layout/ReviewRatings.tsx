"use client";

import { reviewProfiles } from "@/lib/constants/business";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";
import { formatNumber } from "@/lib/utils/formatDate";

/** Star ratings from the public review profiles, each linking to its profile. */
export function ReviewRatings() {
  const { locale, t } = useI18n();
  return (
    <div className="p-5">
      <h3 className="font-heading text-lg font-semibold text-tuscan-brown">
        {t.social.ratedByGuests}
      </h3>
      <ul className="mt-3 space-y-2">
        {reviewProfiles.map((p) => (
          <li key={p.id}>
            <a
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-between gap-3 rounded-lg border border-light-stone px-3 py-2 transition-colors hover:border-terracotta/40 hover:bg-warm-cream"
            >
              <span className="text-sm font-medium text-dark-text">{p.name}</span>
              <span className="flex items-center gap-1.5 text-sm">
                <StarIcon className="h-4 w-4 text-amber-500" />
                <span className="font-semibold text-dark-text">
                  {p.rating.toFixed(1)}
                </span>
                <span className="text-dark-text/50">
                  {fmt(t.social.reviewsCount, { count: formatNumber(p.count, locale) })}
                </span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
  );
}
