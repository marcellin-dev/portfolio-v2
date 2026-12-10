import { z } from "zod";

export const ARTICLE_CATEGORIES = ["ia", "metier", "devops"] as const;
export type ArticleCategory = (typeof ARTICLE_CATEGORIES)[number];

export const ArticleSchema = z.object({
  title: z.string().min(1, "Titre requis").max(200),
  slug: z
    .string()
    .min(1, "Slug requis")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug invalide (minuscules, chiffres, tirets)"),
  description: z.string().min(1, "Description requise").max(500),
  content: z.string().min(1, "Contenu requis"),
  category: z.enum(ARTICLE_CATEGORIES),
  draft: z.boolean().default(true),
  readingTime: z.coerce.number().int().min(1).max(120).default(5),
});

export type ArticleFormData = z.infer<typeof ArticleSchema>;
