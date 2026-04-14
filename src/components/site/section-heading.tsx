type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description?: string;
};

export function SectionHeading({
  eyebrow,
  title,
  description,
}: SectionHeadingProps) {
  return (
    <div className="space-y-3">
      <p className="section-kicker">{eyebrow}</p>
      <div className="space-y-3">
        <h2 className="section-title max-w-3xl">{title}</h2>
        {description ? (
          <p className="body-copy max-w-3xl text-balance text-muted-foreground">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}
