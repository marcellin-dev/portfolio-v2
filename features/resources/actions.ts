"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifySession } from "@/lib/admin/auth";
import { CreateResourceSchema, UpdateResourceSchema } from "./schemas";
import {
  createNewResource,
  updateExistingResource,
  publishResource,
  unpublishResource,
  archiveResource,
} from "./services/resource.service";
import { deleteResource } from "./repositories/resource.repository";

function requireAdmin() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) {
    throw new Error("Unauthorized");
  }
}

export async function createResourceAction(formData: FormData) {
  requireAdmin();

  const raw = {
    slug: formData.get("slug") as string,
    title: formData.get("title") as string,
    shortDescription: (formData.get("shortDescription") as string) || undefined,
    content: (formData.get("content") as string) || undefined,
    coverImageUrl: (formData.get("coverImageUrl") as string) || undefined,
    type: formData.get("type") as string,
    externalUrl: (formData.get("externalUrl") as string) || undefined,
    categoryId: (formData.get("categoryId") as string) || undefined,
    language: (formData.get("language") as string) || "fr",
    version: (formData.get("version") as string) || "1.0",
    status: (formData.get("status") as string) || "DRAFT",
    visibility: (formData.get("visibility") as string) || "PRIVATE",
    featured: formData.get("featured") === "true",
    seoTitle: (formData.get("seoTitle") as string) || undefined,
    seoDescription: (formData.get("seoDescription") as string) || undefined,
  };

  const parsed = CreateResourceSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  try {
    const resource = await createNewResource(parsed.data);
    revalidatePath("/admin/resources");
    return { success: true as const, id: resource.id };
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur inattendue";
    return { success: false as const, error: message };
  }
}

export async function updateResourceAction(id: string, formData: FormData) {
  requireAdmin();

  const raw: Record<string, unknown> = {};
  for (const [key, value] of Array.from(formData.entries())) {
    raw[key] = value;
  }
  raw["featured"] = raw["featured"] === "true";

  const parsed = UpdateResourceSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  try {
    await updateExistingResource(id, parsed.data);
    revalidatePath("/admin/resources");
    revalidatePath(`/admin/resources/${id}`);
    return { success: true as const };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function publishResourceAction(id: string) {
  requireAdmin();
  try {
    await publishResource(id);
    revalidatePath("/admin/resources");
    revalidatePath("/fr/resources");
    revalidatePath("/en/resources");
    return { success: true as const };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function unpublishResourceAction(id: string) {
  requireAdmin();
  try {
    await unpublishResource(id);
    revalidatePath("/admin/resources");
    return { success: true as const };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function archiveResourceAction(id: string) {
  requireAdmin();
  try {
    await archiveResource(id);
    revalidatePath("/admin/resources");
    return { success: true as const };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function deleteResourceAction(id: string) {
  requireAdmin();
  try {
    await deleteResource(id);
    revalidatePath("/admin/resources");
    return { success: true as const };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Erreur" };
  }
}
