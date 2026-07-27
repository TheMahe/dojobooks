# DojoBooks production deployment

DojoBooks is a dynamic Next.js application. Discord authentication, database
sessions, and community reviews require a Node.js server and a persistent database.
Do not deploy this version as a static export or to an ephemeral serverless
filesystem.

## Recommended topology

- One Node.js application instance built from the included `Dockerfile`
- One persistent volume mounted at `/data`
- One separate persistent volume mounted at `/backups`
- HTTPS terminated by the hosting platform or reverse proxy
- A custom domain pointing to the deployment

The current Prisma schema uses SQLite. Run a single application replica while using
SQLite. Migrate to PostgreSQL before horizontal scaling.

## Required production configuration

Copy `.env.production.example` to `.env.production` and replace every example value.
The real file is ignored by Git and must never be committed.

- `DATABASE_URL=file:/data/dojobooks.db`
- `BACKUP_DIR=/backups`
- `SITE_URL=https://your-real-domain`
- `NEXTAUTH_URL=https://your-real-domain`
- `AUTH_SECRET` generated specifically for production
- `AUTH_DISCORD_ID` and `AUTH_DISCORD_SECRET` from Discord
- `LEGAL_CONTACT_EMAIL` for privacy and legal requests
- `SEED_DEMO_REVIEWS=0`

Run `npm run check:production` in the configured production environment before
starting the application. Startup also runs this check automatically.

## Discord OAuth

In the Discord Developer Portal, add this exact redirect:

`https://your-real-domain/api/auth/callback/discord`

The domain must match `SITE_URL` and `NEXTAUTH_URL`.

## Container deployment

For a Docker-capable host:

1. Create `.env.production` from the example.
2. Attach persistent storage to `/data` and `/backups`.
3. Run `docker compose up --build -d`.
4. Confirm `https://your-real-domain/api/health` returns `{"status":"ok"}`.
5. Test Discord sign-in, sign-out, review creation, and review editing.

Container startup validates the environment, applies migrations, safely synchronizes
the curated book catalog, and starts Next.js. Catalog synchronization uses upserts
and preserves users, sessions, and reviews.

## Backups

Run `npm run db:backup` inside the configured application environment. The command
creates a timestamped, transactionally consistent SQLite backup in `BACKUP_DIR`.
Schedule it at least daily using the hosting platform and retain off-host copies.
Test restoring a backup before launch and periodically afterward.

## Pre-launch checklist

- Production environment check passes.
- HTTPS and custom domain work.
- `/api/health`, `/robots.txt`, and `/sitemap.xml` respond correctly.
- Discord callback, sign-in, sign-out, and review submission work.
- Amazon links are associated with the authorized Associates account.
- ChessDojo name/logo use is authorized.
- Affiliate Disclosure, Privacy Policy, Terms of Use, and legal contact are reviewed
  by the site operator.
- A database backup and restore test has succeeded.
- Mobile and desktop smoke tests pass.
- Error monitoring and uptime monitoring are enabled at the hosting platform.
