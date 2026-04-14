export function Figure({
  src,
  alt,
  caption,
}: {
  src: string;
  alt: string;
  caption: string;
}) {
  return (
    <figure className="my-10 overflow-hidden rounded-[30px] border border-border/70 bg-white p-3 shadow-[0_18px_48px_rgba(85,68,47,0.08)]">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt={alt}
        className="h-[18rem] w-full rounded-[22px] object-cover md:h-[28rem]"
      />
      <figcaption className="px-2 pt-4 text-sm leading-7 text-muted-foreground">
        {caption}
      </figcaption>
    </figure>
  );
}
