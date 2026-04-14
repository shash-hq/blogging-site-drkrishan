import { ClerkProvider } from "@clerk/nextjs";

import { hasClerk } from "@/lib/env";

export function AppProviders({ children }: { children: React.ReactNode }) {
  if (!hasClerk) {
    return children;
  }

  return <ClerkProvider>{children}</ClerkProvider>;
}
