import { auth, currentUser } from "@clerk/nextjs/server";

import { env, hasClerk } from "@/lib/env";

export type SessionUser = {
  clerkUserId: string;
  email: string | null;
  displayName: string;
  imageUrl: string | null;
  role: "admin" | "reader";
};

function getDisplayName(params: {
  firstName?: string | null;
  lastName?: string | null;
  username?: string | null;
}) {
  const fullName = [params.firstName, params.lastName]
    .filter(Boolean)
    .join(" ")
    .trim();

  return fullName || params.username || "Reader";
}

export async function getSessionUser(): Promise<SessionUser | null> {
  if (!hasClerk) {
    return null;
  }

  const authResult = await auth();

  if (!authResult.userId) {
    return null;
  }

  const user = await currentUser();

  if (!user) {
    return null;
  }

  const email =
    user.emailAddresses.find(
      (entry) => entry.id === user.primaryEmailAddressId,
    )?.emailAddress ??
    user.emailAddresses.at(0)?.emailAddress ??
    null;
  const role =
    env.adminEmail && email?.toLowerCase() === env.adminEmail.toLowerCase()
      ? "admin"
      : "reader";

  return {
    clerkUserId: authResult.userId,
    email,
    displayName: getDisplayName({
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username,
    }),
    imageUrl: user.imageUrl ?? null,
    role,
  };
}

export async function isAdminUser() {
  const user = await getSessionUser();

  return user?.role === "admin";
}
