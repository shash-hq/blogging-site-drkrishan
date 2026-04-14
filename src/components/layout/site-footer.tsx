import Link from "next/link";

import { siteConfig } from "@/lib/site/config";

export function SiteFooter() {
  return (
    <footer className="relative z-10 py-14">
      <div className="editorial-shell">
        <div className="paper-panel grid gap-10 px-6 py-8 md:grid-cols-[1.6fr_1fr_1fr] md:px-8">
          <div className="space-y-4">
            <p className="section-kicker">Civic Ledger</p>
            <div>
              <h2 className="font-heading text-3xl text-foreground">
                {siteConfig.faculty.name}
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-7 text-muted-foreground">
                {siteConfig.faculty.longBio}
              </p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Explore
            </h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-foreground/75">
              {siteConfig.footerLinks.map((link) => (
                <Link key={link.href} href={link.href} className="hover:text-primary">
                  {link.label}
                </Link>
              ))}
            </div>
          </div>

          <div>
            <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">
              Profiles
            </h3>
            <div className="mt-4 flex flex-col gap-3 text-sm text-foreground/75">
              {siteConfig.socialLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="hover:text-primary"
                  target="_blank"
                  rel="noreferrer"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
