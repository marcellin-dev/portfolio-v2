import {
  findShareLinkByCode,
  findShareLinks,
  createShareLink,
  updateShareLink,
  deactivateShareLink,
} from "../repositories/share-link.repository";
import type { CreateShareLinkInput, UpdateShareLinkInput } from "../schemas";
import type { ShareLinkFilters, ResolvedLink } from "../types";
import type { ShareLinkTarget } from "@prisma/client";

export async function getShareLinks(filters?: ShareLinkFilters) {
  return findShareLinks(filters);
}

export async function createNewShareLink(input: CreateShareLinkInput) {
  return createShareLink({
    ...input,
    target: input.target as ShareLinkTarget,
    expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
  });
}

export async function updateExistingShareLink(id: string, input: UpdateShareLinkInput) {
  return updateShareLink(id, {
    ...input,
    expiresAt: input.expiresAt ? new Date(input.expiresAt) : undefined,
  });
}

export async function revokeShareLink(id: string) {
  return deactivateShareLink(id);
}

/** Resolves a share link code to a destination URL with UTM params.
 *  Returns null if the link doesn't exist, is inactive, or is expired. */
export async function resolveShareLink(
  code: string,
  baseUrl: string
): Promise<ResolvedLink | null> {
  const link = await findShareLinkByCode(code);
  if (!link) return null;
  if (!link.active) return null;
  if (link.expiresAt && link.expiresAt < new Date()) return null;

  const path = resolveDestinationPath(link as Parameters<typeof resolveDestinationPath>[0]);
  if (!path) return null;

  // Validate destination is internal
  const utmParams: Record<string, string> = {};
  if (link.utmSource) utmParams.utm_source = link.utmSource;
  if (link.utmMedium) utmParams.utm_medium = link.utmMedium;
  if (link.utmCampaign) utmParams.utm_campaign = link.utmCampaign;
  if (link.utmContent) utmParams.utm_content = link.utmContent;

  const url = new URL(path, baseUrl);
  Object.entries(utmParams).forEach(([k, v]) => url.searchParams.set(k, v));

  return { url: url.toString(), utmParams };
}

function resolveDestinationPath(link: {
  target: ShareLinkTarget;
  toolSlug: string | null;
  projectSlug: string | null;
  customPath: string | null;
  resource: { slug: string } | null;
}): string | null {
  switch (link.target) {
    case "RESOURCE":
      return link.resource ? `/fr/resources/${link.resource.slug}` : null;
    case "TOOL":
      return link.toolSlug ? `/fr/tools/${link.toolSlug}` : null;
    case "PROJECT":
      return link.projectSlug ? `/fr/realisations/${link.projectSlug}` : null;
    case "PAGE":
      return link.customPath ?? null;
    default:
      return null;
  }
}
