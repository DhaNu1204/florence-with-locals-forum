"use client";

import { useEffect } from "react";
import Link from "@/components/ui/LocaleLink";
import * as Sentry from "@sentry/nextjs";
import { Button } from "@/components/ui/Button";
import { useI18n } from "@/lib/i18n/I18nProvider";

interface ErrorProps {
  error: Error;
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorProps) {
  const { t } = useI18n();
  useEffect(() => {
    Sentry.captureException(error);
  }, [error]);
  return (
    <div className="mx-auto max-w-2xl px-4 py-20 text-center">
      <p className="text-5xl">&#x26A0;&#xFE0F;</p>
      <h1 className="mt-6 font-heading text-3xl font-bold text-tuscan-brown">
        {t.errors.errorTitle}
      </h1>
      <p className="mt-3 text-dark-text/60">
        {t.errors.errorText}
      </p>

      <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
        <Button onClick={reset}>{t.errors.tryAgain}</Button>
        <Link href="/">
          <Button variant="secondary">{t.errors.goHome}</Button>
        </Link>
      </div>
    </div>
  );
}
