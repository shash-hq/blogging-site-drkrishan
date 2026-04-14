import { NextResponse } from "next/server";
import { z } from "zod";

import { getSessionUser } from "@/lib/auth";
import { moderateComment } from "@/lib/db/engagement";

const moderateSchema = z.object({
  status: z.enum(["approved", "rejected", "hidden"]),
  notes: z.string().max(500).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await getSessionUser();

    if (!user) {
      return NextResponse.json({ error: "Sign in required." }, { status: 401 });
    }

    if (user.role !== "admin") {
      return NextResponse.json({ error: "Admin access required." }, { status: 403 });
    }

    const payload = moderateSchema.parse(await request.json());
    const { id } = await context.params;
    const comment = await moderateComment({
      commentId: id,
      status: payload.status,
      notes: payload.notes,
    });

    if (!comment) {
      return NextResponse.json({ error: "Comment not found." }, { status: 404 });
    }

    return NextResponse.json({ comment });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unable to moderate comment.";

    return NextResponse.json({ error: message }, { status: 503 });
  }
}
