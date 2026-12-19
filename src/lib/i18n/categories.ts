import type { Messages } from "./messages/en";

type CategoryLike = { slug: string; name: string; description?: string | null };

/** Translated category name, falling back to the name stored in the database. */
export function categoryName(cat: CategoryLike, t: Messages): string {
  return t.categoryNames[cat.slug]?.name ?? cat.name;
}

/** Translated category description, falling back to the database text. */
export function categoryDescription(cat: CategoryLike, t: Messages): string {
  return t.categoryNames[cat.slug]?.description ?? cat.description ?? "";
}
