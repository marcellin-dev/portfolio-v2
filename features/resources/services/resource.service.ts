import { getStorage } from "@/infrastructure/storage";
import {
  findResourceBySlug,
  findResourceById,
  createResource,
  updateResource,
  findPublicResources,
  findResources,
} from "../repositories/resource.repository";
import { prisma } from "@/infrastructure/database/prisma";
import type { ResourceFilters } from "../types";
import type { CreateResourceInput, UpdateResourceInput } from "../schemas";

export async function getPublicResourceCatalog(filters?: Omit<ResourceFilters, "status" | "visibility">) {
  return findPublicResources(filters);
}

export async function getResourceBySlug(slug: string) {
  return findResourceBySlug(slug);
}

export async function getAdminResources(filters?: ResourceFilters) {
  return findResources(filters);
}

export async function createNewResource(input: CreateResourceInput) {
  const { coverImageUrl, externalUrl, ...rest } = input;
  return createResource({
    ...rest,
    coverImageUrl: coverImageUrl || undefined,
    externalUrl: externalUrl || undefined,
  });
}

export async function updateExistingResource(id: string, input: UpdateResourceInput) {
  const { coverImageUrl, externalUrl, ...rest } = input;
  const publishedAt =
    input.status === "PUBLISHED"
      ? (await findResourceById(id))?.publishedAt ?? new Date()
      : undefined;

  return updateResource(id, {
    ...rest,
    coverImageUrl: coverImageUrl ?? undefined,
    externalUrl: externalUrl ?? undefined,
    ...(publishedAt ? { publishedAt } : {}),
  });
}

export async function publishResource(id: string) {
  return updateResource(id, {
    status: "PUBLISHED",
    publishedAt: new Date(),
  });
}

export async function unpublishResource(id: string) {
  return updateResource(id, { status: "DRAFT" });
}

export async function archiveResource(id: string) {
  return updateResource(id, { status: "ARCHIVED" });
}

/** Returns a signed URL valid for 1 hour for secure file download. */
export async function getSecureDownloadUrl(resourceId: string): Promise<string | null> {
  const resource = await findResourceById(resourceId);
  if (!resource) return null;

  // Only allow download for published/public or unlisted resources
  if (resource.status !== "PUBLISHED") return null;
  if (resource.visibility === "PRIVATE") return null;

  const primaryFile = resource.files.find((f) => f.isPrimary) ?? resource.files[0];
  if (!primaryFile) return null;

  const storage = getStorage();
  return storage.getSignedUrl(primaryFile.storageKey, {
    expiresInSeconds: 3600,
    contentDisposition: `attachment; filename="${primaryFile.fileName}"`,
  });
}

export async function attachFileToResource(
  resourceId: string,
  file: { key: string; fileName: string; mimeType: string; sizeBytes: number; version?: string }
) {
  // Set previous primary files to non-primary
  await prisma.resourceFile.updateMany({
    where: { resourceId, isPrimary: true },
    data: { isPrimary: false },
  });

  return prisma.resourceFile.create({
    data: {
      resourceId,
      storageKey: file.key,
      fileName: file.fileName,
      mimeType: file.mimeType,
      sizeBytes: file.sizeBytes,
      version: file.version ?? "1.0",
      isPrimary: true,
    },
  });
}
