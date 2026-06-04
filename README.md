# Tinylink

Tinylink is a free URL shortener built with Next.js, TypeScript, and Tailwind CSS.

## Features

- Short link creation at `/r/{code}`
- Automatic URL normalization for bare domains such as `example.com`
- Custom aliases with validation for 3-32 characters using letters, numbers, `_`, and `-`
- Random 6-character codes when no alias is provided
- Password-protected links with SHA-256 hashing
- Expiring links and click limits
- Click tracking with `last_click_at`
- Stats pages at `/s/{code}`
- QR code display, copy-to-clipboard support, and anonymous usage
- SEO metadata and a sitemap route

## Getting started

1. Install dependencies with `npm install`.
2. Run the app with `npm run dev`.
3. Open `http://localhost:3000`.

## Storage

Tinylink uses a local file-backed store in `.data/links.json` by default so it works without an account.
A Supabase schema is included in `supabase/schema.sql` for deployments that want anonymous database access with row-level security policies.

## Environment

Copy `.env.example` to `.env.local` if you want to override the base URL or wire the project into Supabase.
