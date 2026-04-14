import type { Route } from "next";
import Link from "next/link";

import { type PublicComment } from "@/lib/db/engagement";
import { formatDate } from "@/lib/utils";

import { CommentForm } from "./comment-form";

type CommentSectionProps = {
  type: string;
  slug: string;
  comments: PublicComment[];
  databaseEnabled: boolean;
  isSignedIn: boolean;
};

function CommentNode({ comment }: { comment: PublicComment }) {
  return (
    <article className="rounded-[24px] border border-border/70 bg-white/80 p-5">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h4 className="font-semibold text-foreground">{comment.author.name}</h4>
          <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
            {formatDate(comment.createdAt)}
          </p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-7 text-foreground/80">{comment.body}</p>
      {comment.replies.length > 0 ? (
        <div className="mt-5 space-y-4 border-l border-border pl-4">
          {comment.replies.map((reply) => (
            <CommentNode key={reply.id} comment={reply} />
          ))}
        </div>
      ) : null}
    </article>
  );
}

export function CommentSection({
  type,
  slug,
  comments,
  databaseEnabled,
  isSignedIn,
}: CommentSectionProps) {
  return (
    <section className="space-y-6">
      <div className="space-y-2">
        <p className="section-kicker">Discussion</p>
        <h3 className="font-heading text-3xl text-foreground">
          Reader comments
        </h3>
      </div>

      {!databaseEnabled ? (
        <div className="rounded-[24px] border border-dashed border-border bg-background/80 p-5 text-sm leading-7 text-muted-foreground">
          Connect Neon Postgres to enable persistent comments and moderation.
        </div>
      ) : isSignedIn ? (
        <CommentForm type={type} slug={slug} />
      ) : (
        <div className="rounded-[24px] border border-border/70 bg-white/80 p-5 text-sm leading-7 text-muted-foreground">
          <Link href={"/sign-in" as Route} className="font-semibold text-primary">
            Sign in
          </Link>{" "}
          to join the discussion.
        </div>
      )}

      <div className="space-y-4">
        {comments.length > 0 ? (
          comments.map((comment) => <CommentNode key={comment.id} comment={comment} />)
        ) : (
          <div className="rounded-[24px] border border-dashed border-border bg-background/80 p-5 text-sm leading-7 text-muted-foreground">
            No approved comments yet. The first thoughtful response can set the tone.
          </div>
        )}
      </div>
    </section>
  );
}
