"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { verifySession } from "@/lib/admin/auth";
import { CreateShareLinkSchema } from "./schemas";
import {
  createNewShareLink,
  revokeShareLink,
} from "./services/share-link.service";

function requireAdmin() {
  const token = cookies().get("admin_session")?.value;
  if (!verifySession(token)) throw new Error("Unauthorized");
}

export async function createShareLinkAction(formData: FormData) {
  requireAdmin();

  const raw = {
    name: formData.get("name") as string,
    target: formData.get("target") as string,
    resourceId: (formData.get("resourceId") as string) || undefined,
    toolSlug: (formData.get("toolSlug") as string) || undefined,
    projectSlug: (formData.get("projectSlug") as string) || undefined,
    customPath: (formData.get("customPath") as string) || undefined,
    utmSource: (formData.get("utmSource") as string) || undefined,
    utmMedium: (formData.get("utmMedium") as string) || undefined,
    utmCampaign: (formData.get("utmCampaign") as string) || undefined,
    utmContent: (formData.get("utmContent") as string) || undefined,
    expiresAt: (formData.get("expiresAt") as string) || undefined,
    note: (formData.get("note") as string) || undefined,
  };

  const parsed = CreateShareLinkSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false as const, error: parsed.error.issues[0]?.message ?? "Données invalides" };
  }

  try {
    const link = await createNewShareLink(parsed.data);
    revalidatePath("/admin/share-links");
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "https://localhost:3000";
    return { success: true as const, code: link.code, url: `${baseUrl}/s/${link.code}` };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Erreur" };
  }
}

export async function revokeShareLinkAction(id: string) {
  requireAdmin();
  try {
    await revokeShareLink(id);
    revalidatePath("/admin/share-links");
    return { success: true as const };
  } catch (err) {
    return { success: false as const, error: err instanceof Error ? err.message : "Erreur" };
  }
}
