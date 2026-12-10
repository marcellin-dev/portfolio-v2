import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "@/features/free-tools/registry";
import { getAllTools } from "@/features/free-tools/registry/registry";
import type { Locale } from "@/lib/i18n";

const locales: Locale[] = ["fr", "en"];

export async function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export function generateMetadata({ params }: { params: { locale: string } }): Metadata {
  const isFr = params.locale === "fr";
  return {
    title: isFr ? "Outils gratuits | Marcellin" : "Free Tools | Marcellin",
    description: isFr
      ? "Calculateurs, diagnostics et outils interactifs pour évaluer votre ROI et votre maturité IA. Gratuit, sans inscription."
      : "Calculators, diagnostics and interactive tools to evaluate your ROI and AI maturity. Free, no signup.",
  };
}

export default function ToolsPage({ params }: { params: { locale: string } }) {
  if (!locales.includes(params.locale as Locale)) notFound();
  const locale = params.locale as Locale;
  const isFr = locale === "fr";

  const tools = getAllTools();

  return (
    <div className="min-h-screen bg-ivory">
      <div className="max-w-content mx-auto px-6 py-16">
        <div className="mb-12">
          <p className="text-xs font-semibold text-terracotta uppercase tracking-widest mb-3">
            {isFr ? "Ressources gratuites" : "Free resources"}
          </p>
          <h1 className="font-heading text-4xl font-bold text-forest-dark mb-4">
            {isFr ? "Outils gratuits" : "Free Tools"}
          </h1>
          <p className="text-forest-dark/70 max-w-2xl leading-relaxed">
            {isFr
              ? "Des outils interactifs pour évaluer, calculer et diagnostiquer. Aucune inscription requise. Résultats instantanés."
              : "Interactive tools to evaluate, calculate and diagnose. No registration required. Instant results."}
          </p>
        </div>

        {tools.length === 0 ? (
          <p className="text-forest-dark/50 text-sm">
            {isFr ? "Aucun outil disponible pour le moment." : "No tools available yet."}
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {tools.map((tool) => {
              const t = tool.translations[locale];
              return (
                <Link
                  key={tool.id}
                  href={`/${locale}/tools/${tool.slug}`}
                  className="group bg-white rounded-xl border border-forest-dark/10 p-6 hover:border-forest/40 hover:shadow-md transition-all"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <span className="text-2xl" aria-hidden="true">{tool.icon}</span>
                    <span className="text-xs font-semibold text-terracotta uppercase tracking-widest">
                      {tool.category}
                    </span>
                  </div>
                  <h2 className="font-heading font-semibold text-forest-dark mb-2 group-hover:text-forest transition-colors">
                    {t.name}
                  </h2>
                  <p className="text-sm text-forest-dark/60 leading-relaxed line-clamp-3">
                    {t.description}
                  </p>
                  <div className="mt-4 flex gap-2 flex-wrap">
                    {tool.tags.slice(0, 3).map((tag) => (
                      <span
                        key={tag}
                        className="text-xs bg-forest/5 text-forest-dark/60 px-2 py-0.5 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
