import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Locale } from "@/lib/i18n";

const locales: Locale[] = ["fr", "en"];

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const isFr = params.locale === "fr";
  return {
    title: isFr ? "Ressources gratuites | Marcellin" : "Free Resources | Marcellin",
    description: isFr
      ? "Templates, workflows n8n, guides et ressources pratiques. Téléchargement gratuit."
      : "Templates, n8n workflows, guides and practical resources. Free download.",
    robots: { index: true, follow: true },
  };
}

async function getPublicResources() {
  try {
    const { findPublicResources } = await import(
      "@/features/resources/repositories/resource.repository"
    );
    return findPublicResources({ pageSize: 24 });
  } catch {
    return { items: [], total: 0 };
  }
}

export default async function ResourcesPage({
  params,
}: {
  params: { locale: string };
}) {
  if (!locales.includes(params.locale as Locale)) notFound();
  const locale = params.locale as Locale;
  const isFr = locale === "fr";

  const { items: resources } = await getPublicResources();

  return (
    <div className="min-h-screen bg-ivory">
      <div className="max-w-content mx-auto px-6 py-16">
        <div className="mb-12">
          <p className="text-xs font-semibold text-terracotta uppercase tracking-widest mb-3">
            {isFr ? "Ressources gratuites" : "Free resources"}
          </p>
          <h1 className="font-heading text-4xl font-bold text-forest-dark mb-4">
            {isFr ? "Ressources" : "Resources"}
          </h1>
          <p className="text-forest-dark/70 max-w-2xl leading-relaxed">
            {isFr
              ? "Templates, workflows, guides pratiques et outils prêts à l'emploi. Tout est gratuit."
              : "Templates, workflows, practical guides and ready-to-use tools. All free."}
          </p>
        </div>

        {resources.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-forest-dark/40 text-sm">
              {isFr
                ? "Aucune ressource disponible pour le moment. Revenez bientôt."
                : "No resources available yet. Check back soon."}
            </p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {resources.map((resource) => (
              <Link
                key={resource.id}
                href={`/${locale}/resources/${resource.slug}`}
                className="group bg-white rounded-xl border border-forest-dark/10 p-6 hover:border-forest/40 hover:shadow-md transition-all"
              >
                {resource.coverImageUrl && (
                  <div className="mb-4 aspect-video overflow-hidden rounded-lg bg-forest-dark/5">
                    <img
                      src={resource.coverImageUrl}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-semibold text-terracotta uppercase tracking-widest">
                    {resource.type.replace("_", " ")}
                  </span>
                  {resource.category && (
                    <>
                      <span className="text-forest-dark/20">·</span>
                      <span className="text-xs text-forest-dark/50">{resource.category.name}</span>
                    </>
                  )}
                </div>
                <h2 className="font-heading font-semibold text-forest-dark mb-2 group-hover:text-forest transition-colors">
                  {resource.title}
                </h2>
                {resource.shortDescription && (
                  <p className="text-sm text-forest-dark/60 leading-relaxed line-clamp-3">
                    {resource.shortDescription}
                  </p>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
