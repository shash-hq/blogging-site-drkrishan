"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type CommentFormProps = {
  type: string;
  slug: string;
  disabled?: boolean;
};

export function CommentForm({ type, slug, disabled }: CommentFormProps) {
  const router = useRouter();
  const [body, setBody] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!body.trim() || disabled) {
      return;
    }

    setError(null);
    setMessage(null);

    const response = await fetch("/api/comments", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type,
        slug,
        body,
      }),
    });

    const payload = await response.json();

    if (!response.ok) {
      setError(payload.error ?? "Unable to submit comment.");
      return;
    }

    setBody("");
    setMessage("Comment submitted for moderation.");
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Textarea
        value={body}
        onChange={(event) => setBody(event.target.value)}
        placeholder="Write a thoughtful, substantive comment."
        className="min-h-32 rounded-[24px] bg-white"
      />
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          Comments open as pending and appear after moderation.
        </p>
        <Button
          type="submit"
          disabled={disabled || isPending || body.trim().length === 0}
          className="h-11 rounded-full px-5"
        >
          {isPending ? "Submitting..." : "Submit Comment"}
        </Button>
      </div>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </form>
  );
}
