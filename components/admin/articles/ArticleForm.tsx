"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import ArticleEditor from "./ArticleEditor";
import { ARTICLE_CATEGORIES } from "@/features/articles/schemas";
import type { ArticleCategory } from "@/features/articles/schemas";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

const CATEGORY_LABELS: Record<ArticleCategory, string> = {
  ia: "IA & Automatisation",
  devops: "DevOps",
  metier: "Métier",
};

interface Props {
  initialData?: {
    id: string;
    title: string;
    slug: string;
    description: string;
    content: string;
    category: string;
    draft: boolean;
    readingTime: number;
  };
  action: (formData: FormData) => Promise<{ success: boolean; error?: string }>;
}

export default function ArticleForm({ initialData, action }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [slugManual, setSlugManual] = useState(!!initialData?.slug);
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [category, setCategory] = useState<ArticleCategory>(
    (initialData?.category as ArticleCategory) ?? "ia"
  );
  const [draft, setDraft] = useState(initialData?.draft ?? true);
  const [readingTime, setReadingTime] = useState(initialData?.readingTime ?? 5);
  const [error, setError] = useState<string | null>(null);

  function handleTitleChange(value: string) {
    setTitle(value);
    if (!slugManual) setSlug(slugify(value));
  }

  function handleSlugChange(value: string) {
    setSlug(value);
    setSlugManual(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    const formData = new FormData();
    formData.set("title", title);
    formData.set("slug", slug);
    formData.set("description", description);
    formData.set("content", content);
    formData.set("category", category);
    formData.set("draft", String(draft));
    formData.set("readingTime", String(readingTime));

    startTransition(async () => {
      const result = await action(formData);
      if (result.success) {
        router.push("/admin/articles");
        router.refresh();
      } else {
        setError(result.error ?? "Une erreur est survenue");
      }
    });
  }

  const FIELD = "block w-full border border-forest-dark/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-forest/30 bg-white";
  const LABEL = "block text-xs font-semibold text-forest-dark/60 uppercase tracking-wide mb-1.5";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-lg">
          {error}
        </div>
      )}

      {/* Title */}
      <div>
        <label className={LABEL}>Titre</label>
        <input
          type="text"
          value={title}
          onChange={(e) => handleTitleChange(e.target.value)}
          className={FIELD}
          placeholder="Mon article sur…"
          required
        />
      </div>

      {/* Slug */}
      <div>
        <label className={LABEL}>
          Slug
          {!slugManual && (
            <span className="ml-2 text-terracotta normal-case font-normal tracking-normal">
              généré automatiquement
            </span>
          )}
        </label>
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            className={`${FIELD} font-mono`}
            placeholder="mon-article"
            required
          />
          {slugManual && (
            <button
              type="button"
              onClick={() => { setSlugManual(false); setSlug(slugify(title)); }}
              className="text-xs text-forest-dark/50 hover:text-forest whitespace-nowrap"
            >
              Réinitialiser
            </button>
          )}
        </div>
        <p className="text-xs text-forest-dark/40 mt-1">
          URL : /fr/blog/<span className="text-forest">{slug || "…"}</span>
        </p>
      </div>

      {/* Description */}
      <div>
        <label className={LABEL}>Description (meta / résumé)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
          className={FIELD}
          placeholder="Un résumé court affiché sur la liste du blog et dans les métadonnées SEO."
          required
        />
      </div>

      {/* Category + Reading time */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className={LABEL}>Catégorie</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as ArticleCategory)}
            className={FIELD}
          >
            {ARTICLE_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {CATEGORY_LABELS[cat]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className={LABEL}>Temps de lecture (min)</label>
          <input
            type="number"
            value={readingTime}
            onChange={(e) => setReadingTime(Number(e.target.value))}
            min={1}
            max={120}
            className={FIELD}
          />
        </div>
      </div>

      {/* Content editor */}
      <div>
        <label className={LABEL}>Contenu</label>
        <ArticleEditor value={content} onChange={setContent} />
      </div>

      {/* Footer actions */}
      <div className="flex items-center justify-between pt-4 border-t border-forest-dark/10">
        <label className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={!draft}
            onChange={(e) => setDraft(!e.target.checked)}
            className="rounded border-forest-dark/30 text-forest focus:ring-forest/30"
          />
          <span className="text-sm font-medium text-forest-dark">Publier immédiatement</span>
        </label>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/articles")}
            className="text-sm text-forest-dark/60 hover:text-forest-dark px-4 py-2"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={isPending}
            className="bg-forest text-ivory text-sm font-semibold px-5 py-2 rounded-lg hover:bg-forest-light transition-colors disabled:opacity-60"
          >
            {isPending ? "Enregistrement…" : initialData ? "Mettre à jour" : "Créer l'article"}
          </button>
        </div>
      </div>
    </form>
  );
}
