import { z } from "zod";

export const CreateResourceSchema = z.object({
  slug: z
    .string()
    .min(2)
    .max(100)
    .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers and hyphens"),
  title: z.string().min(2).max(200),
  shortDescription: z.string().max(500).optional(),
  content: z.string().optional(),
  coverImageUrl: z.string().url().optional().or(z.literal("")),
  type: z.enum([
    "PDF", "DOCUMENT", "ZIP", "TEMPLATE", "WORKFLOW_N8N",
    "PROMPT", "JSON", "GITHUB_REPO", "EXTERNAL_LINK", "ARTICLE", "TEXT",
  ]),
  externalUrl: z.string().url().optional().or(z.literal("")),
  categoryId: z.string().optional(),
  language: z.string().default("fr"),
  version: z.string().default("1.0"),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]).default("DRAFT"),
  visibility: z.enum(["PUBLIC", "UNLISTED", "PRIVATE"]).default("PRIVATE"),
  featured: z.boolean().default(false),
  seoTitle: z.string().max(70).optional(),
  seoDescription: z.string().max(160).optional(),
  tagIds: z.array(z.string()).optional(),
});

export const UpdateResourceSchema = CreateResourceSchema.partial();

export type CreateResourceInput = z.infer<typeof CreateResourceSchema>;
export type UpdateResourceInput = z.infer<typeof UpdateResourceSchema>;
