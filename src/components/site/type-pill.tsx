import { contentCollectionConfig, type ContentType } from "@/lib/content/types";
import { cn } from "@/lib/utils";

const palette: Record<ContentType, string> = {
  book: "bg-primary/10 text-primary border-primary/20",
  review: "bg-[rgba(94,116,78,0.12)] text-[rgba(58,81,44,0.9)] border-[rgba(94,116,78,0.2)]",
  paper: "bg-[rgba(55,91,119,0.12)] text-[rgba(39,69,94,0.94)] border-[rgba(55,91,119,0.18)]",
  article: "bg-[rgba(176,139,72,0.13)] text-[rgba(120,90,37,0.95)] border-[rgba(176,139,72,0.18)]",
  commentary: "bg-secondary text-secondary-foreground border-border/70",
};

export function TypePill({
  type,
  className,
}: {
  type: ContentType;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-[0.7rem] font-semibold uppercase tracking-[0.18em]",
        palette[type],
        className,
      )}
    >
      {contentCollectionConfig[type].label}
    </span>
  );
}
