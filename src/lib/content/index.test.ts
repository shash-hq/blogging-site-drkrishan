import { describe, expect, it } from "vitest";

import {
  filterEntries,
  getArchiveMetadata,
  getContentEntriesByType,
} from "@/lib/content";

describe("content catalog", () => {
  it("loads commentary entries in reverse chronological order", async () => {
    const entries = await getContentEntriesByType("commentary");

    expect(entries[0]?.slug).toBe("why-coalitions-still-matter");
    expect(entries[1]?.slug).toBe("the-budget-as-political-language");
  });

  it("filters entries by type, topic, and query", async () => {
    const byType = await filterEntries({ type: "paper" });
    const byTopic = await filterEntries({ topic: "Democratic theory" });
    const byQuery = await filterEntries({ query: "budget" });

    expect(byType).toHaveLength(1);
    expect(byType[0]?.slug).toBe("federalism-after-polarization");
    expect(byTopic[0]?.slug).toBe("constitutional-imagination");
    expect(byQuery[0]?.slug).toBe("the-budget-as-political-language");
  });

  it("derives archive metadata from seeded collections", async () => {
    const metadata = await getArchiveMetadata();

    expect(metadata.years).toContain("2026");
    expect(metadata.topics).toContain("Coalition politics");
    expect(metadata.topics).toContain("Democratic theory");
  });
});
