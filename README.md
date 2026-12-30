# SafeLinkNow

URL shortener with direct redirects, QR codes, and click counts. No account needed.

## Stack

Next.js 15 (App Router), React 19, Tailwind CSS, deployed on Vercel.

## Run locally

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` to configure storage. Without it, links are kept in memory and disappear on restart.

## How it works

| Path | Purpose |
| --- | --- |
| `/` | Create a link, copy it, get its QR code |
| `/dashboard` | Links created in this browser (stored in localStorage) |
| `/s/[code]` | Redirects to the destination. `?gate=1` shows a 5-second countdown page first |
| `/share/[code]` | Owner opens this in the Google app to get a `share.google` link for the short link |
| `/[slug]` | Older links without the `/s/` prefix |
| `/go` | Redirects to the most recently created link |
| `/admin` | Manage links and blocked domains (needs `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DATABASE_URL`) |
| `/debug` | Link preview debugging helpers |
| `POST /api/links` | Create a link (20 per hour per IP) |
| `GET /api/links/[slug]` | Click count for a link |
| `PATCH /api/links/[slug]` | Change the destination. Needs the `edit_key` returned on creation; only its hash is stored (Neon or Redis, not Supabase) |
| `POST /api/links/[slug]/google-link` | Check that a pasted `share.google` link leads to this short link |
| `POST /api/links/[slug]/resolve` | Exchange a signed gateway token for the destination |
| `POST /api/links/[slug]/click` | Count a click |
| `GET /api/cron/cleanup` | Daily: deactivate links with no clicks after 30 days |

## Code layout

- `lib/db.ts`: link storage (Neon, Redis, Supabase, or memory)
- `lib/linkChecks.ts`: checks a destination must pass on create and edit
- `lib/admin.ts`, `lib/adminDb.ts`: admin session and queries
- `lib/security.ts`: URL validation, Safe Browsing, Turnstile, signed tokens
- `lib/browserStorage.ts`: link history in the browser
- `components/LinkGateway.tsx`: shared short-link redirect and countdown page. Crawlers and visitors get the same response
- `components/HomeGateway.tsx`: shortener form
