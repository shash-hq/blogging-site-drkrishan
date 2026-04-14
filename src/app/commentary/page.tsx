import type { Metadata } from "next";

import { ContentCard } from "@/components/site/content-card";
import { SectionHeading } from "@/components/site/section-heading";
import { getContentEntriesByType } from "@/lib/content";

export const metadata: Metadata = {
  title: "Commentary",
  description: "Political commentary and short-form public analysis.",
};

export default async function CommentaryIndexPage() {
  const entries = await getContentEntriesByType("commentary");

  return (
    <div className="pb-16 pt-10">
      <div className="editorial-shell space-y-8">
        <SectionHeading
          eyebrow="Political Commentary"
          title="Timely analysis with an academic sense of proportion."
          description="Shorter pieces that remain connected to the wider research agenda."
        />
        <div className="grid gap-5 lg:grid-cols-2">
          {entries.map((entry) => (
            <ContentCard
              key={`${entry.type}-${entry.slug}`}
              entry={entry}
              variant="compact"
            />
          ))}
        </div>
      </div>
    </div>
  );
}
