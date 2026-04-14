import { Search } from "lucide-react";

import { contentCollectionConfig, contentTypes } from "@/lib/content/types";

export type ArchiveFiltersProps = {
  current: {
    type?: string;
    year?: string;
    topic?: string;
    query?: string;
  };
  years: string[];
  topics: string[];
};

export function ArchiveFilters({
  current,
  years,
  topics,
}: ArchiveFiltersProps) {
  return (
    <form className="paper-panel grid gap-4 p-5 lg:grid-cols-[1.4fr_0.8fr_0.8fr_1fr] lg:p-6">
      <label className="flex items-center gap-3 rounded-[22px] border border-border/70 bg-background/70 px-4 py-3">
        <Search className="size-4 text-muted-foreground" />
        <input
          type="search"
          name="query"
          defaultValue={current.query}
          placeholder="Search titles, topics, and summaries"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </label>

      <select
        name="type"
        defaultValue={current.type ?? "all"}
        className="rounded-[22px] border border-border/70 bg-background/70 px-4 py-3 text-sm text-foreground outline-none"
      >
        <option value="all">All content types</option>
        {contentTypes.map((type) => (
          <option key={type} value={type}>
            {contentCollectionConfig[type].label}
          </option>
        ))}
      </select>

      <select
        name="year"
        defaultValue={current.year ?? ""}
        className="rounded-[22px] border border-border/70 bg-background/70 px-4 py-3 text-sm text-foreground outline-none"
      >
        <option value="">All years</option>
        {years.map((year) => (
          <option key={year} value={year}>
            {year}
          </option>
        ))}
      </select>

      <div className="flex gap-3">
        <select
          name="topic"
          defaultValue={current.topic ?? ""}
          className="min-w-0 flex-1 rounded-[22px] border border-border/70 bg-background/70 px-4 py-3 text-sm text-foreground outline-none"
        >
          <option value="">All topics</option>
          {topics.map((topic) => (
            <option key={topic} value={topic}>
              {topic}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-[22px] bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground"
        >
          Filter
        </button>
      </div>
    </form>
  );
}
