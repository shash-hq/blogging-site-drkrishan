import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth";
import { getContentEntry, contentTypes } from "@/lib/content";
import { createComment, getApprovedComments } from "@/lib/db/engagement";

const commentQuerySchema = z.object({
  type: z.enum(contentTypes),
  slug: z.string().min(1),
});

const createCommentSchema = commentQuerySchema.extend({
  body: z.string().trim().min(12).max(4000),
  parentId: z.string().uuid().nullable().optional(),
});

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const payload = commentQuerySchema.parse({
      type: searchParams.get("type"),
      slug: searchParams.get("slug"),
    });
    const entry = await getContentEntry(payload.type, payload.slug);

    if (!entry) {
      return NextResponse.json({ error: "Content entry not found." }, { status: 404 });
    }

    const comments = await getApprovedComments(entry);

    return NextResponse.json({ comments });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to load comments.";

    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: "Sign in to comment." }, { status: 401 });
    }

    const payload = createCommentSchema.parse(await request.json());
    const entry = await getContentEntry(payload.type, payload.slug);

    if (!entry) {
      return NextResponse.json({ error: "Content entry not found." }, { status: 404 });
    }

    const comment = await createComment({
      entry,
      user,
      body: payload.body,
      parentId: payload.parentId,
    });

    return NextResponse.json({ comment }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to submit comment.";

    return NextResponse.json({ error: message }, { status: 503 });
  }
}
