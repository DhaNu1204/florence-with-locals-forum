import { notFound, redirect } from "next/navigation";
import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { EditThreadForm } from "./EditThreadForm";
import { getI18n, getLocale } from "@/lib/i18n/server";
import { localizePath } from "@/lib/i18n/config";

export function generateMetadata(): Metadata {
  const { t } = getI18n();
  return {
    title: t.threadForm.editThread,
    robots: { index: false, follow: false },
  };
}

interface EditThreadPageProps {
  params: { slug: string };
}

export default async function EditThreadPage({ params }: EditThreadPageProps) {
  const supabase = createClient();

  const { data: thread } = await supabase
    .from("threads")
    .select("id, title, slug, content, author_id")
    .eq("slug", params.slug)
    .single();

  if (!thread) notFound();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect(
      `${localizePath("/auth/login", getLocale())}?redirectTo=${encodeURIComponent(
        localizePath(`/t/${thread.slug}/edit`, getLocale())
      )}`
    );
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .single();

  const isAuthor = thread.author_id === user.id;
  const isMod = profile?.role === "admin" || profile?.role === "moderator";

  if (!isAuthor && !isMod) {
    redirect(localizePath(`/t/${thread.slug}`, getLocale()));
  }

  return (
    <EditThreadForm
      threadId={thread.id}
      threadSlug={thread.slug}
      initialTitle={thread.title}
      initialContent={thread.content}
    />
  );
}
