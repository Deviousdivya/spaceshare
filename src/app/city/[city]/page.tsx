import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { SpacesResults } from "@/components/spaces-results";
import { parseSearchParams } from "@/lib/search-params";
import { citySlug } from "@/lib/utils";

export const revalidate = 3600;
export const dynamicParams = true;

async function resolveCity(slug: string) {
  const rows = await db.space.findMany({ where: { status: "PUBLISHED" }, distinct: ["city", "region"], select: { city: true, region: true } });
  return rows.find((r) => citySlug(r.city) === slug);
}

export async function generateStaticParams() {
  const rows = await db.space.findMany({ where: { status: "PUBLISHED" }, distinct: ["city"], select: { city: true } }).catch(() => []);
  return rows.map((r) => ({ city: citySlug(r.city) }));
}

export async function generateMetadata({ params }: { params: Promise<{ city: string }> }): Promise<Metadata> {
  const found = await resolveCity((await params).city);
  if (!found) return {};
  return {
    title: `Spaces to rent in ${found.city}, ${found.region}`,
    description: `Rent meeting rooms, kitchens, studios, storage and warehouses in ${found.city}. Book hourly, daily or monthly with instant availability.`,
    alternates: { canonical: `/city/${citySlug(found.city)}` },
  };
}

export default async function CityPage({ params, searchParams }: { params: Promise<{ city: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { city } = await params;
  const found = await resolveCity(city);
  if (!found) notFound();
  const parsed = parseSearchParams(await searchParams);
  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-bold">Spaces to rent in {found.city}, {found.region}</h1>
      <p className="mb-8 mt-2 max-w-2xl text-slate-600">Unused rooms, kitchens, studios and storage from {found.city} businesses — available by the hour, day or month.</p>
      <SpacesResults params={parsed} basePath={`/city/${city}`} fixed={{ city: found.city }} />
    </div>
  );
}
