import type { Metadata } from "next";
import Link from "@/components/ui/LocaleLink";
import { createClient } from "@/lib/supabase/server";
import { CategoryCard } from "@/components/forum/CategoryCard";
import { Avatar } from "@/components/ui/Avatar";
import { formatRelativeTime } from "@/lib/utils/formatDate";
import { SocialSidebar } from "@/components/layout/SocialSidebar";
import { reviewProfiles } from "@/lib/constants/business";
import { getI18n, localizedAlternates } from "@/lib/i18n/server";
import { fmt, localizePath } from "@/lib/i18n/config";
import { categoryName, categoryDescription } from "@/lib/i18n/categories";
import type { Messages } from "@/lib/i18n/messages";
import {
  getRecentActivity,
  getPopularThreads,
  ActivityItem,
  PopularThread,
} from "@/app/actions/forum-actions";

interface LatestThreadRow {
  title: string;
  slug: string;
  category_id: number;
  profiles: { username: string } | null;
  created_at: string;
}

async function getData() {
  const supabase = createClient();

  const [categoriesRes, statsRes, activities, popularThreads] =
    await Promise.all([
      supabase
        .from("categories")
        .select(
          "id, name, slug, description, icon, color, display_order, thread_count, post_count"
        )
        .eq("is_active", true)
        .order("display_order"),
      Promise.all([
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true }),
        supabase
          .from("threads")
          .select("id", { count: "exact", head: true })
          .eq("is_deleted", false),
        supabase
          .from("posts")
          .select("id", { count: "exact", head: true })
          .eq("is_deleted", false),
        supabase
          .from("profiles")
          .select("username")
          .order("created_at", { ascending: false })
          .limit(1)
          .single(),
      ]),
      getRecentActivity().catch(() => [] as ActivityItem[]),
      getPopularThreads().catch(() => [] as PopularThread[]),
    ]);

  // Fetch latest thread per category
  const categories = categoriesRes.data ?? [];
  let latestThreads: LatestThreadRow[] = [];
  if (categories.length > 0) {
    const categoryIds = categories.map((c) => c.id);
    const { data } = await supabase
      .from("threads")
      .select(
        "title, slug, category_id, profiles:author_id(username), created_at"
      )
      .in("category_id", categoryIds)
      .eq("is_deleted", false)
      .order("created_at", { ascending: false })
      .limit(categories.length * 2);
    latestThreads = (data as unknown as LatestThreadRow[]) ?? [];
  }

  // Build latest thread map (first thread per category)
  const latestMap = new Map<number, LatestThreadRow>();
  for (const t of latestThreads) {
    if (!latestMap.has(t.category_id)) {
      latestMap.set(t.category_id, t);
    }
  }

  const [memberCountRes, threadCountRes, postCountRes, newestMemberRes] =
    statsRes;

  return {
    categories,
    latestMap,
    activities,
    popularThreads,
    stats: {
      members: memberCountRes.count ?? 0,
      threads: threadCountRes.count ?? 0,
      posts: postCountRes.count ?? 0,
      newestMember: newestMemberRes.data?.username ?? null,
    },
  };
}

export function generateMetadata(): Metadata {
  const { t } = getI18n();
  return {
    title: { absolute: t.home.metaTitle },
    description: t.home.metaDescription,
    alternates: localizedAlternates("/"),
  };
}

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://forum.florencewithlocals.com";

const buildHomeJsonLd = (siteName: string, homeUrl: string, searchPath: string) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "TravelAgency",
      "@id": "https://www.florencewithlocals.com/#organization",
      name: "Florence With Locals",
      url: "https://www.florencewithlocals.com",
      logo: `${SITE_URL}/icon-512.png`,
      sameAs: [
        "https://www.facebook.com/florencewithlocals",
        "https://www.instagram.com/florencewithlocals/",
        ...reviewProfiles.map((p) => p.url),
      ],
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: siteName,
      url: homeUrl,
      publisher: { "@id": "https://www.florencewithlocals.com/#organization" },
      potentialAction: {
        "@type": "SearchAction",
        target: `${SITE_URL}${searchPath}?q={search_term_string}`,
        "query-input": "required name=search_term_string",
      },
    },
  ],
});

export default async function HomePage() {
  let data;
  try {
    data = await getData();
  } catch {
    // DB not connected — render placeholder
    data = {
      categories: [],
      latestMap: new Map(),
      activities: [] as ActivityItem[],
      popularThreads: [] as PopularThread[],
      stats: { members: 0, threads: 0, posts: 0, newestMember: null },
    };
  }

  const { categories, latestMap, activities, popularThreads, stats } = data;
  const { locale, t } = getI18n();
  const homePath = localizePath("/", locale);
  const homeJsonLd = buildHomeJsonLd(
    t.meta.siteName,
    homePath === "/" ? SITE_URL : `${SITE_URL}${homePath}`,
    localizePath("/search", locale)
  );

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      {/* Hero */}
      <section className="w-full overflow-hidden border-b border-light-stone bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 text-center sm:px-6 sm:py-16 lg:px-8">
          <h1 className="font-heading text-3xl font-bold text-tuscan-brown sm:text-5xl lg:text-6xl">
            {t.home.heroTitle}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-dark-text/60 sm:text-xl">
            {t.home.heroSubtitle}
          </p>
          <div className="mt-6">
            <Link
              href="/auth/register"
              className="inline-flex items-center rounded-lg bg-terracotta px-6 py-3 text-base font-medium text-white transition-colors hover:bg-terracotta/90 sm:px-8 sm:py-3.5"
            >
              {t.home.joinCommunity}
            </Link>
          </div>
        </div>
      </section>

      {/* Main content */}
      <div className="w-full overflow-hidden">
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:gap-8 w-full overflow-hidden">
          {/* Categories */}
          <div className="flex-1 min-w-0">
            <h2 className="mb-5 font-heading text-2xl font-bold text-tuscan-brown">
              {t.home.forumCategories}
            </h2>
            <div className="grid grid-cols-1 gap-4 w-full sm:grid-cols-2 sm:gap-5">
              {categories.map((cat) => {
                const latest = latestMap.get(cat.id);
                return (
                  <CategoryCard
                    key={cat.id}
                    name={categoryName(cat, t)}
                    slug={cat.slug}
                    description={categoryDescription(cat, t)}
                    icon={cat.icon}
                    color={cat.color}
                    threadCount={cat.thread_count}
                    postCount={cat.post_count}
                    latestThread={
                      latest
                        ? {
                            title: latest.title,
                            slug: latest.slug,
                            author_username:
                              latest.profiles?.username ?? "unknown",
                            created_at: latest.created_at,
                          }
                        : null
                    }
                  />
                );
              })}
            </div>

            {categories.length === 0 && (
              <div className="rounded-lg border border-light-stone bg-white p-8 text-center">
                <p className="text-base text-dark-text/50">
                  {t.home.categoriesEmpty}
                </p>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <aside className="mt-8 w-full lg:w-80 lg:flex-shrink-0 min-w-0 lg:mt-0">
            {/* 1. Community Stats */}
            <div className="rounded-lg border border-light-stone bg-white p-5">
              <h3 className="font-heading text-xl font-semibold text-tuscan-brown">
                {t.home.communityStats}
              </h3>
              <div className="mt-3 grid grid-cols-3 gap-3 text-center">
                <StatBox label={t.home.members} value={stats.members} />
                <StatBox label={t.home.threads} value={stats.threads} />
                <StatBox label={t.home.posts} value={stats.posts} />
              </div>
              {stats.newestMember && (
                <p className="mt-3 text-sm text-dark-text/40">
                  {t.home.newestMember}{" "}
                  <Link
                    href={`/u/${stats.newestMember}`}
                    className="font-medium text-terracotta"
                  >
                    {stats.newestMember}
                  </Link>
                </p>
              )}
            </div>

            {/* 2. Popular Threads */}
            {popularThreads.length > 0 && (
              <div className="mt-4 rounded-lg border border-light-stone bg-white p-5">
                <h3 className="font-heading text-xl font-semibold text-tuscan-brown">
                  {t.home.popularThreads}
                </h3>
                <div className="mt-3 space-y-3">
                  {popularThreads.map((thread, index) => (
                    <div key={thread.id} className="flex gap-2.5">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-terracotta/10 text-sm font-bold text-terracotta">
                        {index + 1}
                      </span>
                      <div className="min-w-0">
                        <Link
                          href={`/t/${thread.slug}`}
                          className="line-clamp-2 text-base font-medium text-dark-text hover:text-terracotta transition-colors leading-snug"
                        >
                          {thread.title}
                        </Link>
                        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-dark-text/40">
                          <span
                            className="inline-block rounded px-1.5 py-0.5 text-white"
                            style={{
                              backgroundColor: thread.category_color,
                            }}
                          >
                            {categoryName({ slug: thread.category_slug, name: thread.category_name }, t)}
                          </span>
                          <span>
                            {fmt(t.home.views, { count: thread.view_count })}
                          </span>
                          <span>
                            {fmt(t.home.replies, { count: thread.reply_count })}
                          </span>
                          <span>
                            {fmt(t.home.likes, { count: thread.like_count })}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-dark-text/30">
                          {fmt(t.home.by, { name: thread.author_username })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Recent Activity */}
            <div className="mt-4 rounded-lg border border-light-stone bg-white p-5">
              <h3 className="font-heading text-xl font-semibold text-tuscan-brown">
                {t.home.recentActivity}
              </h3>
              {activities.length > 0 ? (
                <div className="mt-3 space-y-3">
                  {activities.map((activity) => (
                    <div
                      key={activity.id}
                      className="flex items-start gap-2.5 text-sm"
                    >
                      <Avatar
                        src={activity.avatar_url}
                        name={activity.username}
                        size="xs"
                      />
                      <div className="min-w-0">
                        <Link
                          href={activity.link}
                          className="line-clamp-2 text-dark-text/80 hover:text-terracotta transition-colors leading-snug"
                        >
                          {activity.type === "new_thread" && (
                            <ActivityIcon type="thread" />
                          )}
                          {activity.type === "new_reply" && (
                            <ActivityIcon type="reply" />
                          )}
                          {activity.type === "new_member" && (
                            <ActivityIcon type="member" />
                          )}
                          {activityText(activity, t)}
                        </Link>
                        <p className="text-xs text-dark-text/30 mt-0.5">
                          {formatRelativeTime(activity.created_at, locale)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-base text-dark-text/40">
                  {t.home.noActivity}
                </p>
              )}
            </div>

            {/* 4. Social Sidebar */}
            <div className="mt-4">
              <SocialSidebar />
            </div>
          </aside>
        </div>
        </div>
      </div>
    </>
  );
}

function activityText(activity: ActivityItem, t: Messages): string {
  const user = activity.username || t.home.someone;
  if (activity.type === "new_member") {
    return fmt(t.home.activityJoined, { user });
  }
  const title = activity.thread_title ?? t.home.aThread;
  if (activity.type === "new_reply") {
    return fmt(t.home.activityReplied, { user, title });
  }
  const category = activity.category_slug
    ? categoryName(
        { slug: activity.category_slug, name: activity.category_name ?? "" },
        t
      )
    : t.home.aCategory;
  return fmt(t.home.activityStarted, { user, title, category });
}

function StatBox({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="text-xl font-bold text-tuscan-brown sm:text-2xl">{value}</p>
      <p className="text-xs text-dark-text/40 sm:text-sm">{label}</p>
    </div>
  );
}

function ActivityIcon({ type }: { type: "thread" | "reply" | "member" }) {
  const icons = {
    thread: "\u{1F4DD} ",
    reply: "\u{1F4AC} ",
    member: "\u{1F44B} ",
  };
  return <span className="mr-0.5">{icons[type]}</span>;
}
