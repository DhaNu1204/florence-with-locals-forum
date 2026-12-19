import { MetadataRoute } from "next";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://forum.florencewithlocals.com";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/api/og"],
      disallow: [
        "/api/",
        "/sentry-test",
        "/monitoring",
        // Private pages in every language (/, /es, /it)
        ...["", "/es", "/it"].flatMap((prefix) => [
          `${prefix}/admin/`,
          `${prefix}/settings/`,
          `${prefix}/auth/`,
          `${prefix}/search`,
        ]),
      ],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
