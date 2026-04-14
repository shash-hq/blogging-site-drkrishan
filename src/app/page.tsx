import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { ContentCard } from "@/components/site/content-card";
import { SectionHeading } from "@/components/site/section-heading";
import {
  getAllContentEntries,
  getContentEntriesByType,
  getFeaturedEntries,
} from "@/lib/content";
import { siteConfig } from "@/lib/site/config";

export default async function Home() {
  const [commentaryEntries, featuredEntries, allEntries] = await Promise.all([
    getContentEntriesByType("commentary"),
    getFeaturedEntries(),
    getAllContentEntries(),
  ]);
  const leadCommentary = commentaryEntries[0];
  const recentCommentary = commentaryEntries.slice(1, 3);
  const featuredScholarship = featuredEntries.filter((entry) =>
    ["book", "paper"].includes(entry.type),
  );
  const archivePreview = allEntries.slice(0, 4);

  return (
    <div className="pb-16 pt-8 sm:pt-12">
      <div className="editorial-shell space-y-12">
        <section className="paper-panel grid gap-10 px-6 py-8 lg:grid-cols-[0.85fr_1.15fr] lg:px-10 lg:py-10">
          <div className="space-y-6">
            <p className="section-kicker">Political Science Faculty Platform</p>
            <div className="space-y-4">
              <h1 className="font-heading text-6xl leading-none text-balance text-foreground md:text-[5.75rem]">
                {siteConfig.faculty.name}
              </h1>
              <p className="max-w-xl text-lg leading-8 text-muted-foreground">
                {siteConfig.faculty.shortBio}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {siteConfig.faculty.focusAreas.map((area) => (
                <span
                  key={area}
                  className="rounded-full border border-border/70 px-3 py-1 text-xs uppercase tracking-[0.14em] text-foreground/75"
                >
                  {area}
                </span>
              ))}
            </div>
            <div className="flex flex-wrap gap-4 text-sm font-semibold uppercase tracking-[0.16em] text-primary">
              <Link href="/works" className="inline-flex items-center gap-2">
                Explore archive <ArrowRight className="size-4" />
              </Link>
              <Link href="/about" className="inline-flex items-center gap-2">
                Faculty profile <ArrowRight className="size-4" />
              </Link>
            </div>
          </div>

          {leadCommentary ? <ContentCard entry={leadCommentary} variant="feature" /> : null}
        </section>

        <section className="space-y-6">
          <SectionHeading
            eyebrow="Latest Commentary"
            title="Magazine-style political commentary grounded in academic judgment."
            description="Recent essays translate research instincts into public-facing analysis without flattening complexity."
          />
          <div className="grid gap-5 lg:grid-cols-2">
            {recentCommentary.map((entry) => (
              <ContentCard
                key={`${entry.type}-${entry.slug}`}
                entry={entry}
                variant="stacked"
              />
            ))}
          </div>
        </section>

        <section className="space-y-6">
          <SectionHeading
            eyebrow="Featured Books and Papers"
            title="Long-form scholarship with a public-facing archive."
            description="Books and peer-reviewed research live alongside commentary so visitors can move between argument, evidence, and intervention."
          />
          <div className="grid gap-5 lg:grid-cols-2">
            {featuredScholarship.map((entry) => (
              <ContentCard
                key={`${entry.type}-${entry.slug}`}
                entry={entry}
                variant="compact"
              />
            ))}
          </div>
        </section>

        <section className="paper-panel space-y-6 px-6 py-8 lg:px-8">
          <SectionHeading
            eyebrow="Research and Writing"
            title="A unified archive across books, reviews, articles, papers, and commentary."
            description="The archive is organized by form but intended to be read across form."
          />
          <div className="grid gap-4 lg:grid-cols-2">
            {archivePreview.map((entry) => (
              <ContentCard
                key={`${entry.type}-${entry.slug}`}
                entry={entry}
                variant="compact"
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
