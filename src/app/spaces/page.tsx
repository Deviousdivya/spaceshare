import type { Metadata } from "next";
import { RecentlyViewed } from "@/components/recently-viewed";
import { SearchBar } from "@/components/search-bar";
import { SpacesResults } from "@/components/spaces-results";
import { parseSearchParams } from "@/lib/search-params";

export const metadata: Metadata = {
  title: "Explore spaces to rent",
  description: "Browse meeting rooms, commercial kitchens, studios, storage and warehouses near you. Book by the hour, day or month.",
  alternates: { canonical: "/spaces" },
};

export default async function SpacesPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const raw = await searchParams;
  const params = parseSearchParams(raw);
  return (
    <div className="container-page py-8">
      <h1 className="mb-5 text-3xl font-bold">Explore spaces</h1>
      <div className="mb-8">
        {/* Re-mount when the URL changes, so removing a filter also updates the search bar. */}
        <SearchBar
          key={JSON.stringify(params)}
          compact
          initial={{ q: params.q, state: params.state, city: params.city, area: params.area, near: params.near, category: params.category, lat: params.lat?.toString(), lng: params.lng?.toString() }}
        />
      </div>
      <RecentlyViewed />
      <SpacesResults params={params} basePath="/spaces" />
    </div>
  );
}
