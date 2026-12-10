import { prisma } from "@/infrastructure/database/prisma";
import type { ShareLinkFilters, ShareLinkWithResource } from "../types";
import type { ShareLinkTarget } from "@prisma/client";
import crypto from "crypto";

function generateCode(): string {
  return crypto.randomBytes(4).toString("base64url").slice(0, 6);
}

export async function findShareLinks(
  filters: ShareLinkFilters = {}
): Promise<{ items: ShareLinkWithResource[]; total: number }> {
  const { target, active, search, page = 1, pageSize = 20 } = filters;
  const where = {
    ...(target ? { target: target as ShareLinkTarget } : {}),
    ...(active !== undefined ? { active } : {}),
    ...(search ? { name: { contains: search, mode: "insensitive" as const } } : {}),
  };

  const [items, total] = await prisma.$transaction([
    prisma.shareLink.findMany({
      where,
      include: {
        resource: { select: { id: true, slug: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.shareLink.count({ where }),
  ]);

  return { items: items as ShareLinkWithResource[], total };
}

export async function findShareLinkByCode(code: string): Promise<ShareLinkWithResource | null> {
  return prisma.shareLink.findUnique({
    where: { code },
    include: { resource: { select: { id: true, slug: true, title: true } } },
  }) as Promise<ShareLinkWithResource | null>;
}

export async function createShareLink(data: {
  name: string;
  target: ShareLinkTarget;
  resourceId?: string;
  toolSlug?: string;
  projectSlug?: string;
  customPath?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  utmContent?: string;
  expiresAt?: Date;
  note?: string;
}): Promise<ShareLinkWithResource> {
  let code: string;
  // Ensure code uniqueness
  do {
    code = generateCode();
  } while (await prisma.shareLink.findUnique({ where: { code } }));

  return prisma.shareLink.create({
    data: { ...data, code },
    include: { resource: { select: { id: true, slug: true, title: true } } },
  }) as Promise<ShareLinkWithResource>;
}

export async function updateShareLink(
  id: string,
  data: Partial<{
    name: string;
    active: boolean;
    utmSource: string;
    utmMedium: string;
    utmCampaign: string;
    utmContent: string;
    expiresAt: Date | null;
    note: string;
  }>
): Promise<ShareLinkWithResource> {
  return prisma.shareLink.update({
    where: { id },
    data,
    include: { resource: { select: { id: true, slug: true, title: true } } },
  }) as Promise<ShareLinkWithResource>;
}

export async function deactivateShareLink(id: string): Promise<void> {
  await prisma.shareLink.update({ where: { id }, data: { active: false } });
}
