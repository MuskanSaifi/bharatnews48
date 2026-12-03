# Bharat News 48

Hindi and English news portal with a newsroom admin, role permissions, and search-friendly public pages.

## Requirements

- Node.js 20 or newer
- MongoDB 7, or nothing: `npm run dev` starts a local development database when port 27017 is free

## Setup

```bash
npm install
copy .env.example .env.local
```

Set `AUTH_SECRET` in `.env.local` to a long random string. Then:

```bash
npm run dev
```

Open http://localhost:3000 for the site and http://localhost:3000/admin/login for the newsroom.

The first local start creates categories, legal pages, and sample stories. Sample stories are marked in the admin and are not real reports. Remove them from the dashboard with **Remove sample stories** before a public launch.

## Development accounts

These accounts exist only after seeding, and only for local use. Change every password before production.

| Email | Password | Role |
| --- | --- | --- |
| admin@bharatnews48.local | Admin@48News | Super Admin |
| editor@bharatnews48.local | Editor@48News | Editor |
| reporter@bharatnews48.local | Reporter@48News | Reporter |
| seo@bharatnews48.local | Seo@48News | SEO Manager |
| ads@bharatnews48.local | Ads@48News | Advertisement Manager |

A reporter can file and edit their own drafts. They cannot publish, and they cannot open Super Admin tools.

## Scripts

- `npm run dev` starts the local database when needed, seeds an empty local database, and runs Next.js
- `npm run seed` loads `.env.local` and fills missing accounts, categories and pages
- `npm run backup` writes a JSON dump to `data/backups`
- `npm run restore -- data/backups/file.json --yes` replaces the current database with that dump
- `npm run build` then `npm start` for production

## Production

Use a hosted MongoDB database and set `MONGODB_URI`. Keep `AUTH_SECRET` private. Set `NEXT_PUBLIC_SITE_URL` and `AUTH_URL` to the public https address.

Uploads saved in `public/uploads` disappear on hosts with a temporary disk. For those hosts set `S3_BUCKET`, `S3_PUBLIC_URL`, `S3_ACCESS_KEY_ID` and `S3_SECRET_ACCESS_KEY`. `S3_ENDPOINT` is for R2 or another S3-compatible store.

Fill Website Settings with the real editor, owner, address, phone and grievance contact. Leave those fields empty until you have them. Do not invent registration numbers.

Google Analytics 4 and Search Console codes are entered in SEO or Website Settings. The site publishes `/sitemap.xml`, `/news-sitemap.xml`, `/robots.txt` and `/feed.xml`. A news sitemap lists articles from the last 48 hours. Submitting it does not guarantee Google News inclusion, and nothing in this project guarantees a search ranking.

Schedule times are India Standard Time.

## Backup

Run `npm run backup` on a schedule and store the JSON file somewhere other than the server. Restore only with `--yes`, and only against the database you mean to replace.
