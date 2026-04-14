export function CitationBlock({ citation }: { citation: string }) {
  return (
    <div className="my-8 rounded-[26px] border border-border/80 bg-secondary/45 px-6 py-5 text-sm leading-7 text-foreground/75">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        Citation
      </p>
      <p className="mt-3">{citation}</p>
    </div>
  );
}
