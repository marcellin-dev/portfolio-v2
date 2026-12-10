import type { Locale } from "@/lib/i18n";
import { getTranslations } from "@/lib/i18n";
import { getArticleBySlug, getPublishedArticles, formatDate } from "@/lib/content/articles";
import Link from "next/link";
import { notFound } from "next/navigation";
import AnimateOnScroll from "@/components/shared/AnimateOnScroll";
import PmeArticle from "@/content/articles/pme-agent-ia-ou-automatisation";
import WhatsappArticle from "@/content/articles/whatsapp-nestjs-tool-calling";
import DockerArticle from "@/content/articles/deployer-nodejs-docker-cicd";
import type { ArticleCategory } from "@/lib/content/articles";

const staticComponents: Record<string, React.ComponentType> = {
  "pme-agent-ia-ou-automatisation": PmeArticle,
  "whatsapp-nestjs-tool-calling": WhatsappArticle,
  "deployer-nodejs-docker-cicd": DockerArticle,
};

async function getDbArticle(slug: string) {
  try {
    const { findArticleBySlug } = await import(
      "@/features/articles/repositories/article.repository"
    );
    return await findArticleBySlug(slug);
  } catch {
    return null;
  }
}

export async function generateStaticParams() {
  return getPublishedArticles().flatMap((a) => [
    { locale: "fr", slug: a.slug },
    { locale: "en", slug: a.slug },
  ]);
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const staticArticle = getArticleBySlug(params.slug);
  if (staticArticle && !staticArticle.draft) {
    return {
      title: `${staticArticle.title.fr} — Marcellin Fougang Lele`,
      description: staticArticle.description.fr,
      openGraph: {
        title: staticArticle.title.fr,
        description: staticArticle.description.fr,
        type: "article",
        publishedTime: staticArticle.date,
      },
    };
  }

  const dbArticle = await getDbArticle(params.slug);
  if (dbArticle && !dbArticle.draft) {
    return {
      title: `${dbArticle.title} — Marcellin Fougang Lele`,
      description: dbArticle.description,
      openGraph: {
        title: dbArticle.title,
        description: dbArticle.description,
        type: "article",
        publishedTime: dbArticle.publishedAt?.toISOString(),
      },
    };
  }

  return {};
}

export default async function ArticlePage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  const locale = params.locale as Locale;
  const t = getTranslations(locale).blog;

  // Try static first
  const staticArticle = getArticleBySlug(params.slug);
  if (staticArticle && !staticArticle.draft) {
    const ArticleContent = staticComponents[params.slug];
    if (!ArticleContent) notFound();

    return (
      <ArticleLayout
        locale={locale}
        title={staticArticle.title.fr ?? ""}
        description={staticArticle.description.fr ?? ""}
        category={staticArticle.category}
        date={staticArticle.date}
        readingTime={staticArticle.readingTime}
        isLocaleOnly={staticArticle.locale === "fr"}
        t={t}
        relatedProjects={staticArticle.relatedProjects}
      >
        <ArticleContent />
      </ArticleLayout>
    );
  }

  // Try DB
  const dbArticle = await getDbArticle(params.slug);
  if (!dbArticle || dbArticle.draft) notFound();

  return (
    <ArticleLayout
      locale={locale}
      title={dbArticle.title}
      description={dbArticle.description}
      category={dbArticle.category as ArticleCategory}
      date={(dbArticle.publishedAt ?? dbArticle.createdAt).toISOString().slice(0, 10)}
      readingTime={dbArticle.readingTime}
      isLocaleOnly={false}
      t={t}
    >
      <div
        className="prose prose-lg max-w-none prose-headings:font-heading prose-headings:font-bold prose-headings:text-forest-dark prose-p:text-forest-dark/80 prose-a:text-forest prose-code:text-terracotta prose-pre:bg-forest-dark prose-blockquote:border-terracotta"
        dangerouslySetInnerHTML={{ __html: dbArticle.content }}
      />
    </ArticleLayout>
  );
}

function ArticleLayout({
  locale,
  title,
  description,
  category,
  date,
  readingTime,
  isLocaleOnly,
  t,
  relatedProjects,
  children,
}: {
  locale: Locale;
  title: string;
  description: string;
  category: ArticleCategory;
  date: string;
  readingTime: number;
  isLocaleOnly: boolean;
  t: ReturnType<typeof getTranslations>["blog"];
  relatedProjects?: string[];
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-[800px] mx-auto px-6 py-16">
      <Link
        href={`/${locale}/blog`}
        className="inline-flex items-center gap-2 text-sm text-forest-dark/60 hover:text-forest transition-colors mb-12"
      >
        ← {locale === "fr" ? "Tous les articles" : "All articles"}
      </Link>

      <AnimateOnScroll>
        <div className="border-t-2 border-terracotta pt-6 mb-8">
          <span className="text-xs font-semibold text-terracotta uppercase tracking-wider block mb-4">
            {t.categories[category]}
          </span>
          <h1 className="font-heading font-black text-hero-sm text-forest-dark mb-4 leading-tight">
            {title}
          </h1>
          <p className="text-xl text-forest-dark/60 leading-relaxed mb-6">{description}</p>
          <div className="flex items-center gap-6 text-sm text-forest-dark/40 flex-wrap">
            <span>Marcellin Fougang Lele</span>
            <time dateTime={date}>{formatDate(date, locale)}</time>
            <span>
              {readingTime} {locale === "fr" ? "min de lecture" : "min read"}
            </span>
          </div>
          {isLocaleOnly && locale === "en" && (
            <p className="mt-4 text-sm text-forest-dark/50 italic border-l-2 border-terracotta/40 pl-4">
              {t.langNote}
            </p>
          )}
        </div>
      </AnimateOnScroll>

      <AnimateOnScroll delay={0.1}>{children}</AnimateOnScroll>

      <div className="mt-16 pt-8 border-t border-forest-dark/10">
        <p className="font-heading font-bold text-xl text-forest-dark mb-4">
          {locale === "fr" ? "Un projet à réaliser ?" : "A project in mind?"}
        </p>
        <p className="text-forest-dark/60 mb-6">
          {locale === "fr"
            ? "Je suis disponible pour des missions de développement et d'automatisation."
            : "I'm available for development and automation assignments."}
        </p>
        <Link
          href={`/${locale}/contact`}
          className="inline-flex items-center gap-2 bg-forest text-ivory font-semibold px-6 py-3 rounded hover:bg-forest-light transition-colors"
        >
          {locale === "fr" ? "Me contacter" : "Contact me"} →
        </Link>
      </div>

      {relatedProjects && relatedProjects.length > 0 && (
        <div className="mt-10 pt-8 border-t border-forest-dark/10">
          <p className="text-sm font-semibold text-forest-dark/40 uppercase tracking-wider mb-4">
            {locale === "fr" ? "Projet associé" : "Related project"}
          </p>
          <div className="flex flex-wrap gap-3">
            {relatedProjects.map((slug) => (
              <Link
                key={slug}
                href={`/${locale}/realisations/${slug}`}
                className="text-sm font-medium border border-forest text-forest px-4 py-2 rounded hover:bg-forest hover:text-ivory transition-colors"
              >
                {slug.replace(/-/g, " ")} →
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
