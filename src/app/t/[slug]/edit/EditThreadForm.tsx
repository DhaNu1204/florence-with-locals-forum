"use client";

import { useState } from "react";
import { useI18n, useLocaleRouter } from "@/lib/i18n/I18nProvider";
import Link from "@/components/ui/LocaleLink";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateThread } from "@/app/actions/thread-actions";

const RichTextEditor = dynamic(
  () => import("@/components/editor/RichTextEditor").then((mod) => mod.RichTextEditor),
  {
    ssr: false,
    loading: () => <EditorLoading />,
  }
);

function EditorLoading() {
  const { t } = useI18n();
  return (
    <div className="rounded-lg border border-light-stone p-4 min-h-[200px] flex items-center justify-center">
      <p className="text-dark-text/40 text-sm">{t.posts.loadingEditor}</p>
    </div>
  );
}

interface EditThreadFormProps {
  threadId: string;
  threadSlug: string;
  initialTitle: string;
  initialContent: string;
}

export function EditThreadForm({
  threadId,
  threadSlug,
  initialTitle,
  initialContent,
}: EditThreadFormProps) {
  const router = useLocaleRouter();
  const { t } = useI18n();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError(t.threadForm.titleRequired);
      return;
    }
    if (trimmedTitle.length > 200) {
      setError(t.threadForm.titleTooLong);
      return;
    }

    const trimmedContent = content.trim();
    if (!trimmedContent || trimmedContent === "<p></p>") {
      setError(t.threadForm.contentRequired);
      return;
    }

    setIsSubmitting(true);
    const result = await updateThread(threadId, trimmedTitle, trimmedContent);

    if (result.error) {
      setError(result.error);
      setIsSubmitting(false);
      return;
    }

    router.push(`/t/${threadSlug}`);
    router.refresh();
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 lg:px-8">
      <nav className="mb-4 text-sm text-dark-text/50">
        <Link href="/" className="hover:text-terracotta transition-colors">
          {t.nav.home}
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/t/${threadSlug}`} className="hover:text-terracotta transition-colors">
          {t.threadForm.thread}
        </Link>
        <span className="mx-2">/</span>
        <span className="text-dark-text/70">{t.common.edit}</span>
      </nav>

      <h1 className="mb-6 font-heading text-2xl font-bold text-tuscan-brown sm:text-3xl">
        {t.threadForm.editThread}
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="space-y-5 rounded-lg border border-light-stone bg-white p-5 sm:p-6">
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-base text-red-600">{error}</div>
          )}

          <Input
            label={t.threadForm.title}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={t.threadForm.titlePlaceholder}
            maxLength={200}
          />

          <div className="text-right text-sm text-dark-text/40">{title.length}/200</div>

          <div>
            <label className="mb-1.5 block text-base font-medium text-dark-text">{t.threadForm.content}</label>
            <RichTextEditor content={content} onChange={setContent} />
          </div>

          <div className="flex items-center justify-between pt-2">
            <Link
              href={`/t/${threadSlug}`}
              className="text-base text-dark-text/50 transition-colors hover:text-dark-text"
            >
              {t.common.cancel}
            </Link>
            <Button type="submit" isLoading={isSubmitting}>
              {t.threadForm.saveChanges}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
