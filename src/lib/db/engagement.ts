import { desc, eq, inArray, sql } from "drizzle-orm";

import { getAllContentEntries, type ContentEntry } from "@/lib/content";
import { type SessionUser } from "@/lib/auth";
import { slugify } from "@/lib/utils";

import { assertDb, db } from "./client";
import {
  comments,
  contentEntries,
  contentTopics,
  likes,
  topics,
  users,
  type DbComment,
  type DbContentEntry,
} from "./schema";

export type EngagementSnapshot = {
  databaseEnabled: boolean;
  likesCount: number;
  commentsCount: number;
  viewerHasLiked: boolean;
};

export type PublicComment = {
  id: string;
  parentId: string | null;
  body: string;
  createdAt: string;
  status: "approved" | "pending" | "rejected" | "hidden";
  author: {
    name: string;
    avatarUrl: string | null;
  };
  replies: PublicComment[];
};

export type ModerationQueueItem = {
  id: string;
  body: string;
  status: "approved" | "pending" | "rejected" | "hidden";
  createdAt: string;
  contentTitle: string;
  contentRoute: string;
  authorName: string;
};

export type ModerationDashboardData = {
  databaseEnabled: boolean;
  pendingCount: number;
  hiddenCount: number;
  approvedCount: number;
  rejectedCount: number;
  queue: ModerationQueueItem[];
  topContent: Array<{
    id: string;
    title: string;
    route: string;
    likesCount: number;
    commentsCount: number;
  }>;
};

function normalizeCommentStatus(
  status: DbComment["status"],
): ModerationQueueItem["status"] {
  return status;
}

function getContentRoute(record: Pick<DbContentEntry, "slug" | "type">) {
  switch (record.type) {
    case "book":
      return `/books/${record.slug}`;
    case "review":
      return `/reviews/${record.slug}`;
    case "paper":
      return `/papers/${record.slug}`;
    case "article":
      return `/articles/${record.slug}`;
    case "commentary":
      return `/commentary/${record.slug}`;
  }
}

export async function ensureUserRecord(user: SessionUser) {
  const database = assertDb();
  const [record] = await database
    .insert(users)
    .values({
      clerkUserId: user.clerkUserId,
      email: user.email ?? `${user.clerkUserId}@reader.local`,
      displayName: user.displayName,
      avatarUrl: user.imageUrl,
      role: user.role,
    })
    .onConflictDoUpdate({
      target: users.clerkUserId,
      set: {
        email: user.email ?? `${user.clerkUserId}@reader.local`,
        displayName: user.displayName,
        avatarUrl: user.imageUrl,
        role: user.role,
        updatedAt: sql`now()`,
      },
    })
    .returning();

  return record;
}

export async function upsertContentEntryRecord(entry: ContentEntry) {
  const database = assertDb();
  const [record] = await database
    .insert(contentEntries)
    .values({
      slug: entry.slug,
      type: entry.type,
      title: entry.title,
      summary: entry.summary,
      publishedAt: new Date(entry.publishedAt),
      heroImage: entry.heroImage ?? null,
      featured: entry.featured,
      allowLikes: entry.allowLikes,
      allowComments: entry.allowComments,
      seoTitle: entry.seo.title ?? null,
      seoDescription: entry.seo.description ?? null,
    })
    .onConflictDoUpdate({
      target: [contentEntries.type, contentEntries.slug],
      set: {
        title: entry.title,
        summary: entry.summary,
        publishedAt: new Date(entry.publishedAt),
        heroImage: entry.heroImage ?? null,
        featured: entry.featured,
        allowLikes: entry.allowLikes,
        allowComments: entry.allowComments,
        seoTitle: entry.seo.title ?? null,
        seoDescription: entry.seo.description ?? null,
        updatedAt: sql`now()`,
      },
    })
    .returning();

  return record;
}

async function syncTopicsForEntry(
  record: Pick<DbContentEntry, "id">,
  entry: ContentEntry,
) {
  const database = assertDb();
  await database.delete(contentTopics).where(eq(contentTopics.contentId, record.id));

  if (entry.topics.length === 0) {
    return;
  }

  await Promise.all(
    entry.topics.map((topic) =>
      database
        .insert(topics)
        .values({
          name: topic,
          slug: slugify(topic),
        })
        .onConflictDoNothing(),
    ),
  );

  const topicRecords = await database
    .select()
    .from(topics)
    .where(
      inArray(
        topics.slug,
        entry.topics.map((topic) => slugify(topic)),
      ),
    );

  if (topicRecords.length === 0) {
    return;
  }

  await database.insert(contentTopics).values(
    topicRecords.map((topicRecord) => ({
      contentId: record.id,
      topicId: topicRecord.id,
    })),
  );
}

async function countForContent(contentId: string) {
  const database = assertDb();
  const [likesRow] = await database
    .select({ count: sql<number>`count(*)::int` })
    .from(likes)
    .where(eq(likes.contentId, contentId));
  const [commentsRow] = await database
    .select({ count: sql<number>`count(*)::int` })
    .from(comments)
    .where(
      sql`${comments.contentId} = ${contentId} and ${comments.status} = 'approved'`,
    );

  return {
    likesCount: likesRow?.count ?? 0,
    commentsCount: commentsRow?.count ?? 0,
  };
}

function buildNestedComments(items: PublicComment[]) {
  const lookup = new Map(
    items.map((item) => [item.id, { ...item, replies: [] as PublicComment[] }]),
  );
  const roots: PublicComment[] = [];

  for (const item of lookup.values()) {
    if (item.parentId && lookup.has(item.parentId)) {
      lookup.get(item.parentId)?.replies.push(item);
    } else {
      roots.push(item);
    }
  }

  return roots;
}

export async function syncContentCatalog() {
  if (!db) {
    return;
  }

  const entries = await getAllContentEntries();

  for (const entry of entries) {
    const record = await upsertContentEntryRecord(entry);
    await syncTopicsForEntry(record, entry);
  }
}

export async function getEngagementSnapshot(params: {
  entry: ContentEntry;
  likerKey?: string | null;
}) {
  if (!db) {
    return {
      databaseEnabled: false,
      likesCount: 0,
      commentsCount: 0,
      viewerHasLiked: false,
    } satisfies EngagementSnapshot;
  }

  const record = await upsertContentEntryRecord(params.entry);
  const counts = await countForContent(record.id);
  let viewerHasLiked = false;

  if (params.likerKey) {
    const [existing] = await assertDb()
      .select({ id: likes.id })
      .from(likes)
      .where(
        sql`${likes.contentId} = ${record.id} and ${likes.likerKey} = ${params.likerKey}`,
      )
      .limit(1);

    viewerHasLiked = Boolean(existing);
  }

  return {
    databaseEnabled: true,
    ...counts,
    viewerHasLiked,
  } satisfies EngagementSnapshot;
}

export async function toggleLike(params: {
  entry: ContentEntry;
  likerKey: string;
  user?: SessionUser | null;
  visitorToken?: string | null;
}) {
  const database = assertDb();
  const contentRecord = await upsertContentEntryRecord(params.entry);
  const userRecord = params.user ? await ensureUserRecord(params.user) : null;
  const [existing] = await database
    .select({ id: likes.id })
    .from(likes)
    .where(
      sql`${likes.contentId} = ${contentRecord.id} and ${likes.likerKey} = ${params.likerKey}`,
    )
    .limit(1);

  if (existing) {
    await database.delete(likes).where(eq(likes.id, existing.id));
  } else {
    await database.insert(likes).values({
      contentId: contentRecord.id,
      userId: userRecord?.id ?? null,
      visitorToken: params.visitorToken ?? null,
      likerKey: params.likerKey,
    });
  }

  const snapshot = await getEngagementSnapshot({
    entry: params.entry,
    likerKey: params.likerKey,
  });

  return {
    ...snapshot,
    liked: !existing,
  };
}

export async function createComment(params: {
  entry: ContentEntry;
  user: SessionUser;
  body: string;
  parentId?: string | null;
}) {
  const database = assertDb();
  const contentRecord = await upsertContentEntryRecord(params.entry);
  const userRecord = await ensureUserRecord(params.user);
  const [comment] = await database
    .insert(comments)
    .values({
      contentId: contentRecord.id,
      authorId: userRecord.id,
      parentId: params.parentId ?? null,
      body: params.body,
      status: "pending",
    })
    .returning();

  return comment;
}

export async function getApprovedComments(entry: ContentEntry) {
  if (!db) {
    return [] satisfies PublicComment[];
  }

  const contentRecord = await upsertContentEntryRecord(entry);
  const rows = await assertDb()
    .select({
      id: comments.id,
      parentId: comments.parentId,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
      authorName: users.displayName,
      authorAvatarUrl: users.avatarUrl,
    })
    .from(comments)
    .innerJoin(users, eq(comments.authorId, users.id))
    .where(
      sql`${comments.contentId} = ${contentRecord.id} and ${comments.status} = 'approved'`,
    )
    .orderBy(comments.createdAt);

  return buildNestedComments(
    rows.map((row) => ({
      id: row.id,
      parentId: row.parentId,
      body: row.body,
      status: normalizeCommentStatus(row.status),
      createdAt: row.createdAt.toISOString(),
      author: {
        name: row.authorName,
        avatarUrl: row.authorAvatarUrl,
      },
      replies: [],
    })),
  );
}

export async function moderateComment(params: {
  commentId: string;
  status: "approved" | "rejected" | "hidden";
  notes?: string;
}) {
  const database = assertDb();
  const [comment] = await database
    .update(comments)
    .set({
      status: params.status,
      moderationNotes: params.notes ?? null,
      moderatedAt: sql`now()`,
      updatedAt: sql`now()`,
    })
    .where(eq(comments.id, params.commentId))
    .returning();

  return comment ?? null;
}

export async function getModerationDashboardData() {
  if (!db) {
    return {
      databaseEnabled: false,
      pendingCount: 0,
      hiddenCount: 0,
      approvedCount: 0,
      rejectedCount: 0,
      queue: [],
      topContent: [],
    } satisfies ModerationDashboardData;
  }

  const database = assertDb();
  const [pendingRow] = await database
    .select({ count: sql<number>`count(*)::int` })
    .from(comments)
    .where(eq(comments.status, "pending"));
  const [hiddenRow] = await database
    .select({ count: sql<number>`count(*)::int` })
    .from(comments)
    .where(eq(comments.status, "hidden"));
  const [approvedRow] = await database
    .select({ count: sql<number>`count(*)::int` })
    .from(comments)
    .where(eq(comments.status, "approved"));
  const [rejectedRow] = await database
    .select({ count: sql<number>`count(*)::int` })
    .from(comments)
    .where(eq(comments.status, "rejected"));

  const queueRows = await database
    .select({
      id: comments.id,
      body: comments.body,
      status: comments.status,
      createdAt: comments.createdAt,
      contentTitle: contentEntries.title,
      contentSlug: contentEntries.slug,
      contentType: contentEntries.type,
      authorName: users.displayName,
    })
    .from(comments)
    .innerJoin(users, eq(comments.authorId, users.id))
    .innerJoin(contentEntries, eq(comments.contentId, contentEntries.id))
    .orderBy(desc(comments.createdAt))
    .limit(12);

  const contentRows = await database
    .select({
      id: contentEntries.id,
      title: contentEntries.title,
      slug: contentEntries.slug,
      type: contentEntries.type,
    })
    .from(contentEntries)
    .where(eq(contentEntries.status, "published"))
    .orderBy(desc(contentEntries.publishedAt))
    .limit(12);

  const topContent = await Promise.all(
    contentRows.map(async (row) => {
      const counts = await countForContent(row.id);

      return {
        id: row.id,
        title: row.title,
        route: getContentRoute({ slug: row.slug, type: row.type }),
        likesCount: counts.likesCount,
        commentsCount: counts.commentsCount,
      };
    }),
  );

  return {
    databaseEnabled: true,
    pendingCount: pendingRow?.count ?? 0,
    hiddenCount: hiddenRow?.count ?? 0,
    approvedCount: approvedRow?.count ?? 0,
    rejectedCount: rejectedRow?.count ?? 0,
    queue: queueRows.map((row) => ({
      id: row.id,
      body: row.body,
      status: normalizeCommentStatus(row.status),
      createdAt: row.createdAt.toISOString(),
      contentTitle: row.contentTitle,
      contentRoute: getContentRoute({
        slug: row.contentSlug,
        type: row.contentType,
      }),
      authorName: row.authorName,
    })),
    topContent: topContent.sort(
      (a, b) =>
        b.likesCount + b.commentsCount - (a.likesCount + a.commentsCount),
    ),
  } satisfies ModerationDashboardData;
}
