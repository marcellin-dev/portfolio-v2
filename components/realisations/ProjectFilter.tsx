"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Project, ProjectCategory } from "@/lib/content/projects";
import { getCategoryLabel } from "@/lib/content/projects";
import type { Locale } from "@/lib/i18n";
import freemopayImg from "@/public/freemopayimg.png";
import kamixImg from "@/public/investorappimg.png";
import lemlistImg from "@/public/lemlist-logo.png";
import avomarkImg from "@/public/avomarkimg.png";

const imagesByKey: Record<string, React.ComponentProps<typeof Image>["src"]> = {
  freemopay: freemopayImg,
  kamix: kamixImg,
  lemlist: lemlistImg,
  avomark: avomarkImg,
};

// Display order for category filter pills
const FILTER_ORDER: ProjectCategory[] = ["ai", "fintech", "mobile", "web", "enterprise"];

interface Props {
  projects: Project[];
  locale: Locale;
  labels: { all: string; viewProject: string };
}

export default function ProjectFilter({ projects, locale, labels }: Props) {
  const [active, setActive] = useState<ProjectCategory | null>(null);

  const filtered = active
    ? projects.filter((p) => p.categories.includes(active))
    : projects;

  // Only show categories that have at least one project
  const availableCategories = FILTER_ORDER.filter((cat) =>
    projects.some((p) => p.categories.includes(cat))
  );

  return (
    <>
      {/* Filter pills */}
      <div className="flex flex-wrap gap-2 mb-10" role="group" aria-label={labels.all}>
        <button
          onClick={() => setActive(null)}
          aria-pressed={active === null}
          className={`text-sm font-medium px-4 py-1.5 rounded-full border transition-colors ${
            active === null
              ? "bg-forest text-ivory border-forest"
              : "border-forest-dark/20 text-forest-dark/60 hover:border-forest hover:text-forest"
          }`}
        >
          {labels.all}
        </button>
        {availableCategories.map((cat) => (
          <button
            key={cat}
            onClick={() => setActive(active === cat ? null : cat)}
            aria-pressed={active === cat}
            className={`text-sm font-medium px-4 py-1.5 rounded-full border transition-colors ${
              active === cat
                ? "bg-forest text-ivory border-forest"
                : "border-forest-dark/20 text-forest-dark/60 hover:border-forest hover:text-forest"
            }`}
          >
            {getCategoryLabel(cat, locale)}
          </button>
        ))}
      </div>

      {/* Project list */}
      <div className="space-y-6">
        {filtered.map((project) => (
          <Link
            key={project.slug}
            href={`/${locale}/realisations/${project.slug}`}
            className="group flex gap-6 items-start border border-forest-dark/10 rounded-xl p-6 hover:border-forest/40 hover:bg-forest/[0.03] transition-all"
          >
            {/* Thumbnail */}
            <div className="shrink-0 w-20 h-16 rounded-lg overflow-hidden bg-forest/[0.08] flex items-center justify-center">
              {project.imageKey && imagesByKey[project.imageKey] ? (
                <Image
                  src={imagesByKey[project.imageKey]}
                  alt={project.title[locale]}
                  width={80}
                  height={64}
                  className="object-cover w-full h-full"
                />
              ) : (
                <span className="text-xs text-forest-dark/30 font-mono">—</span>
              )}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-terracotta uppercase tracking-wider mb-1">
                    {project.categories
                      .map((c) => getCategoryLabel(c, locale))
                      .join(" · ")}
                  </p>
                  <h2 className="font-heading font-bold text-xl text-forest-dark mt-0.5 mb-1 leading-snug">
                    {project.title[locale]}
                  </h2>
                  <p className="text-sm text-forest-dark/60 leading-relaxed line-clamp-2">
                    {project.summary[locale]}
                  </p>
                </div>
                <span className="text-forest font-medium text-sm whitespace-nowrap group-hover:translate-x-1 transition-transform shrink-0">
                  {labels.viewProject} →
                </span>
              </div>

              {project.technologies.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {project.technologies.slice(0, 5).map((tech) => (
                    <span
                      key={tech}
                      className="text-xs text-forest-dark/50 border border-forest-dark/15 px-2 py-0.5 rounded"
                    >
                      {tech}
                    </span>
                  ))}
                  {project.technologies.length > 5 && (
                    <span className="text-xs text-forest-dark/40">
                      +{project.technologies.length - 5}
                    </span>
                  )}
                </div>
              )}
            </div>
          </Link>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="text-forest-dark/40 text-sm text-center py-12">
          {locale === "fr" ? "Aucun projet dans cette catégorie." : "No projects in this category."}
        </p>
      )}
    </>
  );
}
