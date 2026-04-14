import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth";
import { getContentEntry, contentTypes } from "@/lib/content";
import { toggleLike } from "@/lib/db/engagement";
import {
  createVisitorToken,
  encodeVisitorToken,
  getLikerKey,
  readVisitorToken,
  VISITOR_COOKIE_NAME,
} from "@/lib/engagement/visitor";

const likeSchema = z.object({
  type: z.enum(contentTypes),
  slug: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const payload = likeSchema.parse(await request.json());
    const entry = await getContentEntry(payload.type, payload.slug);

    if (!entry) {
      return NextResponse.json({ error: "Content entry not found." }, { status: 404 });
    }

    const user = await getSessionUser();
    const existingVisitorToken = await readVisitorToken();
    const visitorToken = user
      ? null
      : existingVisitorToken ?? createVisitorToken();
    const likerKey = getLikerKey({ user, visitorToken });

    if (!likerKey) {
      return NextResponse.json({ error: "Unable to identify visitor." }, { status: 400 });
    }

    const result = await toggleLike({
      entry,
      likerKey,
      user,
      visitorToken,
    });
    const response = NextResponse.json({
      liked: result.liked,
      likesCount: result.likesCount,
      commentsCount: result.commentsCount,
    });

    if (!user && visitorToken && !existingVisitorToken) {
      response.cookies.set(VISITOR_COOKIE_NAME, encodeVisitorToken(visitorToken), {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 * 60 * 24 * 365,
        path: "/",
      });
    }

    return response;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to update like.";

    return NextResponse.json({ error: message }, { status: 503 });
  }
}
