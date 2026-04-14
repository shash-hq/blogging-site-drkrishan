import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ContentTemplate } from "@/components/site/content-template";
import { getSessionUser } from "@/lib/auth";
import {
  getCompiledContentEntry,
  getContentEntriesByType,
  getContentEntry,
  getRelatedEntries,
  type ContentType,
} from "@/lib/content";
import {
  getApprovedComments,
  getEngagementSnapshot,
} from "@/lib/db/engagement";
import { getLikerKey, readVisitorToken } from "@/lib/engagement/visitor";
import { absoluteUrl } from "@/lib/utils";

export async function generateContentStaticParams(type: ContentType) {
  const entries = await getContentEntriesByType(type);

  return entries.map((entry) => ({ slug: entry.slug }));
}

export async function generateContentMetadata(
  type: ContentType,
  slug: string,
): Promise<Metadata> {
  const entry = await getContentEntry(type, slug);

  if (!entry) {
    return {};
  }

  const title = entry.seo.title ?? entry.title;
  const description = entry.seo.description ?? entry.summary;

  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl(entry.route),
    },
    openGraph: {
      title,
      description,
      url: absoluteUrl(entry.route),
      type: "article",
    },
  };
}

export async function renderContentPage(type: ContentType, slug: string) {
  const entry = await getCompiledContentEntry(type, slug);

  if (!entry) {
    notFound();
  }

  const user = await getSessionUser();
  const visitorToken = await readVisitorToken();
  const likerKey = getLikerKey({ user, visitorToken });
  const [relatedEntries, engagement, comments] = await Promise.all([
    getRelatedEntries(entry, 3),
    getEngagementSnapshot({
      entry,
      likerKey,
    }),
    getApprovedComments(entry),
  ]);

  return (
    <ContentTemplate
      entry={entry}
      relatedEntries={relatedEntries}
      engagement={engagement}
      comments={comments}
      isSignedIn={Boolean(user)}
    />
  );
}
