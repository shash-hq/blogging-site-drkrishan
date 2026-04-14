# Civic Ledger

A professional publishing platform for a Political Science faculty member. The site combines books, book reviews, research papers, published articles, and political commentary in a single editorial archive, with likes, signed-in comments, and a moderation dashboard.

## Stack

- Next.js 16 App Router with TypeScript
- Tailwind CSS v4 + shadcn/ui primitives
- MDX content collections stored in `content/`
- Neon Postgres + Drizzle ORM for likes, comments, moderation, and content sync
- Clerk for authentication
- Vitest and Playwright for verification

## Content Model

Long-form content is authored locally as MDX in these collections:

- `content/books`
- `content/book-reviews`
- `content/research-papers`
- `content/articles`
- `content/commentary`

Frontmatter drives page metadata, archive filters, featured content, likes, and comments. Database records are synchronized from MDX metadata through `npm run content:sync`.

## Local Setup

1. Install dependencies:

```bash
npm install
```

2. Copy env vars and fill them in:

```bash
cp .env.example .env.local
```

3. Push the database schema once `DATABASE_URL` points to Neon:

```bash
npm run db:push
npm run content:sync
```

4. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Useful Scripts

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run build
npm run db:generate
npm run db:push
npm run content:sync
```

## Environment Variables

Use `.env.example` as the template:

- `DATABASE_URL`: Neon Postgres connection string
- `NEXT_PUBLIC_SITE_URL`: public site origin
- `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY`: Clerk publishable key
- `CLERK_SECRET_KEY`: Clerk secret key
- `NEXT_PUBLIC_CLERK_SIGN_IN_URL`: sign-in route
- `NEXT_PUBLIC_CLERK_SIGN_UP_URL`: sign-up route
- `ADMIN_EMAIL`: email address allowed into moderation
- `LIKE_COOKIE_SECRET`: secret used to sign anonymous like cookies

## Notes

- Comments require sign-in and enter a moderation queue by default.
- Likes work for signed-in users and anonymous visitors through a signed cookie token.
- If Clerk or the database is not configured yet, the site still renders and shows graceful configuration states instead of crashing.
