/**
 * Links from the forum to the main Florence With Locals site (where tours are
 * booked through the Bokun calendar on each tour page) and to the public
 * review profiles.
 *
 * Ratings mirror the figures shown on www.florencewithlocals.com
 * (snapshot below). Update them here when the main site updates.
 */

export const MAIN_SITE_URL = "https://www.florencewithlocals.com";

type UtmCampaign = "navbar" | "related_tours" | "footer" | "sidebar";

/**
 * Build a main-site URL tagged so GA4 attributes visits (and bookings) to the
 * forum. `content` identifies the specific link (e.g. the thread slug).
 */
export function mainSiteUrl(
  path: string,
  campaign: UtmCampaign,
  content?: string,
  hash?: string
): string {
  const url = new URL(path, MAIN_SITE_URL);
  url.searchParams.set("utm_source", "forum");
  url.searchParams.set("utm_medium", "referral");
  url.searchParams.set("utm_campaign", campaign);
  if (content) url.searchParams.set("utm_content", content);
  if (hash) url.hash = hash;
  return url.toString();
}

// ---------------------------------------------------------------------------
// Review profiles
// ---------------------------------------------------------------------------

export const REVIEWS_UPDATED = "2026-12-13";

export interface ReviewProfile {
  id: "google" | "tripadvisor" | "getyourguide";
  name: string;
  rating: number;
  count: number;
  url: string;
}

export const reviewProfiles: ReviewProfile[] = [
  {
    id: "google",
    name: "Google",
    rating: 4.8,
    count: 73,
    url: "https://www.google.com/maps?cid=16045933297650196089",
  },
  {
    id: "tripadvisor",
    name: "Tripadvisor",
    rating: 4.2,
    count: 50,
    url: "https://www.tripadvisor.com/Attraction_Review-g187895-d26448528-Reviews-Florence_with_Locals_Group_Tours-Florence_Tuscany.html",
  },
  {
    id: "getyourguide",
    name: "GetYourGuide",
    rating: 4.5,
    count: 1226,
    url: "https://www.getyourguide.com/florence-with-locals-group-tours-s309280/",
  },
];

// ---------------------------------------------------------------------------
// Tours (from www.florencewithlocals.com/tours)
// ---------------------------------------------------------------------------

export interface Tour {
  slug: string;
  name: string;
  /** "From" price per person in EUR */
  price: number;
  /** Lower-case words that, found in a thread, make this tour relevant */
  keywords: string[];
}

export const tours: Tour[] = [
  { slug: "david-accademia-gallery-small-group-tour", name: "David & Accademia Gallery Small Group Tour", price: 48, keywords: ["accademia", "david", "michelangelo"] },
  { slug: "accademia-gallery-entry-ticket", name: "Accademia Gallery Timed-Entry Ticket", price: 29.89, keywords: ["accademia", "david", "ticket", "tickets"] },
  { slug: "exclusive-evening-michelangelo-david-tour", name: "Exclusive Evening Tour of Michelangelo's David", price: 65.6, keywords: ["david", "evening", "michelangelo"] },
  { slug: "uffizi-gallery-small-group-guided-tour", name: "Uffizi Gallery Small Group Guided Tour", price: 54.26, keywords: ["uffizi", "botticelli", "museum", "museums", "art"] },
  { slug: "uffizi-gallery-tickets-with-audio-guide", name: "Uffizi Timed-Entry Ticket with Audio Guide", price: 30, keywords: ["uffizi", "ticket", "tickets"] },
  { slug: "uffizi-gallery-tour-with-vasari-corridor", name: "Uffizi Tour with Vasari Corridor Access", price: 89, keywords: ["vasari", "corridor", "uffizi"] },
  { slug: "semi-private-uffizi-accademia-combo-tour", name: "Uffizi & Accademia Semi-Private Tour", price: 142.26, keywords: ["uffizi", "accademia", "combo", "itinerary"] },
  { slug: "florence-cathedral-guided-tour", name: "Florence Cathedral Small-Group Tour", price: 58.53, keywords: ["duomo", "cathedral", "baptistery"] },
  { slug: "brunelleschi-dome-cathedral-entry-ticket", name: "Brunelleschi Dome & Cathedral Ticket", price: 30, keywords: ["dome", "brunelleschi", "cupola", "duomo", "climb"] },
  { slug: "duomo-complex-private-tour-bell-tower-climb", name: "Duomo Private Tour & Bell Tower Climb", price: 115, keywords: ["giotto", "bell tower", "campanile", "duomo"] },
  { slug: "private-pitti-palace-boboli-gardens-tour", name: "Pitti Palace & Boboli Gardens Private Tour", price: 129, keywords: ["pitti", "boboli", "gardens", "oltrarno"] },
  { slug: "private-renaissance-walking-tour", name: "Private Renaissance Walking Tour", price: 82.89, keywords: ["walking", "renaissance", "first day", "first time", "itinerary"] },
  { slug: "medici-family-private-walking-tour", name: "Medici Family Private Walking Tour", price: 326, keywords: ["medici", "history"] },
  { slug: "private-bargello-museum-tour", name: "Private Tour of the Bargello Museum", price: 215.76, keywords: ["bargello", "donatello", "sculpture"] },
  { slug: "palazzo-vecchio-private-museum-tour", name: "Palazzo Vecchio Private Museum Tour", price: 163, keywords: ["palazzo vecchio", "signoria"] },
  { slug: "palazzo-vecchio-entrance-ticket", name: "Palazzo Vecchio Timed-Entry Ticket", price: 29.35, keywords: ["palazzo vecchio", "ticket"] },
];

/** Tours shown when a thread mentions no specific sight */
export const defaultTourSlugs = [
  "uffizi-gallery-small-group-guided-tour",
  "david-accademia-gallery-small-group-tour",
  "florence-cathedral-guided-tour",
];
