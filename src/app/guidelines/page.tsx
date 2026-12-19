import { Metadata } from "next";
import Link from "@/components/ui/LocaleLink";
import { getI18n, localizedAlternates } from "@/lib/i18n/server";

const sectionIcons = ["🤝", "🎯", "💬", "🚫", "🔒", "🚩", "📸", "🛡️", "📝"];

export function generateMetadata(): Metadata {
  const { t } = getI18n();
  return {
    title: t.guidelines.metaTitle,
    alternates: localizedAlternates("/guidelines"),
    description: t.guidelines.metaDescription,
    openGraph: {
      title: t.guidelines.ogTitle,
      description: t.guidelines.metaDescription,
    },
  };
}

export default function GuidelinesPage() {
  const { t } = getI18n();
  const guidelines = t.guidelines.sections.map((section, i) => ({
    ...section,
    icon: sectionIcons[i] ?? "•",
  }));
  return (
    <div className="min-h-screen bg-warm-cream">
      {/* Header */}
      <section className="border-b border-light-stone bg-white">
        <div className="mx-auto max-w-3xl px-4 py-12 text-center sm:px-6 lg:px-8">
          <h1 className="font-heading text-4xl font-bold text-tuscan-brown sm:text-5xl">
            {t.guidelines.title}
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-dark-text/60">
            {t.guidelines.intro}
          </p>
        </div>
      </section>

      {/* Guidelines */}
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="space-y-8">
          {guidelines.map((section, index) => (
            <div
              key={index}
              className="rounded-lg border border-light-stone bg-white p-6 sm:p-8"
            >
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-light-stone text-xl">
                  {section.icon}
                </span>
                <h2 className="font-heading text-xl font-bold text-tuscan-brown sm:text-2xl">
                  {index + 1}. {section.title}
                </h2>
              </div>
              <ul className="space-y-2.5 ml-1">
                {section.points.map((point, pointIndex) => (
                  <li
                    key={pointIndex}
                    className="flex items-start gap-2.5 text-base text-dark-text/80 leading-relaxed"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-terracotta/60" />
                    {point}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div className="mt-10 rounded-lg border border-terracotta/20 bg-terracotta/5 p-6 text-center">
          <p className="text-base text-dark-text/60 leading-relaxed">
            {t.guidelines.updated}
            <br />
            {t.guidelines.questions}{" "}
            <a
              href="mailto:community@florencewithlocals.com"
              className="font-medium text-terracotta hover:underline"
            >
              community@florencewithlocals.com
            </a>
          </p>
        </div>

        {/* Back link */}
        <div className="mt-6 text-center">
          <Link
            href="/"
            className="text-base font-medium text-terracotta hover:underline"
          >
            &larr; {t.guidelines.backToForum}
          </Link>
        </div>
      </div>
    </div>
  );
}
