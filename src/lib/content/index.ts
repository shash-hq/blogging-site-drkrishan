import { cache } from "react";
import { promises as fs } from "node:fs";
import path from "node:path";

import matter from "gray-matter";
import { compileMDX } from "next-mdx-remote/rsc";
import readingTime from "reading-time";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeSlug from "rehype-slug";
import remarkGfm from "remark-gfm";

import { mdxComponents } from "@/components/mdx/mdx-components";
import { slugify } from "@/lib/utils";

import {
  contentCollectionConfig,
  contentFrontmatterSchema,
  contentTypes,
  type ContentEntry,
  type ContentFilters,
  type ContentFrontmatter,
  type ContentType,
} from "./types";

const contentRoot = path.join(process.cwd(), "content");

function getDirectoryForType(type: ContentType) {
  return path.join(contentRoot, contentCollectionConfig[type].directory);
}

function normalizeReadingTime(
  frontmatter: ContentFrontmatter,
  source: string,
): string {
  if ("readTime" in frontmatter && frontmatter.readTime) {
    return frontmatter.readTime;
  }

  return readingTime(source).text;
}

async function readDirectory(type: ContentType) {
  const entries = await fs.readdir(getDirectoryForType(type), {
    withFileTypes: true,
  });

  return entries.filter((entry) => entry.isFile() && entry.name.endsWith(".mdx"));
}

async function parseEntry(type: ContentType, filename: string) {
  const filePath = path.join(getDirectoryForType(type), filename);
  const rawSource = await fs.readFile(filePath, "utf8");
  const { data, content } = matter(rawSource);
  const frontmatter = contentFrontmatterSchema.parse(data);
  const slug = filename.replace(/\.mdx$/, "");

  return {
    ...frontmatter,
    slug,
    body: content,
    route: `/${contentCollectionConfig[type].routeSegment}/${slug}`,
    year: new Date(frontmatter.publishedAt).getFullYear(),
    readingTimeText: normalizeReadingTime(frontmatter, content),
    collectionLabel: contentCollectionConfig[type].label,
  } satisfies ContentEntry;
}

function sortByPublishedAt(a: ContentEntry, b: ContentEntry) {
  return (
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );
}

export const getContentEntriesByType = cache(async (type: ContentType) => {
  const files = await readDirectory(type);
  const entries = await Promise.all(files.map((file) => parseEntry(type, file.name)));

  return entries.sort(sortByPublishedAt);
});

export const getAllContentEntries = cache(async () => {
  const collections = await Promise.all(
    contentTypes.map((type) => getContentEntriesByType(type)),
  );

  return collections.flat().sort(sortByPublishedAt);
});

export const getFeaturedEntries = cache(async () => {
  const entries = await getAllContentEntries();

  return entries.filter((entry) => entry.featured);
});

export const getContentEntry = cache(async (type: ContentType, slug: string) => {
  const entries = await getContentEntriesByType(type);

  return entries.find((entry) => entry.slug === slug) ?? null;
});

export async function getCompiledContentEntry(type: ContentType, slug: string) {
  const entry = await getContentEntry(type, slug);

  if (!entry) {
    return null;
  }

  const { content } = await compileMDX({
    source: entry.body,
    components: mdxComponents,
    options: {
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings],
      },
    },
  });

  return {
    ...entry,
    content,
  };
}

export async function getRelatedEntries(
  entry: ContentEntry,
  limit = 3,
): Promise<ContentEntry[]> {
  const entries = await getAllContentEntries();

  return entries
    .filter((candidate) => candidate.slug !== entry.slug || candidate.type !== entry.type)
    .map((candidate) => ({
      entry: candidate,
      score: candidate.topics.filter((topic) => entry.topics.includes(topic)).length,
    }))
    .filter((candidate) => candidate.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((candidate) => candidate.entry);
}

export async function getArchiveMetadata() {
  const entries = await getAllContentEntries();

  return {
    years: [...new Set(entries.map((entry) => String(entry.year)))].sort(
      (a, b) => Number(b) - Number(a),
    ),
    topics: [...new Set(entries.flatMap((entry) => entry.topics))].sort(),
  };
}

export async function filterEntries(filters: ContentFilters) {
  const entries = await getAllContentEntries();
  const normalizedQuery = filters.query?.trim().toLowerCase();

  return entries.filter((entry) => {
    const matchesType =
      !filters.type || filters.type === "all" || entry.type === filters.type;
    const matchesYear = !filters.year || String(entry.year) === filters.year;
    const matchesTopic = !filters.topic || entry.topics.includes(filters.topic);
    const haystack = [
      entry.title,
      entry.summary,
      entry.collectionLabel,
      entry.topics.join(" "),
    ]
      .join(" ")
      .toLowerCase();
    const matchesQuery = !normalizedQuery || haystack.includes(normalizedQuery);

    return matchesType && matchesYear && matchesTopic && matchesQuery;
  });
}

export function getStructuredDataType(entry: ContentEntry) {
  switch (entry.type) {
    case "book":
      return "Book";
    case "paper":
      return "ScholarlyArticle";
    default:
      return "Article";
  }
}

export function getTopicSlugs(entry: ContentEntry) {
  return entry.topics.map((topic) => ({
    name: topic,
    slug: slugify(topic),
  }));
}

export * from "./types";
