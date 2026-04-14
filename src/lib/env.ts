export const env = {
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  databaseUrl: process.env.DATABASE_URL,
  likeCookieSecret:
    process.env.LIKE_COOKIE_SECRET ?? "development-like-cookie-secret",
  adminEmail: process.env.ADMIN_EMAIL,
  clerkPublishableKey: process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  clerkSecretKey: process.env.CLERK_SECRET_KEY,
};

export const hasDatabase = Boolean(env.databaseUrl);
export const hasClerk = Boolean(
  env.clerkPublishableKey && env.clerkSecretKey,
);
