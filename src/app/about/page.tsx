import type { Metadata } from "next";

import { SectionHeading } from "@/components/site/section-heading";
import { siteConfig } from "@/lib/site/config";

export const metadata: Metadata = {
  title: "About",
  description: "Faculty profile, research interests, and publishing overview.",
};

export default function AboutPage() {
  return (
    <div className="pb-16 pt-10">
      <div className="editorial-shell space-y-10">
        <section className="paper-panel grid gap-10 px-6 py-8 lg:grid-cols-[1.1fr_0.9fr] lg:px-10">
          <div className="space-y-5">
            <SectionHeading
              eyebrow="Faculty Profile"
              title={siteConfig.faculty.name}
              description={`${siteConfig.faculty.title} · ${siteConfig.faculty.institution}`}
            />
            <p className="body-copy max-w-3xl">{siteConfig.faculty.longBio}</p>
            <p className="body-copy max-w-3xl">
              Based in {siteConfig.faculty.location}, the platform is designed as
              a public archive where research and commentary remain in conversation.
            </p>
          </div>

          <div className="paper-panel space-y-5 px-5 py-5">
            <div>
              <p className="section-kicker">Research Areas</p>
              <div className="mt-4 flex flex-wrap gap-2">
                {siteConfig.faculty.focusAreas.map((area) => (
                  <span
                    key={area}
                    className="rounded-full bg-secondary px-3 py-1 text-xs uppercase tracking-[0.14em] text-secondary-foreground"
                  >
                    {area}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <p className="section-kicker">Contact</p>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {siteConfig.faculty.email}
              </p>
            </div>
            <div>
              <p className="section-kicker">Positioning</p>
              <p className="mt-4 text-sm leading-7 text-muted-foreground">
                {siteConfig.faculty.affiliationLine}
              </p>
            </div>
          </div>
        </section>

        <section className="paper-panel space-y-6 px-6 py-8 lg:px-8">
          <SectionHeading
            eyebrow="Platform Rationale"
            title="A single place for scholarly work and public intervention."
            description="This site treats different forms of writing as different registers of the same intellectual project."
          />
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                title: "Books",
                body: "Long-form arguments that consolidate years of research and theoretical work.",
              },
              {
                title: "Research Papers",
                body: "Peer-reviewed and working papers that foreground evidence, method, and debate.",
              },
              {
                title: "Commentary",
                body: "Timely public writing that keeps scholarly judgment in the civic arena.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-[26px] border border-border/70 bg-white/70 p-5"
              >
                <h3 className="font-heading text-3xl text-foreground">{item.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
