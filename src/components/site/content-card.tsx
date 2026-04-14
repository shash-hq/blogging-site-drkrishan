import type { Route } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

import type { ContentEntry } from "@/lib/content/types";
import { formatDate } from "@/lib/utils";

import { TypePill } from "./type-pill";

type ContentCardProps = {
  entry: ContentEntry;
  variant?: "feature" | "stacked" | "compact";
};

export function ContentCard({
  entry,
  variant = "stacked",
}: ContentCardProps) {
  if (variant === "compact") {
    return (
      <Link
        href={entry.route as Route}
        className="group flex items-start justify-between gap-5 rounded-[24px] border border-border/70 bg-white/70 px-5 py-5 transition hover:-translate-y-0.5 hover:border-primary/30 hover:bg-white"
      >
        <div className="space-y-3">
          <TypePill type={entry.type} />
          <div className="space-y-2">
            <h3 className="font-heading text-2xl leading-tight text-foreground">
              {entry.title}
            </h3>
            <p className="text-sm leading-7 text-muted-foreground">
              {entry.summary}
            </p>
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-muted-foreground">
            {formatDate(entry.publishedAt)} · {entry.readingTimeText}
          </p>
        </div>
        <ArrowUpRight className="mt-1 size-5 text-primary transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      </Link>
    );
  }

  const className =
    variant === "feature"
      ? "grid gap-8 rounded-[36px] border border-border/70 bg-white/80 p-7 shadow-[0_24px_80px_rgba(86,67,47,0.08)] lg:grid-cols-[1.2fr_0.8fr] lg:p-10"
      : "rounded-[28px] border border-border/70 bg-white/80 p-6 shadow-[0_18px_60px_rgba(86,67,47,0.06)]";

  return (
    <article className={className}>
      <div className="space-y-4">
        <TypePill type={entry.type} />
        <div className="space-y-4">
          <h3 className="font-heading text-4xl leading-none text-balance text-foreground">
            <Link href={entry.route as Route} className="hover:text-primary">
              {entry.title}
            </Link>
          </h3>
          <p className="body-copy max-w-2xl">{entry.summary}</p>
        </div>
      </div>

      <div className="flex flex-col justify-between gap-6 border-t border-border/70 pt-5 lg:border-t-0 lg:border-l lg:pl-8 lg:pt-0">
        <div className="space-y-3 text-sm text-muted-foreground">
          <p className="font-semibold uppercase tracking-[0.18em]">
            {formatDate(entry.publishedAt)}
          </p>
          <p>{entry.readingTimeText}</p>
          <div className="flex flex-wrap gap-2">
            {entry.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-full bg-secondary px-3 py-1 text-xs tracking-[0.08em] text-secondary-foreground"
              >
                {topic}
              </span>
            ))}
          </div>
        </div>

        <div>
          <Link
            href={entry.route as Route}
            className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-primary"
          >
            Read piece
            <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>
    </article>
  );
}
