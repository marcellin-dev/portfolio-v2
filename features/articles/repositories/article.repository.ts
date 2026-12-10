import { prisma } from "@/infrastructure/database/prisma";
import type { ArticleFormData } from "../schemas";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const db = prisma as any;

export async function findAllArticles() {
  return db.article.findMany({ orderBy: { createdAt: "desc" } });
}

export async function findPublishedArticles() {
  return db.article.findMany({
    where: { draft: false },
    orderBy: { publishedAt: "desc" },
  });
}

export async function findArticleBySlug(slug: string) {
  return db.article.findUnique({ where: { slug } });
}

export async function findArticleById(id: string) {
  return db.article.findUnique({ where: { id } });
}

export async function createArticle(data: ArticleFormData) {
  return db.article.create({
    data: {
      ...data,
      publishedAt: data.draft ? null : new Date(),
    },
  });
}

export async function updateArticle(id: string, data: Partial<ArticleFormData>) {
  const current = await db.article.findUnique({ where: { id }, select: { draft: true } });
  const wasPublished = current && !current.draft;
  const isNowPublished = data.draft === false;

  return db.article.update({
    where: { id },
    data: {
      ...data,
      publishedAt: isNowPublished && !wasPublished ? new Date() : undefined,
    },
  });
}

export async function deleteArticle(id: string) {
  return db.article.delete({ where: { id } });
}

export async function slugExists(slug: string, excludeId?: string): Promise<boolean> {
  const article = await db.article.findUnique({ where: { slug }, select: { id: true } });
  if (!article) return false;
  if (excludeId && article.id === excludeId) return false;
  return true;
}
