import type { Locale } from "@/lib/i18n";
import { getTranslations } from "@/lib/i18n";
import { projects } from "@/lib/content/projects";
import AnimateOnScroll from "@/components/shared/AnimateOnScroll";
import ProjectFilter from "@/components/realisations/ProjectFilter";

export function generateMetadata({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  return {
    title:
      locale === "fr"
        ? "Réalisations — Marcellin Fougang Lele"
        : "Projects — Marcellin Fougang Lele",
    description:
      locale === "fr"
        ? "Projets réalisés en ingénierie logicielle fullstack, IA appliquée, fintech et outils métier."
        : "Completed projects in fullstack software engineering, applied AI, fintech, and business tools.",
  };
}

export default function RealisationsPage({ params }: { params: { locale: string } }) {
  const locale = params.locale as Locale;
  const tr = getTranslations(locale);
  const t = tr.realisation;

  return (
    <div className="max-w-content mx-auto px-6 py-16">
      <AnimateOnScroll className="mb-16">
        <p className="text-terracotta text-xs font-semibold uppercase tracking-widest mb-4">
          {locale === "fr" ? "Réalisations" : "Projects"}
        </p>
        <h1 className="font-heading font-black text-hero-sm text-forest-dark mb-4">
          {t.pageTitle}
        </h1>
        <p className="text-forest-dark/60 text-lg max-w-xl">{t.pageIntro}</p>
      </AnimateOnScroll>

      <ProjectFilter
        projects={projects}
        locale={locale}
        labels={{ all: t.filterAll, viewProject: tr.projects.viewProject }}
      />
    </div>
  );
}
