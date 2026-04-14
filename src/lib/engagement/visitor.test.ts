import { describe, expect, it } from "vitest";

import {
  decodeVisitorToken,
  encodeVisitorToken,
  getLikerKey,
} from "@/lib/engagement/visitor";

describe("visitor identity helpers", () => {
  it("round-trips signed visitor tokens", () => {
    const token = "visitor-123";
    const encoded = encodeVisitorToken(token);

    expect(decodeVisitorToken(encoded)).toBe(token);
    expect(decodeVisitorToken(`${token}.tampered`)).toBeNull();
  });

  it("prefers authenticated identities when building liker keys", () => {
    const likerKey = getLikerKey({
      user: {
        clerkUserId: "user_123",
        email: "faculty@example.edu",
        displayName: "Dr. Krishan Kumar",
        imageUrl: null,
        role: "admin",
      },
      visitorToken: "visitor-123",
    });

    expect(likerKey).toBe("user:user_123");
  });
});
