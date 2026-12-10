import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "@/features/free-tools/registry";
import { getToolBySlug, getAllTools } from "@/features/free-tools/registry/registry";
import ToolPageLayout from "@/features/free-tools/core/ToolPageLayout";
import type { Locale } from "@/lib/i18n";

const locales: Locale[] = ["fr", "en"];

export async function generateStaticParams() {
  const tools = getAllTools();
  return locales.flatMap((locale) =>
    tools.map((tool) => ({ locale, slug: tool.slug }))
  );
}

export function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Metadata {
  const locale = params.locale as Locale;
  const tool = getToolBySlug(params.slug);
  if (!tool) return {};

  const t = tool.translations[locale] ?? tool.translations.fr;
  return {
    title: t.seoTitle ?? t.name,
    description: t.seoDescription ?? t.description,
    openGraph: {
      title: t.seoTitle ?? t.name,
      description: t.seoDescription ?? t.description,
    },
  };
}

export default function ToolPage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  if (!locales.includes(params.locale as Locale)) notFound();

  const locale = params.locale as Locale;
  const tool = getToolBySlug(params.slug);
  if (!tool) notFound();

  const otherTools = getAllTools().filter((t) => t.id !== tool.id).slice(0, 3);
  const ToolComponent = tool.component;

  return (
    <ToolPageLayout tool={tool} locale={locale} otherTools={otherTools}>
      <ToolComponent locale={locale} />
    </ToolPageLayout>
  );
}
