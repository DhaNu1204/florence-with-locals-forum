import Link from "@/components/ui/LocaleLink";
import { formatRelativeTime } from "@/lib/utils/formatDate";
import { getI18n } from "@/lib/i18n/server";
import { fmt } from "@/lib/i18n/config";

interface LatestThread {
  title: string;
  slug: string;
  author_username: string;
  created_at: string;
}

interface CategoryCardProps {
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  color: string | null;
  threadCount: number;
  postCount: number;
  latestThread?: LatestThread | null;
}

export function CategoryCard({
  name,
  slug,
  description,
  icon,
  color,
  threadCount,
  postCount,
  latestThread,
}: CategoryCardProps) {
  const { locale, t } = getI18n();
  return (
    <Link
      href={`/c/${slug}`}
      className="group block w-full overflow-hidden rounded-lg border border-light-stone bg-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:shadow-md"
    >
      <div
        className="flex gap-3 p-4 sm:gap-4 sm:p-6 overflow-hidden"
        style={{ borderLeft: `4px solid ${color || "#5D4037"}` }}
      >
        {/* Icon */}
        <div className="shrink-0 text-2xl">{icon || "💬"}</div>

        {/* Content */}
        <div className="min-w-0 flex-1 overflow-hidden">
          <h3 className="truncate font-heading text-lg font-semibold text-tuscan-brown group-hover:text-terracotta transition-colors sm:text-xl">
            {name}
          </h3>
          {description && (
            <p className="mt-1 line-clamp-2 text-sm text-dark-text/60 sm:text-base">
              {description}
            </p>
          )}

          {/* Stats */}
          <div className="mt-3 flex items-center gap-4 text-sm text-dark-text/45">
            <span>{fmt(t.categoryCard.threads, { count: threadCount })}</span>
            <span>{fmt(t.categoryCard.posts, { count: postCount })}</span>
          </div>

          {/* Latest thread */}
          {latestThread && (
            <div className="mt-3 overflow-hidden border-t border-light-stone pt-2.5">
              <p className="truncate text-sm text-dark-text/70">
                <span className="font-medium">{latestThread.title}</span>
              </p>
              <p className="mt-0.5 truncate text-sm text-dark-text/40">
                {fmt(t.categoryCard.by, { name: latestThread.author_username })} &middot;{" "}
                {formatRelativeTime(latestThread.created_at, locale)}
              </p>
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
