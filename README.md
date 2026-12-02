# Nexvora Solutions: nexvorasolutions.tech

Next.js 15 (App Router) + React 19 + Tailwind v4 + GSAP + Lenis + three.js. Head office: Lahore, Pakistan.

```sh
npm install
npm run dev          # http://localhost:3000
npm run build && npm start
```

## Dashboard (`/admin`)
Leads inbox, portfolio CMS (public Portfolio + homepage read from it), email settings (SMTP or Resend), email templates with live preview, auto-reply + team notifications, users and roles (admin / editor).
Data lives in Postgres (Neon) when `DATABASE_URL` is set, which is how it runs on Vercel: one row per collection in `nx_store` and uploaded images in `nx_media` (`src/lib/server/db.ts`). Without `DATABASE_URL` (local dev) it falls back to JSON files in `./.data` (or `DATA_DIR`).
Copy `.env.example` and set `ADMIN_EMAIL` / `ADMIN_PASSWORD` before going live.

## Structure
- `src/app/`: routes, `api/admin/[...path]` (dashboard API), `api/contact`, `api/agent`, `api/media`.
- `src/lib/server/`: store (Postgres via db.ts, or JSON files locally), auth (scrypt + signed cookie), mailer (nodemailer / Resend), default templates.
- `src/components/site/SiteShell.tsx`: preloader, header, footer, Lenis, page-wide GSAP reveals.
- `src/lib/site.ts`: business details. `src/lib/projects.ts`: seed case studies shown until edited in the dashboard.
- Running `next dev` and `next build` at the same time corrupts `.next`. Use `NEXT_DIST_DIR=.next-verify next build` for a side build.
