import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import type { Locale } from "@/lib/i18n";

const locales: Locale[] = ["fr", "en"];

export async function generateStaticParams() {
  try {
    const { findPublicResources } = await import(
      "@/features/resources/repositories/resource.repository"
    );
    const { items } = await findPublicResources({ pageSize: 100 });
    return locales.flatMap((locale) =>
      items.map((r) => ({ locale, slug: r.slug }))
    );
  } catch {
    return [];
  }
}

export async function generateMetadata({
  params,
}: {
  params: { locale: string; slug: string };
}): Promise<Metadata> {
  try {
    const { findResourceBySlug } = await import(
      "@/features/resources/repositories/resource.repository"
    );
    const resource = await findResourceBySlug(params.slug);
    if (!resource) return {};
    return {
      title: resource.seoTitle ?? resource.title,
      description: resource.seoDescription ?? resource.shortDescription ?? undefined,
      robots:
        resource.visibility === "UNLISTED"
          ? { index: false, follow: false }
          : { index: true, follow: true },
    };
  } catch {
    return {};
  }
}

export default async function ResourcePage({
  params,
}: {
  params: { locale: string; slug: string };
}) {
  if (!locales.includes(params.locale as Locale)) notFound();
  const locale = params.locale as Locale;
  const isFr = locale === "fr";

  let resource = null;
  try {
    const { findResourceBySlug } = await import(
      "@/features/resources/repositories/resource.repository"
    );
    resource = await findResourceBySlug(params.slug);
  } catch {
    notFound();
  }

  if (!resource) notFound();

  // Private resources are not accessible without authentication
  if (resource.visibility === "PRIVATE") notFound();
  if (resource.status !== "PUBLISHED") notFound();

  const hasFile = resource.files.length > 0;
  const hasExternalUrl = !!resource.externalUrl;

  return (
    <div className="min-h-screen bg-ivory">
      <div className="max-w-content mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-forest-dark/50 mb-8">
          <Link href={`/${locale}`} className="hover:text-forest transition-colors">
            {isFr ? "Accueil" : "Home"}
          </Link>
          <span>/</span>
          <Link href={`/${locale}/resources`} className="hover:text-forest transition-colors">
            {isFr ? "Ressources" : "Resources"}
          </Link>
          <span>/</span>
          <span className="text-forest-dark/70 truncate max-w-[200px]">{resource.title}</span>
        </nav>

        <div className="grid lg:grid-cols-[1fr_320px] gap-10">
          {/* Main */}
          <article>
            <div className="mb-6">
              <span className="text-xs font-semibold text-terracotta uppercase tracking-widest">
                {resource.type.replace("_", " ")}
              </span>
              {resource.category && (
                <span className="text-forest-dark/40 mx-2">·</span>
              )}
              {resource.category && (
                <span className="text-xs text-forest-dark/50">{resource.category.name}</span>
              )}
            </div>

            <h1 className="font-heading text-3xl font-bold text-forest-dark mb-4">
              {resource.title}
            </h1>

            {resource.shortDescription && (
              <p className="text-forest-dark/70 leading-relaxed mb-8 text-lg">
                {resource.shortDescription}
              </p>
            )}

            {resource.content && (
              <div
                className="prose prose-sm max-w-none text-forest-dark/80"
                dangerouslySetInnerHTML={{ __html: resource.content }}
              />
            )}
          </article>

          {/* Sidebar */}
          <aside className="space-y-5">
            {/* Download / access CTA */}
            {(hasFile || hasExternalUrl) && (
              <div className="bg-forest-dark text-ivory rounded-xl p-5">
                <h2 className="font-heading font-semibold text-sm mb-3">
                  {isFr ? "Accéder à la ressource" : "Access resource"}
                </h2>
                {hasFile && (
                  <a
                    href={`/api/resources/${resource.id}/download`}
                    className="inline-flex w-full items-center justify-center bg-terracotta text-ivory text-sm font-medium px-4 py-2.5 rounded hover:bg-terracotta-dark transition-colors"
                  >
                    {isFr ? "⬇ Télécharger" : "⬇ Download"}
                  </a>
                )}
                {hasExternalUrl && (
                  <a
                    href={resource.externalUrl!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full items-center justify-center border border-ivory/30 text-ivory/80 text-sm font-medium px-4 py-2.5 rounded hover:border-ivory/60 hover:text-ivory transition-colors mt-2"
                  >
                    {isFr ? "→ Ouvrir le lien" : "→ Open link"}
                  </a>
                )}
              </div>
            )}

            {/* Contact CTA */}
            <div className="bg-white rounded-xl border border-forest-dark/10 p-5">
              <p className="font-heading font-semibold text-sm text-forest-dark mb-2">
                {isFr ? "Besoin d'aide pour l'implémenter ?" : "Need help implementing it?"}
              </p>
              <p className="text-xs text-forest-dark/60 mb-4">
                {isFr
                  ? "Je peux vous accompagner dans la mise en place."
                  : "I can help you set it up."}
              </p>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center text-sm font-medium text-forest hover:text-forest-dark transition-colors underline underline-offset-2"
              >
                {isFr ? "Me contacter" : "Contact me"}
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
