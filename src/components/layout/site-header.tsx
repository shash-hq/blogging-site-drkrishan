import type { Route } from "next";
import Link from "next/link";
import { UserButton } from "@clerk/nextjs";

import { getSessionUser } from "@/lib/auth";
import { hasClerk } from "@/lib/env";
import { siteConfig } from "@/lib/site/config";

import { Button } from "../ui/button";

export async function SiteHeader() {
  const user = await getSessionUser();
  const primaryNav = siteConfig.navigation.filter(
    (item) => item.href !== "/dashboard/moderation",
  );

  return (
    <header className="relative z-20">
      <div className="editorial-shell pt-5 sm:pt-7">
        <div className="paper-panel flex flex-col gap-4 px-5 py-4 sm:px-7 sm:py-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-1">
            <Link href="/" className="group inline-flex items-center gap-3">
              <span className="inline-flex size-11 items-center justify-center rounded-full border border-primary/20 bg-primary/10 text-[0.75rem] font-semibold uppercase tracking-[0.24em] text-primary">
                PS
              </span>
              <span>
                <span className="block font-heading text-2xl leading-none text-foreground">
                  {siteConfig.faculty.name}
                </span>
                <span className="block text-sm tracking-[0.16em] text-muted-foreground uppercase">
                  {siteConfig.faculty.title}
                </span>
              </span>
            </Link>
          </div>

          <nav className="flex flex-wrap items-center gap-2 text-sm font-medium text-foreground/70">
            {primaryNav.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="rounded-full px-3 py-2 hover:bg-secondary hover:text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            {user?.role === "admin" ? (
              <Button asChild variant="outline" size="sm">
                <Link href="/dashboard/moderation">Moderation</Link>
              </Button>
            ) : null}

            {hasClerk ? (
              user ? (
                <div className="flex items-center gap-3">
                  <span className="hidden text-sm text-muted-foreground sm:inline">
                    Signed in as {user.displayName}
                  </span>
                  <UserButton />
                </div>
              ) : (
                <Button asChild size="sm">
                  <Link href={"/sign-in" as Route}>Reader Sign In</Link>
                </Button>
              )
            ) : (
              <span className="rounded-full border border-border/70 px-3 py-2 text-xs uppercase tracking-[0.22em] text-muted-foreground">
                Clerk not configured
              </span>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
