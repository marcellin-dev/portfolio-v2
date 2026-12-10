# Architecture

## Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 13.4 (App Router) |
| Language | TypeScript 5 (strict) |
| Styling | Tailwind CSS |
| Database | Neon PostgreSQL via Prisma 5 |
| File storage | Cloudflare R2 (S3-compatible) |
| Analytics | PostHog |
| Email | Resend + React Email |
| PDF | @react-pdf/renderer |
| Charts | Recharts |
| Validation | Zod v4 |
| Tests | Vitest |

---

## Directory structure

```
portfolio-website/
├── app/                      # Next.js App Router
│   ├── [locale]/             # Localized pages (fr, en)
│   │   ├── page.tsx          # Home
│   │   ├── blog/             # Articles
│   │   ├── realisations/     # Projects
│   │   ├── contact/
│   │   ├── recruteur/
│   │   ├── tools/            # Free Tools catalogue + tool pages
│   │   └── resources/        # Resources catalogue + detail pages
│   ├── admin/                # Admin dashboard (not localized)
│   │   ├── resources/        # Resource CRUD
│   │   ├── share-links/      # Share link management
│   │   └── tools/            # Tool settings
│   ├── s/[code]/             # Share link redirect
│   └── api/                  # API routes
│       ├── analytics/        # Events + campaign validation
│       ├── cv/               # CV PDF generation
│       └── resources/[id]/   # Secure download
│
├── components/               # React components
│   ├── layout/               # SiteHeader, SiteFooter
│   ├── home/                 # Home page sections
│   ├── analytics/            # Tracking components
│   └── admin/                # Admin UI components
│
├── features/                 # Feature modules
│   ├── free-tools/           # Tools framework + implementations
│   ├── resources/            # Resource management
│   └── sharing/              # Share link system
│
├── infrastructure/           # Technical adapters
│   ├── database/prisma.ts    # Prisma singleton
│   └── storage/              # R2 storage provider
│
├── lib/                      # Utilities and domain logic
│   ├── i18n/                 # Translations (fr, en)
│   ├── analytics/            # PostHog + campaign system
│   ├── admin/                # Auth helpers
│   └── content/              # Static content (projects, articles)
│
├── prisma/
│   ├── schema.prisma         # Database schema
│   ├── migrations/           # Versioned SQL migrations
│   └── seed.ts               # Initial data
│
└── docs/                     # Documentation
```

---

## Key architectural decisions

### Feature-based modules
New features live in `/features` and are self-contained (types, schemas, repository, service, actions, components). They use `/infrastructure` for DB and storage.

### Free Tools Framework
Tools are registered in a singleton registry at startup. The registry is the code source of truth; dynamic settings (enabled, featured, order) live in the DB. Adding a tool = creating a module + one import in `registry/index.ts`.

### Authentication
Session-based using HMAC-SHA256 signed cookies (httpOnly, secure, sameSite strict). No public registration. The session is verified server-side before every admin action.

### Database access
All DB access goes through Prisma via typed repositories. No raw SQL outside migrations. No direct DB access from UI components.

### Static generation
Tool pages and resource pages are statically generated where possible. `revalidatePath()` is called after admin mutations to invalidate relevant pages.

### Cost optimization
- Static pages don't require DB access
- Tool calculations are client-side (no DB needed)
- Neon compute auto-suspends when idle
- R2 serves files via signed URLs (no egress for public access)

---

## i18n

Routes: `/[locale]/...` (fr, en). Middleware auto-detects locale from Accept-Language header.

Translations: `lib/i18n/translations.ts` — single object, no external i18n library.

Admin routes (`/admin`, `/api`) are not localized.

---

## Data flow

```
User request
  → Next.js middleware (locale detection)
  → Server Component (data fetching via service layer)
    → Service → Repository → Prisma → Neon
  → Client Component (interactive UI)
    → Server Action (mutations, auth check)
    → Service → Repository
```

---

## Security

- Server Actions verify admin session before every mutation
- Prisma parameterized queries (no SQL injection)
- Share link destinations validated against allowed path prefixes
- Resource download URLs are signed (1h TTL) and require PUBLISHED + non-PRIVATE status
- R2 bucket is private — no public access
- PostHog: no financial data, no questionnaire answers, no PII
