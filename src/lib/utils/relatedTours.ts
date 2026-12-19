import { defaultTourSlugs, tours, type Tour } from "@/lib/constants/business";

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/**
 * Pick the tours most relevant to a thread by counting which tour keywords
 * appear in its title and text. Falls back to the best-selling tours.
 */
export function pickRelatedTours(title: string, html: string, limit = 3): Tour[] {
  const text = `${title} ${title} ${html.replace(/<[^>]*>/g, " ")}`.toLowerCase();

  const scored = tours
    .map((tour, index) => {
      const score = tour.keywords.reduce((sum, kw) => {
        const re = new RegExp(`\\b${escapeRegExp(kw)}\\b`, "g");
        return sum + (text.match(re)?.length ?? 0);
      }, 0);
      return { tour, score, index };
    })
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .map((s) => s.tour);

  const picked = scored.slice(0, limit);
  for (const slug of defaultTourSlugs) {
    if (picked.length >= limit) break;
    const tour = tours.find((t) => t.slug === slug);
    if (tour && !picked.includes(tour)) picked.push(tour);
  }
  return picked;
}
