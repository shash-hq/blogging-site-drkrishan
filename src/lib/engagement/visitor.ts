import { createHmac, randomUUID } from "node:crypto";

import { cookies } from "next/headers";

import { env } from "@/lib/env";
import { type SessionUser } from "@/lib/auth";

export const VISITOR_COOKIE_NAME = "civic-ledger-visitor";

function signValue(value: string) {
  return createHmac("sha256", env.likeCookieSecret).update(value).digest("hex");
}

export function encodeVisitorToken(token: string) {
  return `${token}.${signValue(token)}`;
}

export function decodeVisitorToken(rawValue?: string | null) {
  if (!rawValue) {
    return null;
  }

  const [token, signature] = rawValue.split(".");

  if (!token || !signature || signValue(token) !== signature) {
    return null;
  }

  return token;
}

export async function readVisitorToken() {
  const cookieStore = await cookies();

  return decodeVisitorToken(cookieStore.get(VISITOR_COOKIE_NAME)?.value);
}

export function createVisitorToken() {
  return randomUUID();
}

export function getLikerKey(params: {
  user?: SessionUser | null;
  visitorToken?: string | null;
}) {
  if (params.user) {
    return `user:${params.user.clerkUserId}`;
  }

  if (params.visitorToken) {
    return `visitor:${params.visitorToken}`;
  }

  return null;
}
