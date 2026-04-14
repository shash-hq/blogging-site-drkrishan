import type { MDXComponents } from "mdx/types";

import { cn } from "@/lib/utils";

import { Callout } from "./callout";
import { CitationBlock } from "./citation-block";
import { Figure } from "./figure";
import { PDFCard } from "./pdf-card";
import { PullQuote } from "./pull-quote";

export const mdxComponents: MDXComponents = {
  h2: ({ className, ...props }) => (
    <h2 className={cn(className)} {...props} />
  ),
  p: ({ className, ...props }) => <p className={cn(className)} {...props} />,
  ul: ({ className, ...props }) => <ul className={cn(className)} {...props} />,
  ol: ({ className, ...props }) => <ol className={cn(className)} {...props} />,
  a: ({ className, ...props }) => <a className={cn(className)} {...props} />,
  PullQuote,
  CitationBlock,
  Figure,
  PDFCard,
  Callout,
};
