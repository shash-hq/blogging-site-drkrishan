export function Callout({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="my-8 rounded-[28px] border border-primary/15 bg-primary/6 p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-primary/80">
        {title}
      </p>
      <div className="mt-3 text-base leading-8 text-foreground/80">{children}</div>
    </div>
  );
}
