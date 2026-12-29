import type { MetadataRoute } from "next";
import { db } from "@/lib/db";
import { CATEGORIES, siteUrl } from "@/lib/constants";
import { citySlug } from "@/lib/utils";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const [spaces, cities] = await Promise.all([
    db.space.findMany({ where: { status: "PUBLISHED" }, select: { slug: true, updatedAt: true }, orderBy: { updatedAt: "desc" }, take: 45000 }),
    db.space.findMany({ where: { status: "PUBLISHED" }, distinct: ["city"], select: { city: true } }),
  ]);
  return [
    { url: base, changeFrequency: "daily", priority: 1 },
    { url: `${base}/spaces`, changeFrequency: "hourly", priority: 0.9 },
    { url: `${base}/host`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/pricing`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${base}/faq`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${base}/contact`, changeFrequency: "yearly", priority: 0.3 },
    ...Object.values(CATEGORIES).map((c) => ({ url: `${base}/category/${c.slug}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...cities.map((c) => ({ url: `${base}/city/${citySlug(c.city)}`, changeFrequency: "daily" as const, priority: 0.8 })),
    ...spaces.map((s) => ({ url: `${base}/spaces/${s.slug}`, lastModified: s.updatedAt, changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
