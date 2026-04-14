import type { Route } from "next";
import { redirect } from "next/navigation";

import { ModerationQueue } from "@/components/site/moderation-queue";
import { SectionHeading } from "@/components/site/section-heading";
import { getSessionUser } from "@/lib/auth";
import { hasClerk } from "@/lib/env";
import { getModerationDashboardData } from "@/lib/db/engagement";

export default async function ModerationDashboardPage() {
  const user = await getSessionUser();

  if (hasClerk && !user) {
    redirect("/sign-in" as Route);
  }

  if (user && user.role !== "admin") {
    return (
      <div className="editorial-shell py-10">
        <div className="paper-panel px-6 py-8 text-sm leading-7 text-muted-foreground">
          This dashboard is reserved for the platform administrator. Set
          `ADMIN_EMAIL` to the faculty email address to enable moderation access.
        </div>
      </div>
    );
  }

  const data = await getModerationDashboardData();

  return (
    <div className="pb-16 pt-10">
      <div className="editorial-shell space-y-8">
        <SectionHeading
          eyebrow="Moderation"
          title="Comments, engagement, and review workflow."
          description="A light-weight operations dashboard for approving comments and tracking discussion activity."
        />

        {!data.databaseEnabled ? (
          <div className="paper-panel px-6 py-8 text-sm leading-7 text-muted-foreground">
            Configure Neon Postgres to enable persistence, moderation, and
            engagement reporting.
          </div>
        ) : (
          <>
            <section className="grid gap-5 md:grid-cols-4">
              {[
                { label: "Pending", value: data.pendingCount },
                { label: "Approved", value: data.approvedCount },
                { label: "Hidden", value: data.hiddenCount },
                { label: "Rejected", value: data.rejectedCount },
              ].map((item) => (
                <div
                  key={item.label}
                  className="paper-panel rounded-[28px] px-5 py-5"
                >
                  <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
                    {item.label}
                  </p>
                  <p className="mt-3 font-heading text-5xl text-foreground">
                    {item.value}
                  </p>
                </div>
              ))}
            </section>

            <section className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="paper-panel space-y-5 px-6 py-6">
                <div>
                  <p className="section-kicker">Moderation Queue</p>
                  <h2 className="mt-2 font-heading text-3xl text-foreground">
                    Review recent comments
                  </h2>
                </div>
                <ModerationQueue items={data.queue} />
              </div>

              <aside className="paper-panel space-y-4 px-5 py-5">
                <div>
                  <p className="section-kicker">Engagement Totals</p>
                  <h2 className="mt-2 font-heading text-3xl text-foreground">
                    Most active entries
                  </h2>
                </div>
                <div className="space-y-4">
                  {data.topContent.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-[24px] border border-border/70 bg-white/75 p-4"
                    >
                      <p className="font-semibold text-foreground">{item.title}</p>
                      <p className="mt-2 text-sm text-muted-foreground">
                        {item.likesCount} likes · {item.commentsCount} comments
                      </p>
                    </div>
                  ))}
                </div>
              </aside>
            </section>
          </>
        )}
      </div>
    </div>
  );
}
