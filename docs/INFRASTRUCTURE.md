# Infrastructure

## Stack

| Layer | Technology |
|-------|-----------|
| Database | Neon PostgreSQL |
| ORM | Prisma 5 |
| File storage | Cloudflare R2 (S3-compatible) |
| Analytics | PostHog EU |
| Email | Resend |

---

## Neon PostgreSQL Setup

1. Create a project at [neon.tech](https://neon.tech)
2. Copy the **pooled connection string** → `DATABASE_URL`
3. Copy the **direct connection string** → `DIRECT_URL`
4. Add both to `.env` (see `.env.example`)

```
DATABASE_URL=postgresql://user:pass@ep-xxx.aws.neon.tech/db?pgbouncer=true&connection_limit=1
DIRECT_URL=postgresql://user:pass@ep-xxx.aws.neon.tech/db
```

> `DATABASE_URL` uses PgBouncer pooling (required for serverless). `DIRECT_URL` bypasses it for migrations.

---

## Prisma

### Generate client after schema changes

```bash
npm run db:generate
```

### Create and run a migration

```bash
npm run db:migrate
# When prompted, give the migration a name (e.g. "init" or "add-share-links")
```

### Deploy migrations in production

```bash
npm run db:migrate:deploy
```

### Seed initial data

```bash
npm run db:seed
```

The seed is idempotent — safe to run multiple times.

### Browse data

```bash
npm run db:studio
```

---

## Create the first administrator

The admin is protected by a password stored in `ADMIN_PASSWORD`. No database row is needed.

1. Set `ADMIN_PASSWORD=your-secure-password` in `.env`
2. Navigate to `/admin`
3. Enter the password

Sessions are HMAC-SHA256 signed cookies (7-day TTL, httpOnly, secure, sameSite strict).

---

## Cloudflare R2 Setup

1. Log in to [Cloudflare dashboard](https://dash.cloudflare.com) → R2
2. Create a bucket (e.g. `portfolio-resources`)
3. Navigate to **R2 → Manage R2 API Tokens** → Create a token with **Object Read & Write** permission scoped to your bucket
4. Copy the values to `.env`:

```
R2_ACCOUNT_ID=your_account_id       # From R2 Overview page
R2_ACCESS_KEY_ID=your_key_id
R2_SECRET_ACCESS_KEY=your_secret
R2_BUCKET_NAME=portfolio-resources
```

5. Keep the bucket **private** — files are served via signed URLs only.

---

## Neon free tier considerations

- Compute auto-suspends after 5 minutes of inactivity (cold start ~1-2s)
- Pooled connections (`pgbouncer=true`) reduce connection overhead
- Static pages and tool calculations work without DB access
- Admin-only features that query DB on demand are acceptable
- Avoid polling or keep-alive queries

---

## Deploy on Vercel

1. Push code to GitHub
2. Import repo in Vercel
3. Set all environment variables from `.env.example`
4. Run `npm run db:migrate:deploy` from your local machine (or Vercel build command)
5. Deploy

> Never commit `.env` to git. Only `.env.example` with placeholder values.
