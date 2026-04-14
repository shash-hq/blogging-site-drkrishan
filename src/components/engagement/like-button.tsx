"use client";

import { useState } from "react";
import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";

type LikeButtonProps = {
  type: string;
  slug: string;
  initialCount: number;
  initialLiked: boolean;
  disabled?: boolean;
};

export function LikeButton({
  type,
  slug,
  initialCount,
  initialLiked,
  disabled,
}: LikeButtonProps) {
  const [likesCount, setLikesCount] = useState(initialCount);
  const [liked, setLiked] = useState(initialLiked);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleToggle() {
    if (disabled || isPending) {
      return;
    }

    setIsPending(true);
    setError(null);

    try {
      const response = await fetch("/api/likes/toggle", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ type, slug }),
      });

      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload.error ?? "Unable to update like.");
      }

      setLiked(payload.liked);
      setLikesCount(payload.likesCount);
    } catch (caughtError) {
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : "Unable to update like.",
      );
    } finally {
      setIsPending(false);
    }
  }

  return (
    <div className="space-y-2">
      <Button
        type="button"
        onClick={handleToggle}
        disabled={disabled || isPending}
        variant={liked ? "default" : "outline"}
        className="h-11 rounded-full px-5"
      >
        <Heart className={liked ? "fill-current" : ""} />
        {liked ? "Liked" : "Like this piece"}
        <span className="rounded-full bg-black/8 px-2 py-0.5 text-xs text-current/80">
          {likesCount}
        </span>
      </Button>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
