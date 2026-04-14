import { FileText } from "lucide-react";

export function PDFCard({
  title,
  href,
  description,
}: {
  title: string;
  href: string;
  description: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="my-8 flex items-start gap-4 rounded-[28px] border border-border/75 bg-white px-6 py-5 shadow-[0_18px_40px_rgba(80,62,46,0.08)] transition hover:-translate-y-0.5 hover:border-primary/25"
    >
      <span className="flex size-12 items-center justify-center rounded-2xl bg-primary/12 text-primary">
        <FileText className="size-5" />
      </span>
      <span className="block">
        <span className="block font-semibold text-foreground">{title}</span>
        <span className="mt-1 block text-sm leading-7 text-muted-foreground">
          {description}
        </span>
      </span>
    </a>
  );
}
