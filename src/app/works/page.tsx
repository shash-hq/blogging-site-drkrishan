import type { Metadata } from "next";

import { ArchiveFilters } from "@/components/site/archive-filters";
import { ContentCard } from "@/components/site/content-card";
import { SectionHeading } from "@/components/site/section-heading";
import {
  contentTypes,
  filterEntries,
  getArchiveMetadata,
  type ContentFilters,
} from "@/lib/content";

export const metadata: Metadata = {
  title: "Works",
  description: "Archive of books, reviews, research papers, articles, and commentary.",
};

function firstValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function WorksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const typeValue = firstValue(params.type);
  const current: ContentFilters = {
    type:
      typeValue === "all" || contentTypes.includes(typeValue as never)
        ? (typeValue as ContentFilters["type"])
        : undefined,
    year: firstValue(params.year),
    topic: firstValue(params.topic),
    query: firstValue(params.query),
  };
  const [{ years, topics }, results] = await Promise.all([
    getArchiveMetadata(),
    filterEntries(current),
  ]);

  return (
    <div className="pb-16 pt-10">
      <div className="editorial-shell space-y-8">
        <SectionHeading
          eyebrow="Research and Writing"
          title="An archive across scholarly and public forms."
          description="Filter by format, year, topic, or keywords to move through the full body of work."
        />

        <ArchiveFilters current={current} years={years} topics={topics} />

        <section className="grid gap-5 lg:grid-cols-2">
          {results.length > 0 ? (
            results.map((entry) => (
              <ContentCard
                key={`${entry.type}-${entry.slug}`}
                entry={entry}
                variant="compact"
              />
            ))
          ) : (
            <div className="paper-panel col-span-full px-6 py-8 text-sm leading-7 text-muted-foreground">
              No entries matched the current filters. Try widening the year, topic,
              or search query.
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
