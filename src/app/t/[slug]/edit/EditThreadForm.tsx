"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { updateThread } from "@/app/actions/thread-actions";

const RichTextEditor = dynamic(
  () => import("@/components/editor/RichTextEditor").then((mod) => mod.RichTextEditor),
  {
    ssr: false,
    loading: () => (
      <div className="rounded-lg border border-light-stone p-4 min-h-[200px] flex items-center justify-center">
        <p className="text-dark-text/40 text-sm">Loading editor...</p>
      </div>
    ),
  }
);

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
  const router = useRouter();
  const [title, setTitle] = useState(initialTitle);
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Please enter a title for your thread.");
      return;
    }
    if (trimmedTitle.length > 200) {
      setError("Title must be 200 characters or less.");
      return;
    }

    const trimmedContent = content.trim();
    if (!trimmedContent || trimmedContent === "<p></p>") {
      setError("Please write some content for your thread.");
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
          Home
        </Link>
        <span className="mx-2">/</span>
        <Link href={`/t/${threadSlug}`} className="hover:text-terracotta transition-colors">
          Thread
        </Link>
        <span className="mx-2">/</span>
        <span className="text-dark-text/70">Edit</span>
      </nav>

      <h1 className="mb-6 font-heading text-2xl font-bold text-tuscan-brown sm:text-3xl">
        Edit Thread
      </h1>

      <form onSubmit={handleSubmit}>
        <div className="space-y-5 rounded-lg border border-light-stone bg-white p-5 sm:p-6">
          {error && (
            <div className="rounded-lg bg-red-50 px-4 py-3 text-base text-red-600">{error}</div>
          )}

          <Input
            label="Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What's your discussion about?"
            maxLength={200}
          />

          <div className="text-right text-sm text-dark-text/40">{title.length}/200</div>

          <div>
            <label className="mb-1.5 block text-base font-medium text-dark-text">Content</label>
            <RichTextEditor content={content} onChange={setContent} />
          </div>

          <div className="flex items-center justify-between pt-2">
            <Link
              href={`/t/${threadSlug}`}
              className="text-base text-dark-text/50 transition-colors hover:text-dark-text"
            >
              Cancel
            </Link>
            <Button type="submit" isLoading={isSubmitting}>
              Save Changes
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
