import {
  getStructuredDataType,
  type ContentEntry,
} from "@/lib/content";
import {
  type EngagementSnapshot,
  type PublicComment,
} from "@/lib/db/engagement";
import { absoluteUrl, formatDate } from "@/lib/utils";

import { CommentSection } from "../engagement/comment-section";
import { LikeButton } from "../engagement/like-button";
import { ContentCard } from "./content-card";
import { TypePill } from "./type-pill";

type ContentTemplateProps = {
  entry: ContentEntry & { content: React.ReactNode };
  relatedEntries: ContentEntry[];
  engagement: EngagementSnapshot;
  comments: PublicComment[];
  isSignedIn: boolean;
};

function renderDetails(entry: ContentEntry) {
  switch (entry.type) {
    case "book":
      return (
        <>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Publisher
            </p>
            <p className="mt-1 text-sm text-foreground">{entry.publisher}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Publication year
            </p>
            <p className="mt-1 text-sm text-foreground">{entry.publicationYear}</p>
          </div>
          {entry.isbn ? (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                ISBN
              </p>
              <p className="mt-1 text-sm text-foreground">{entry.isbn}</p>
            </div>
          ) : null}
        </>
      );
    case "paper":
      return (
        <>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Journal
            </p>
            <p className="mt-1 text-sm text-foreground">{entry.journal}</p>
          </div>
          {entry.coauthors.length > 0 ? (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Coauthors
              </p>
              <p className="mt-1 text-sm text-foreground">
                {entry.coauthors.join(", ")}
              </p>
            </div>
          ) : null}
          {entry.doi ? (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                DOI
              </p>
              <p className="mt-1 text-sm text-foreground">{entry.doi}</p>
            </div>
          ) : null}
        </>
      );
    case "article":
      return (
        <>
          <div>
            <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
              Publication
            </p>
            <p className="mt-1 text-sm text-foreground">{entry.publication}</p>
          </div>
          {entry.series ? (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Series
              </p>
              <p className="mt-1 text-sm text-foreground">{entry.series}</p>
            </div>
          ) : null}
        </>
      );
    default:
      return (
        <>
          {entry.series ? (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Series
              </p>
              <p className="mt-1 text-sm text-foreground">{entry.series}</p>
            </div>
          ) : null}
          {entry.relatedWork ? (
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                Related work
              </p>
              <p className="mt-1 text-sm text-foreground">{entry.relatedWork}</p>
            </div>
          ) : null}
        </>
      );
  }
}

export function ContentTemplate({
  entry,
  relatedEntries,
  engagement,
  comments,
  isSignedIn,
}: ContentTemplateProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": getStructuredDataType(entry),
    headline: entry.title,
    description: entry.summary,
    datePublished: entry.publishedAt,
    author: {
      "@type": "Person",
      name: "Dr. Krishan Kumar",
    },
    url: absoluteUrl(entry.route),
  };

  return (
    <div className="pb-16 pt-10 sm:pt-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="editorial-shell space-y-10">
        <section className="paper-panel grid gap-8 px-6 py-8 lg:grid-cols-[minmax(0,1.3fr)_22rem] lg:px-8">
          <div className="space-y-6">
            <TypePill type={entry.type} />
            <div className="space-y-5">
              <h1 className="font-heading text-5xl leading-none text-balance text-foreground md:text-7xl">
                {entry.title}
              </h1>
              <p className="max-w-3xl text-lg leading-8 text-muted-foreground">
                {entry.summary}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-sm uppercase tracking-[0.16em] text-muted-foreground">
              <span>{formatDate(entry.publishedAt)}</span>
              <span className="h-1 w-1 rounded-full bg-muted-foreground" />
              <span>{entry.readingTimeText}</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {entry.topics.map((topic) => (
                <span
                  key={topic}
                  className="rounded-full border border-border/70 px-3 py-1 text-xs tracking-[0.1em] text-foreground/75"
                >
                  {topic}
                </span>
              ))}
            </div>
          </div>

          <aside className="paper-panel self-start px-5 py-5 lg:sticky lg:top-28">
            <div className="space-y-5">
              <div>
                <p className="section-kicker">At a glance</p>
                <div className="mt-4 space-y-4">{renderDetails(entry)}</div>
              </div>

              {"purchaseLinks" in entry && entry.purchaseLinks.length > 0 ? (
                <div className="space-y-2">
                  {entry.purchaseLinks.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      className="block rounded-full border border-border/70 px-4 py-3 text-sm font-medium text-foreground hover:border-primary/30 hover:text-primary"
                    >
                      {link.label}
                    </a>
                  ))}
                </div>
              ) : null}

              <LikeButton
                type={entry.type}
                slug={entry.slug}
                initialCount={engagement.likesCount}
                initialLiked={engagement.viewerHasLiked}
                disabled={!engagement.databaseEnabled}
              />
            </div>
          </aside>
        </section>

        <section className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <article className="paper-panel px-6 py-8 lg:px-10">
            <div className="prose-political">{entry.content}</div>
          </article>

          <aside className="space-y-6">
            <div className="paper-panel px-5 py-5">
              <p className="section-kicker">Engagement</p>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div className="rounded-[24px] bg-secondary/55 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Likes
                  </p>
                  <p className="mt-2 font-heading text-4xl text-foreground">
                    {engagement.likesCount}
                  </p>
                </div>
                <div className="rounded-[24px] bg-secondary/55 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    Comments
                  </p>
                  <p className="mt-2 font-heading text-4xl text-foreground">
                    {engagement.commentsCount}
                  </p>
                </div>
              </div>
            </div>

            {relatedEntries.length > 0 ? (
              <div className="paper-panel space-y-4 px-5 py-5">
                <p className="section-kicker">Related reading</p>
                <div className="space-y-4">
                  {relatedEntries.map((related) => (
                    <ContentCard
                      key={`${related.type}-${related.slug}`}
                      entry={related}
                      variant="compact"
                    />
                  ))}
                </div>
              </div>
            ) : null}
          </aside>
        </section>

        <div className="paper-panel px-6 py-8 lg:px-8">
          <CommentSection
            type={entry.type}
            slug={entry.slug}
            comments={comments}
            databaseEnabled={engagement.databaseEnabled}
            isSignedIn={isSignedIn}
          />
        </div>
      </div>
    </div>
  );
}
