import { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { PhotoWithUploader } from "@/types";
import { GalleryClient } from "./GalleryClient";
import { getI18n, localizedAlternates } from "@/lib/i18n/server";

export function generateMetadata(): Metadata {
  const { t } = getI18n();
  return {
    title: t.gallery.metaTitle,
    description: t.gallery.metaDescription,
    alternates: localizedAlternates("/gallery"),
  };
}

export default async function GalleryPage() {
  const supabase = createClient();

  const { data } = await supabase
    .from("photos")
    .select(
      `
      *,
      uploader:profiles!photos_uploader_id_fkey(id, username, avatar_url)
    `
    )
    .order("created_at", { ascending: false })
    .range(0, 23);

  const initialPhotos = (data || []) as unknown as PhotoWithUploader[];
  const { t } = getI18n();

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-8">
        <h1 className="font-heading text-3xl font-bold text-dark-text">
          {t.gallery.title}
        </h1>
        <p className="mt-2 text-base text-dark-text/60">
          {t.gallery.subtitle}
        </p>
      </div>

      <GalleryClient initialPhotos={initialPhotos} />
    </div>
  );
}
