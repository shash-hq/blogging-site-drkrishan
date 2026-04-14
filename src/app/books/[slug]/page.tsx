import type { Metadata } from "next";

import {
  generateContentMetadata,
  generateContentStaticParams,
  renderContentPage,
} from "@/lib/content/page";

type RouteProps = {
  params: Promise<{ slug: string }>;
};

export async function generateStaticParams() {
  return generateContentStaticParams("book");
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;

  return generateContentMetadata("book", slug);
}

export default async function BookDetailPage({ params }: RouteProps) {
  const { slug } = await params;

  return renderContentPage("book", slug);
}
