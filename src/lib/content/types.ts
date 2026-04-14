import { z } from "zod";

export const contentTypes = [
  "book",
  "review",
  "paper",
  "article",
  "commentary",
] as const;

export type ContentType = (typeof contentTypes)[number];

export const contentCollectionConfig = {
  book: {
    directory: "books",
    routeSegment: "books",
    label: "Books",
  },
  review: {
    directory: "book-reviews",
    routeSegment: "reviews",
    label: "Book Reviews",
  },
  paper: {
    directory: "research-papers",
    routeSegment: "papers",
    label: "Research Papers",
  },
  article: {
    directory: "articles",
    routeSegment: "articles",
    label: "Published Articles",
  },
  commentary: {
    directory: "commentary",
    routeSegment: "commentary",
    label: "Political Commentary",
  },
} as const satisfies Record<
  ContentType,
  {
    directory: string;
    routeSegment: string;
    label: string;
  }
>;

const seoSchema = z
  .object({
    title: z.string().optional(),
    description: z.string().optional(),
  })
  .default({});

const linkSchema = z.object({
  label: z.string(),
  url: z.url(),
});

const sharedFrontmatterSchema = z.object({
  title: z.string(),
  summary: z.string(),
  publishedAt: z.string(),
  topics: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  heroImage: z.string().optional(),
  seo: seoSchema,
  allowLikes: z.boolean().default(true),
  allowComments: z.boolean().default(true),
});

const bookSchema = sharedFrontmatterSchema.extend({
  type: z.literal("book"),
  publisher: z.string(),
  publicationYear: z.number().int(),
  isbn: z.string().optional(),
  purchaseLinks: z.array(linkSchema).default([]),
});

const paperSchema = sharedFrontmatterSchema.extend({
  type: z.literal("paper"),
  journal: z.string(),
  coauthors: z.array(z.string()).default([]),
  doi: z.string().optional(),
  abstract: z.string(),
  pdfUrl: z.url().optional(),
  citation: z.string(),
});

const articleLikeSchema = sharedFrontmatterSchema.extend({
  readTime: z.string().optional(),
  series: z.string().optional(),
  relatedWork: z.string().optional(),
});

const reviewSchema = articleLikeSchema.extend({
  type: z.literal("review"),
});

const articleSchema = articleLikeSchema.extend({
  type: z.literal("article"),
  publication: z.string(),
});

const commentarySchema = articleLikeSchema.extend({
  type: z.literal("commentary"),
});

export const contentFrontmatterSchema = z.discriminatedUnion("type", [
  bookSchema,
  reviewSchema,
  paperSchema,
  articleSchema,
  commentarySchema,
]);

export type ContentFrontmatter = z.infer<typeof contentFrontmatterSchema>;
export type ContentSeo = z.infer<typeof seoSchema>;
export type PurchaseLink = z.infer<typeof linkSchema>;

export type ContentEntry = ContentFrontmatter & {
  slug: string;
  body: string;
  route: string;
  year: number;
  readingTimeText: string;
  collectionLabel: string;
};

export type ContentFilters = {
  type?: ContentType | "all";
  year?: string;
  topic?: string;
  query?: string;
};
