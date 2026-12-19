const MINUTE = 60;
const HOUR = 3600;
const DAY = 86400;
const WEEK = 604800;
const MONTH = 2592000;
const YEAR = 31536000;

const intlTags: Record<string, string> = {
  en: "en-US",
  es: "es-ES",
  it: "it-IT",
};

function intlTag(locale: string): string {
  return intlTags[locale] ?? "en-US";
}

/**
 * Short relative time ("5m ago", "hace 5 min", "5 min fa").
 * English keeps its compact format; other languages use Intl.
 */
export function formatRelativeTime(dateString: string, locale = "en"): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  const tag = intlTag(locale);

  if (locale !== "en" && diffSeconds < 2 * DAY) {
    const rtf = new Intl.RelativeTimeFormat(tag, {
      numeric: "auto",
      style: "short",
    });
    if (diffSeconds < 30) return rtf.format(0, "second");
    if (diffSeconds < MINUTE) return rtf.format(-diffSeconds, "second");
    if (diffSeconds < HOUR)
      return rtf.format(-Math.floor(diffSeconds / MINUTE), "minute");
    if (diffSeconds < DAY)
      return rtf.format(-Math.floor(diffSeconds / HOUR), "hour");
    return rtf.format(-1, "day");
  }
  if (locale !== "en" && diffSeconds < MONTH) {
    const rtf = new Intl.RelativeTimeFormat(tag, { style: "short" });
    if (diffSeconds < WEEK)
      return rtf.format(-Math.floor(diffSeconds / DAY), "day");
    return rtf.format(-Math.floor(diffSeconds / WEEK), "week");
  }

  if (diffSeconds < 30) return "just now";
  if (diffSeconds < MINUTE) return `${diffSeconds}s ago`;
  if (diffSeconds < HOUR) {
    const mins = Math.floor(diffSeconds / MINUTE);
    return `${mins}m ago`;
  }
  if (diffSeconds < DAY) {
    const hours = Math.floor(diffSeconds / HOUR);
    return `${hours}h ago`;
  }
  if (diffSeconds < 2 * DAY) return "Yesterday";
  if (diffSeconds < WEEK) {
    const days = Math.floor(diffSeconds / DAY);
    return `${days}d ago`;
  }
  if (diffSeconds < MONTH) {
    const weeks = Math.floor(diffSeconds / WEEK);
    return `${weeks}w ago`;
  }
  if (diffSeconds < YEAR) {
    return date.toLocaleDateString(tag, {
      month: "short",
      day: "numeric",
    });
  }
  return date.toLocaleDateString(tag, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function formatFullDate(dateString: string, locale = "en"): string {
  return new Date(dateString).toLocaleDateString(intlTag(locale), {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

/** Number formatting for the current language (1,234 vs 1.234). */
export function formatNumber(value: number, locale = "en"): string {
  return value.toLocaleString(intlTag(locale));
}
