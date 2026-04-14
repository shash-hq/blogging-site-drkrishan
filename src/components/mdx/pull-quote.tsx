export function PullQuote({ children }: { children: React.ReactNode }) {
  return (
    <blockquote className="my-10 border-l-2 border-primary/35 pl-6 font-heading text-3xl leading-tight text-foreground/90 md:text-[2.4rem]">
      {children}
    </blockquote>
  );
}
