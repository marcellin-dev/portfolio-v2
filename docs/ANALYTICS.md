# Analytics

## Stack

PostHog (US region by default, configurable to EU via `NEXT_PUBLIC_POSTHOG_HOST`).

---

## Configuration

```
NEXT_PUBLIC_POSTHOG_KEY=phc_xxx
NEXT_PUBLIC_POSTHOG_HOST=https://us.i.posthog.com
NEXT_PUBLIC_ANALYTICS_ENABLED=false   # set to "true" in production only
```

Analytics is disabled by default. Set `NEXT_PUBLIC_ANALYTICS_ENABLED=true` only in production.

---

## Event catalog

All events are defined and validated in `lib/analytics/events/catalog.ts`.

### Portfolio events (existing)
| Event | Description |
|-------|-------------|
| `portfolio_page_viewed` | Page load |
| `portfolio_visit_engaged` | User stayed ≥10s |
| `project_viewed` | Project card seen |
| `cv_download_clicked` | CV download |
| `contact_cta_clicked` | Contact CTA clicked |
| `contact_form_submitted` | Contact form sent |

### Free Tools events (new)
| Event | Key Properties |
|-------|---------------|
| `tool_viewed` | `tool_id`, `tool_slug` |
| `tool_started` | `tool_id`, `tool_slug` |
| `tool_completed` | `tool_id`, `tool_slug` |
| `tool_report_download_requested` | `tool_id`, `tool_slug` |
| `tool_shared` | `tool_id`, `tool_slug` |

### Resources events (new)
| Event | Key Properties |
|-------|---------------|
| `resource_viewed` | `resource_id`, `resource_slug`, `resource_type` |
| `resource_download_requested` | `resource_id`, `resource_slug` |
| `resource_external_link_clicked` | `resource_id`, `resource_slug` |
| `resource_shared` | `resource_id`, `resource_slug` |

### Share Links events (new)
| Event | Key Properties |
|-------|---------------|
| `share_link_opened` | `share_link_code`, `target` |

---

## Common properties

Every event includes:

```ts
{
  schema_version: 1,
  locale: "fr" | "en",
  page_path: string,
  environment: "production" | "development" | "test",
  is_test: boolean,
  // Optional attribution:
  campaign_id?: string,
  audience?: "recruiter" | "prospect",
  channel?: "email" | "whatsapp" | "linkedin" | "other",
}
```

---

## Sending an event from client code

```ts
import { capture } from "@/lib/analytics/posthog/client";

capture("tool_started", {
  schema_version: 1,
  locale: "fr",
  page_path: "/fr/tools/automation-roi",
  environment: "production",
  is_test: false,
  tool_id: "automation-roi",
  tool_slug: "automation-roi",
});
```

---

## Privacy

- `autocapture: false` — no automatic click/input tracking
- `disable_session_recording: true`
- `capture_pageview: false` — manually controlled via PageTracker
- Financial data, questionnaire responses and personal data are **never sent** to PostHog
- PostHog failure never blocks tool usage or resource downloads

---

## Campaign attribution

Campaigns use `?ref=` URL parameters. Attribution is stored in `sessionStorage` (not cookies) and enriched on subsequent events automatically via `PageTracker`.

The campaign system is defined in `lib/analytics/campaigns/`.

---

## Share Links tracking

When `/s/[code]` is resolved, the destination URL includes UTM parameters defined on the ShareLink record. PostHog captures these automatically on the destination page via `utm_source`, `utm_medium`, `utm_campaign`.
