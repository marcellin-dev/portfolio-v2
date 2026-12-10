"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/admin/auth";
import { ArticleSchema } from "./schemas";
import {
  createArticle,
  updateArticle,
  deleteArticle,
  slugExists,
} from "./repositories/article.repository";

type ActionResult = { success: true } | { success: false; error: string };

export async function createArticleAction(formData: FormData): Promise<ActionResult> {
  requireAdmin();

  const raw = {
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    content: formData.get("content"),
    category: formData.get("category"),
    draft: formData.get("draft") !== "false",
    readingTime: formData.get("readingTime"),
  };

  const parsed = ArticleSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const taken = await slugExists(parsed.data.slug);
  if (taken) return { success: false, error: "Ce slug est déjà utilisé" };

  try {
    await createArticle(parsed.data);
    revalidatePath("/fr/blog");
    revalidatePath("/en/blog");
    return { success: true };
  } catch {
    return { success: false, error: "Erreur lors de la création" };
  }
}

export async function updateArticleAction(id: string, formData: FormData): Promise<ActionResult> {
  requireAdmin();

  const raw = {
    title: formData.get("title"),
    slug: formData.get("slug"),
    description: formData.get("description"),
    content: formData.get("content"),
    category: formData.get("category"),
    draft: formData.get("draft") !== "false",
    readingTime: formData.get("readingTime"),
  };

  const parsed = ArticleSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  const taken = await slugExists(parsed.data.slug, id);
  if (taken) return { success: false, error: "Ce slug est déjà utilisé" };

  try {
    await updateArticle(id, parsed.data);
    revalidatePath("/fr/blog");
    revalidatePath("/en/blog");
    return { success: true };
  } catch {
    return { success: false, error: "Erreur lors de la mise à jour" };
  }
}

export async function deleteArticleAction(id: string): Promise<ActionResult> {
  requireAdmin();
  try {
    await deleteArticle(id);
    revalidatePath("/fr/blog");
    revalidatePath("/en/blog");
    return { success: true };
  } catch {
    return { success: false, error: "Erreur lors de la suppression" };
  }
}

export async function toggleArticleDraftAction(
  id: string,
  draft: boolean
): Promise<ActionResult> {
  requireAdmin();
  try {
    await updateArticle(id, { draft });
    revalidatePath("/fr/blog");
    revalidatePath("/en/blog");
    return { success: true };
  } catch {
    return { success: false, error: "Erreur lors de la mise à jour" };
  }
}
