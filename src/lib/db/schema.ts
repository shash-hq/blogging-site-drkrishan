import type { AnyPgColumn } from "drizzle-orm/pg-core";
import {
  boolean,
  index,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
  varchar,
} from "drizzle-orm/pg-core";

export const userRoleEnum = pgEnum("user_role", ["admin", "reader"]);
export const contentTypeEnum = pgEnum("content_type", [
  "book",
  "review",
  "paper",
  "article",
  "commentary",
]);
export const contentStatusEnum = pgEnum("content_status", ["draft", "published"]);
export const commentStatusEnum = pgEnum("comment_status", [
  "pending",
  "approved",
  "rejected",
  "hidden",
]);

export const users = pgTable(
  "users",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    clerkUserId: varchar("clerk_user_id", { length: 255 }).notNull(),
    email: varchar("email", { length: 255 }).notNull(),
    displayName: varchar("display_name", { length: 255 }).notNull(),
    avatarUrl: text("avatar_url"),
    role: userRoleEnum("role").default("reader").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("users_clerk_user_id_idx").on(table.clerkUserId),
    uniqueIndex("users_email_idx").on(table.email),
  ],
);

export const contentEntries = pgTable(
  "content_entries",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 255 }).notNull(),
    type: contentTypeEnum("type").notNull(),
    title: text("title").notNull(),
    summary: text("summary").notNull(),
    status: contentStatusEnum("status").default("published").notNull(),
    publishedAt: timestamp("published_at", { withTimezone: true }).notNull(),
    heroImage: text("hero_image"),
    featured: boolean("featured").default(false).notNull(),
    allowLikes: boolean("allow_likes").default(true).notNull(),
    allowComments: boolean("allow_comments").default(true).notNull(),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("content_entries_type_slug_idx").on(table.type, table.slug),
    index("content_entries_published_at_idx").on(table.publishedAt),
  ],
);

export const topics = pgTable(
  "topics",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: varchar("slug", { length: 160 }).notNull(),
    name: varchar("name", { length: 160 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("topics_slug_idx").on(table.slug),
    uniqueIndex("topics_name_idx").on(table.name),
  ],
);

export const contentTopics = pgTable(
  "content_topics",
  {
    contentId: uuid("content_id")
      .notNull()
      .references(() => contentEntries.id, { onDelete: "cascade" }),
    topicId: uuid("topic_id")
      .notNull()
      .references(() => topics.id, { onDelete: "cascade" }),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    primaryKey({ columns: [table.contentId, table.topicId] }),
    index("content_topics_topic_idx").on(table.topicId),
  ],
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    contentId: uuid("content_id")
      .notNull()
      .references(() => contentEntries.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    parentId: uuid("parent_id").references((): AnyPgColumn => comments.id, {
      onDelete: "set null",
    }),
    body: text("body").notNull(),
    status: commentStatusEnum("status").default("pending").notNull(),
    moderationNotes: text("moderation_notes"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
    moderatedAt: timestamp("moderated_at", { withTimezone: true }),
  },
  (table) => [
    index("comments_content_idx").on(table.contentId),
    index("comments_status_idx").on(table.status),
  ],
);

export const likes = pgTable(
  "likes",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    contentId: uuid("content_id")
      .notNull()
      .references(() => contentEntries.id, { onDelete: "cascade" }),
    userId: uuid("user_id").references(() => users.id, { onDelete: "cascade" }),
    visitorToken: varchar("visitor_token", { length: 255 }),
    likerKey: varchar("liker_key", { length: 255 }).notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .defaultNow()
      .notNull(),
  },
  (table) => [
    uniqueIndex("likes_content_liker_key_idx").on(table.contentId, table.likerKey),
    index("likes_content_idx").on(table.contentId),
  ],
);

export type DbUser = typeof users.$inferSelect;
export type DbContentEntry = typeof contentEntries.$inferSelect;
export type DbComment = typeof comments.$inferSelect;
export type DbLike = typeof likes.$inferSelect;
