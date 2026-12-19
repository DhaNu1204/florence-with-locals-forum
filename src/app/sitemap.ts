import { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";
import { localizePath, locales } from "@/lib/i18n/config";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://forum.florencewithlocals.com";

/** Pages whose interface exists in every language get /es and /it entries. */
function localizedEntries(
  path: string,
  entry: Omit<MetadataRoute.Sitemap[number], "url" | "alternates">
): MetadataRoute.Sitemap {
  const languages: Record<string, string> = {};
  for (const l of locales) {
    const p = localizePath(path, l);
    languages[l] = p === "/" ? SITE_URL : `${SITE_URL}${p}`;
  }
  return locales.map((l) => ({
    ...entry,
    url: languages[l],
    alternates: { languages },
  }));
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient();

  const [categoriesRes, threadsRes] = await Promise.all([
    supabase
      .from("categories")
      .select("slug, created_at")
      .eq("is_active", true),
    supabase
      .from("threads")
      .select("slug, updated_at")
      .eq("is_deleted", false)
      .order("updated_at", { ascending: false })
      .limit(5000),
  ]);

  const categories = categoriesRes.data ?? [];
  const threads = threadsRes.data ?? [];

  const entries: MetadataRoute.Sitemap = [
    ...localizedEntries("/", {
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 1.0,
    }),
    ...localizedEntries("/gallery", {
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.7,
    }),
    ...localizedEntries("/guidelines", {
      lastModified: new Date("2026-02-01"),
      changeFrequency: "yearly",
      priority: 0.3,
    }),
    {
      url: `${SITE_URL}/privacy`,
      lastModified: new Date("2026-01-01"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${SITE_URL}/terms`,
      lastModified: new Date("2026-01-01"),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  for (const cat of categories) {
    entries.push(
      ...localizedEntries(`/c/${cat.slug}`, {
        lastModified: new Date(cat.created_at),
        changeFrequency: "weekly",
        priority: 0.8,
      })
    );
  }

  for (const thread of threads) {
    entries.push({
      url: `${SITE_URL}/t/${thread.slug}`,
      lastModified: new Date(thread.updated_at),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  return entries;
}
