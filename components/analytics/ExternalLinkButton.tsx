"use client";

import { capture, hasOptedOut } from "@/lib/analytics/posthog/client";
import { readAttribution } from "@/lib/analytics/campaigns/attribution";
import type { LinkKind } from "@/lib/content/projects";
import type { Locale } from "@/lib/i18n";

interface ExternalLinkButtonProps {
  href: string;
  kind: LinkKind;
  projectSlug: string;
  locale: Locale;
  children: React.ReactNode;
  className?: string;
}

export default function ExternalLinkButton({
  href,
  kind,
  projectSlug,
  locale,
  children,
  className,
}: ExternalLinkButtonProps) {
  function handleClick() {
    if (hasOptedOut()) return;

    const attribution = readAttribution();
    const pagePath = typeof window !== "undefined" ? window.location.pathname : "";

    capture("external_link_clicked", {
      schema_version: 1,
      locale,
      page_path: pagePath,
      environment: process.env.NODE_ENV === "production" ? "production" : "development",
      is_test: false,
      link_kind: kind,
      project_slug: projectSlug,
      url: href,
      ...(attribution
        ? {
            campaign_id: attribution.campaign_id,
            audience: attribution.audience,
            channel: attribution.channel,
          }
        : {}),
    });
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={handleClick}
      className={className}
    >
      {children}
    </a>
  );
}
