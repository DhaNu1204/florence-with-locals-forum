"use client";

import NextLink from "next/link";
import { forwardRef, type ComponentProps } from "react";
import { useI18n } from "@/lib/i18n/I18nProvider";
import { localizePath } from "@/lib/i18n/config";

type Props = ComponentProps<typeof NextLink>;

/**
 * Drop-in replacement for next/link that keeps the visitor in their
 * language: internal string hrefs get the /es or /it prefix automatically.
 */
const LocaleLink = forwardRef<HTMLAnchorElement, Props>(function LocaleLink(
  { href, ...rest },
  ref
) {
  const { locale } = useI18n();
  const localized =
    typeof href === "string"
      ? localizePath(href, locale)
      : href.pathname
        ? { ...href, pathname: localizePath(href.pathname, locale) }
        : href;
  return <NextLink ref={ref} href={localized} {...rest} />;
});

export default LocaleLink;
