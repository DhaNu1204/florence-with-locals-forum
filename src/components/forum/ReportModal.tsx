"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import { reportContent } from "@/app/actions/admin-actions";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { fmt } from "@/lib/i18n/config";

interface ReportModalProps {
  contentType: "thread" | "post" | "photo" | "profile";
  contentId: string;
  trigger?: React.ReactNode;
}

export function ReportModal({ contentType, contentId, trigger }: ReportModalProps) {
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleSubmit = async () => {
    setSubmitting(true);
    setMessage(null);

    const result = await reportContent(contentType, contentId, reason);
    if (result.error) {
      setMessage({ type: "error", text: result.error });
    } else {
      setMessage({ type: "success", text: t.report.submitted });
      setReason("");
      setTimeout(() => setIsOpen(false), 2000);
    }
    setSubmitting(false);
  };

  return (
    <>
      {trigger ? (
        <span onClick={() => setIsOpen(true)} className="cursor-pointer">
          {trigger}
        </span>
      ) : (
        <button
          onClick={() => setIsOpen(true)}
          className="text-sm text-dark-text/30 transition-colors hover:text-red-500"
        >
          {t.report.report}
        </button>
      )}

      <Modal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false);
          setMessage(null);
          setReason("");
        }}
        title={t.report.title}
      >
        <div className="space-y-4">
          <p className="text-base text-dark-text/70">
            {fmt(t.report.intro, { type: t.report.types[contentType] })}
          </p>

          <div>
            <label className="mb-1 block text-sm font-medium text-dark-text/50">
              {t.report.reason}
            </label>
            <div className="mb-3 flex flex-wrap gap-2">
              {[
                t.report.presets.spam,
                t.report.presets.harassment,
                t.report.presets.inappropriate,
                t.report.presets.misinformation,
              ].map(
                (preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() =>
                      setReason((r) => (r ? `${r}. ${preset}` : preset))
                    }
                    className="rounded-full border border-light-stone px-3.5 py-1.5 text-sm text-dark-text/60 transition-colors hover:bg-light-stone"
                  >
                    {preset}
                  </button>
                )
              )}
            </div>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t.report.placeholder}
              rows={3}
              className="w-full rounded-lg border border-light-stone px-3.5 py-2.5 text-base text-dark-text placeholder-dark-text/40 focus:border-terracotta/30 focus:outline-none focus:ring-1 focus:ring-terracotta/20"
            />
          </div>

          {message && (
            <p
              className={`text-sm ${
                message.type === "error" ? "text-red-600" : "text-olive-green"
              }`}
            >
              {message.text}
            </p>
          )}

          <div className="flex justify-end gap-3">
            <Button
              variant="ghost"
              onClick={() => {
                setIsOpen(false);
                setMessage(null);
                setReason("");
              }}
            >
              {t.common.cancel}
            </Button>
            <Button
              variant="danger"
              onClick={handleSubmit}
              isLoading={submitting}
              disabled={reason.trim().length < 10}
            >
              {t.report.submit}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
}
