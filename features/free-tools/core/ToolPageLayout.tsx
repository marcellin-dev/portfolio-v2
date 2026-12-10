import type { ReactNode } from "react";
import type { ToolDefinition } from "../types";
import Link from "next/link";

interface Props {
  tool: ToolDefinition;
  locale: "fr" | "en";
  children: ReactNode;
  otherTools?: ToolDefinition[];
}

export default function ToolPageLayout({ tool, locale, children, otherTools = [] }: Props) {
  const t = tool.translations[locale];

  return (
    <div className="min-h-screen bg-ivory">
      <div className="max-w-content mx-auto px-6 py-12">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-xs text-forest-dark/50 mb-8">
          <Link href={`/${locale}`} className="hover:text-forest transition-colors">
            {locale === "fr" ? "Accueil" : "Home"}
          </Link>
          <span>/</span>
          <Link href={`/${locale}/tools`} className="hover:text-forest transition-colors">
            {locale === "fr" ? "Outils gratuits" : "Free tools"}
          </Link>
          <span>/</span>
          <span className="text-forest-dark/70">{t.name}</span>
        </nav>

        <div className="grid lg:grid-cols-[1fr_320px] gap-10">
          {/* Main column */}
          <div>
            {/* Header */}
            <div className="mb-8">
              <div className="flex items-center gap-3 mb-3">
                <span className="text-2xl" aria-hidden="true">{tool.icon}</span>
                <span className="text-xs font-semibold text-terracotta uppercase tracking-widest">
                  {tool.category}
                </span>
              </div>
              <h1 className="font-heading text-3xl font-bold text-forest-dark mb-3">
                {t.name}
              </h1>
              <p className="text-forest-dark/70 leading-relaxed max-w-2xl">
                {t.longDescription ?? t.description}
              </p>
            </div>

            {/* Tool interactive area */}
            <div className="bg-white rounded-xl border border-forest-dark/10 p-6 shadow-sm">
              {children}
            </div>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            {/* How it works */}
            <div className="bg-white rounded-xl border border-forest-dark/10 p-5">
              <h2 className="font-heading font-semibold text-sm text-forest-dark mb-3">
                {locale === "fr" ? "Comment ça fonctionne" : "How it works"}
              </h2>
              <ul className="space-y-2 text-sm text-forest-dark/70">
                {(locale === "fr"
                  ? [
                      "Remplissez les paramètres",
                      "Obtenez des résultats instantanés",
                      "Analysez et exportez",
                    ]
                  : [
                      "Fill in the parameters",
                      "Get instant results",
                      "Analyze and export",
                    ]
                ).map((step, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="text-terracotta font-bold shrink-0">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ul>
            </div>

            {/* CTA */}
            <div className="bg-forest-dark text-ivory rounded-xl p-5">
              <p className="font-heading font-semibold text-sm mb-2">
                {locale === "fr"
                  ? "Besoin d'un accompagnement ?"
                  : "Need guidance?"}
              </p>
              <p className="text-xs text-ivory/70 mb-4">
                {locale === "fr"
                  ? "Discutons de votre projet d'automatisation ou de votre stratégie IA."
                  : "Let's discuss your automation project or AI strategy."}
              </p>
              <Link
                href={`/${locale}/contact`}
                className="inline-flex items-center text-sm font-medium bg-terracotta text-ivory px-4 py-2 rounded hover:bg-terracotta-dark transition-colors"
              >
                {locale === "fr" ? "Me contacter" : "Contact me"}
              </Link>
            </div>

            {/* Other tools */}
            {otherTools.length > 0 && (
              <div className="bg-white rounded-xl border border-forest-dark/10 p-5">
                <h2 className="font-heading font-semibold text-sm text-forest-dark mb-3">
                  {locale === "fr" ? "Autres outils" : "Other tools"}
                </h2>
                <ul className="space-y-2">
                  {otherTools.map((t_) => (
                    <li key={t_.id}>
                      <Link
                        href={`/${locale}/tools/${t_.slug}`}
                        className="flex items-center gap-2 text-sm text-forest-dark/70 hover:text-forest transition-colors"
                      >
                        <span>{t_.icon}</span>
                        {t_.translations[locale].name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      </div>
    </div>
  );
}
