import { SignUp } from "@clerk/nextjs";

import { hasClerk } from "@/lib/env";

export default function SignUpPage() {
  return (
    <div className="editorial-shell flex min-h-[70vh] items-center justify-center py-10">
      <div className="paper-panel w-full max-w-xl px-6 py-8">
        {hasClerk ? (
          <SignUp />
        ) : (
          <div className="space-y-3 text-center">
            <p className="section-kicker">Authentication</p>
            <h1 className="font-heading text-4xl text-foreground">
              Clerk is not configured yet
            </h1>
            <p className="text-sm leading-7 text-muted-foreground">
              Add Clerk keys to enable account creation and commenting.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
