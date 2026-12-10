import type { ShareLink, ShareLinkTarget } from "@prisma/client";

export type { ShareLinkTarget };

export type ShareLinkWithResource = ShareLink & {
  resource: { id: string; slug: string; title: string } | null;
};

export interface ShareLinkFilters {
  target?: ShareLinkTarget;
  active?: boolean;
  search?: string;
  page?: number;
  pageSize?: number;
}

export interface ResolvedLink {
  url: string;
  utmParams: Record<string, string>;
}
