import { prisma } from "@/infrastructure/database/prisma";
import type { ResourceFilters, ResourceListItem, ResourceWithRelations } from "../types";
import type { ResourceStatus, ResourceVisibility } from "@prisma/client";

const listSelect = {
  id: true,
  slug: true,
  title: true,
  shortDescription: true,
  coverImageUrl: true,
  type: true,
  status: true,
  visibility: true,
  featured: true,
  language: true,
  publishedAt: true,
  createdAt: true,
  category: { select: { id: true, name: true, slug: true } },
  tags: { select: { tag: { select: { id: true, name: true, slug: true } } } },
} as const;

export async function findResources(
  filters: ResourceFilters = {}
): Promise<{ items: ResourceListItem[]; total: number }> {
  const { status, visibility, categorySlug, search, page = 1, pageSize = 20 } = filters;

  const where = {
    ...(status ? { status: status as ResourceStatus } : {}),
    ...(visibility ? { visibility: visibility as ResourceVisibility } : {}),
    ...(categorySlug ? { category: { slug: categorySlug } } : {}),
    ...(search
      ? {
          OR: [
            { title: { contains: search, mode: "insensitive" as const } },
            { shortDescription: { contains: search, mode: "insensitive" as const } },
          ],
        }
      : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.resource.findMany({
      where,
      select: listSelect,
      orderBy: [{ featured: "desc" }, { publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.resource.count({ where }),
  ]);

  return { items: items as ResourceListItem[], total };
}

export async function findResourceBySlug(
  slug: string
): Promise<ResourceWithRelations | null> {
  return prisma.resource.findUnique({
    where: { slug },
    include: {
      category: true,
      files: { orderBy: { createdAt: "desc" } },
      tags: { include: { tag: true } },
    },
  });
}

export async function findResourceById(id: string): Promise<ResourceWithRelations | null> {
  return prisma.resource.findUnique({
    where: { id },
    include: { category: true, files: true, tags: { include: { tag: true } } },
  });
}

export async function createResource(data: {
  slug: string;
  title: string;
  shortDescription?: string;
  content?: string;
  coverImageUrl?: string;
  type: string;
  externalUrl?: string;
  categoryId?: string;
  language?: string;
  version?: string;
  visibility?: string;
  featured?: boolean;
  seoTitle?: string;
  seoDescription?: string;
  tagIds?: string[];
}) {
  const { tagIds, ...rest } = data;
  return prisma.resource.create({
    data: {
      ...rest,
      type: rest.type as never,
      visibility: (rest.visibility as never) ?? "PRIVATE",
      ...(tagIds && tagIds.length > 0
        ? { tags: { create: tagIds.map((tagId) => ({ tagId })) } }
        : {}),
    },
    include: { category: true, files: true, tags: { include: { tag: true } } },
  });
}

export async function updateResource(
  id: string,
  data: Partial<{
    slug: string;
    title: string;
    shortDescription: string | null;
    content: string | null;
    coverImageUrl: string | null;
    type: string;
    externalUrl: string | null;
    categoryId: string | null;
    language: string;
    version: string;
    status: string;
    visibility: string;
    featured: boolean;
    seoTitle: string | null;
    seoDescription: string | null;
    publishedAt: Date | null;
    tagIds: string[];
  }>
) {
  const { tagIds, ...rest } = data;

  return prisma.$transaction(async (tx) => {
    if (tagIds !== undefined) {
      await tx.resourceTag.deleteMany({ where: { resourceId: id } });
      if (tagIds.length > 0) {
        await tx.resourceTag.createMany({
          data: tagIds.map((tagId) => ({ resourceId: id, tagId })),
        });
      }
    }
    return tx.resource.update({
      where: { id },
      data: { ...rest, type: rest.type as never, status: rest.status as never, visibility: rest.visibility as never },
      include: { category: true, files: true, tags: { include: { tag: true } } },
    });
  });
}

export async function deleteResource(id: string): Promise<void> {
  await prisma.resource.delete({ where: { id } });
}

export async function findPublicResources(filters: Omit<ResourceFilters, "status" | "visibility"> = {}) {
  return findResources({ ...filters, status: "PUBLISHED", visibility: "PUBLIC" });
}
