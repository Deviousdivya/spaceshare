import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SpacesResults } from "@/components/spaces-results";
import { CATEGORIES, CATEGORY_BY_SLUG } from "@/lib/constants";
import { parseSearchParams } from "@/lib/search-params";

export const revalidate = 3600;

export function generateStaticParams() {
  return Object.values(CATEGORIES).map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const key = CATEGORY_BY_SLUG[slug];
  if (!key) return {};
  const c = CATEGORIES[key];
  return {
    title: `${c.label} for rent by the hour, day or month`,
    description: `${c.blurb} Compare prices, availability and reviews, then book instantly on SpaceShare.`,
    alternates: { canonical: `/category/${slug}` },
  };
}

export default async function CategoryPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { slug } = await params;
  const key = CATEGORY_BY_SLUG[slug];
  if (!key) notFound();
  const c = CATEGORIES[key];
  const parsed = parseSearchParams(await searchParams);

  return (
    <div className="container-page py-10">
      <p className="text-4xl">{c.emoji}</p>
      <h1 className="mt-2 text-3xl font-bold">{c.label} for rent</h1>
      <p className="mb-8 mt-2 max-w-2xl text-slate-600">{c.blurb}</p>
      <SpacesResults params={parsed} basePath={`/category/${slug}`} fixed={{ category: key }} />
    </div>
  );
}
