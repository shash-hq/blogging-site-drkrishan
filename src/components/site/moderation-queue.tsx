"use client";

import { useState } from "react";

import type { ModerationQueueItem } from "@/lib/db/engagement";
import { formatDate } from "@/lib/utils";

import { Button } from "../ui/button";

type ModerationQueueProps = {
  items: ModerationQueueItem[];
};

export function ModerationQueue({ items }: ModerationQueueProps) {
  const [queue, setQueue] = useState(items);
  const [message, setMessage] = useState<string | null>(null);

  async function moderate(commentId: string, status: "approved" | "rejected" | "hidden") {
    setMessage(null);
    const response = await fetch(`/api/comments/${commentId}/moderate`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status }),
    });

    const payload = await response.json();

    if (!response.ok) {
      setMessage(payload.error ?? "Unable to update comment.");
      return;
    }

    setQueue((current) =>
      current.map((item) =>
        item.id === commentId ? { ...item, status: payload.comment.status } : item,
      ),
    );
    setMessage(`Comment marked as ${status}.`);
  }

  return (
    <div className="space-y-4">
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      {queue.map((item) => (
        <article
          key={item.id}
          className="rounded-[24px] border border-border/70 bg-white/80 p-5"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-3">
              <div className="space-y-1">
                <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                  {item.status} · {formatDate(item.createdAt)}
                </p>
                <h3 className="font-semibold text-foreground">{item.contentTitle}</h3>
                <p className="text-sm text-muted-foreground">
                  Comment by {item.authorName}
                </p>
              </div>
              <p className="text-sm leading-7 text-foreground/80">{item.body}</p>
            </div>

            <div className="flex shrink-0 flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                onClick={() => moderate(item.id, "approved")}
              >
                Approve
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => moderate(item.id, "hidden")}
              >
                Hide
              </Button>
              <Button
                type="button"
                size="sm"
                variant="destructive"
                onClick={() => moderate(item.id, "rejected")}
              >
                Reject
              </Button>
            </div>
          </div>
        </article>
      ))}
    </div>
  );
}
