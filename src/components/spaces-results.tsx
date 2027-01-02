import Link from "next/link";
import { SearchX, X } from "lucide-react";
import { searchSpaces, type SearchParams } from "@/lib/spaces";
import { CATEGORIES } from "@/lib/constants";
import { SpaceCardView, lowestPrice } from "./space-card";
import { SpacesMap } from "./map-lazy";

function qs(base: Record<string, string | undefined>, over: Record<string, string | undefined>) {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...base, ...over })) if (v) p.set(k, v);
  return p.toString();
}

export async function SpacesResults({
  params,
  basePath,
  fixed = {},
}: {
  params: SearchParams;
  basePath: string;
  fixed?: Partial<SearchParams>;
}) {
  const merged = { ...params, ...fixed };
  let result = await searchSpaces(merged);
  // Nothing in this exact area yet: show the rest of the city instead of a dead end.
  const widened = result.total === 0 && !!merged.area && !!merged.city;
  if (widened) result = await searchSpaces({ ...merged, area: undefined });
  // A stale or hand-edited page number shows the last page rather than "no spaces".
  if (result.items.length === 0 && result.total > 0) {
    result = await searchSpaces({ ...merged, ...(widened ? { area: undefined } : {}), page: Math.ceil(result.total / result.pageSize) });
  }
  const { items, total, page, pageSize } = result;
  const pages = Math.max(Math.ceil(total / pageSize), 1);
  const current: Record<string, string | undefined> = {
    q: params.q,
    state: params.state,
    city: fixed.city ? undefined : params.city,
    area: params.area,
    near: params.near,
    radius: params.radiusKm?.toString(),
    category: fixed.category ? undefined : params.category,
    unit: params.unit,
    minPrice: params.minPrice?.toString(),
    maxPrice: params.maxPrice?.toString(),
    capacity: params.capacity?.toString(),
    lat: params.lat?.toString(),
    lng: params.lng?.toString(),
    sort: params.sort,
  };

  const chips: { label: string; remove: Record<string, undefined> }[] = [];
  if (params.q) chips.push({ label: `“${params.q}”`, remove: { q: undefined } });
  // Removing a wider place also removes the narrower ones inside it.
  if (params.state) chips.push({ label: params.state, remove: { state: undefined, city: undefined, area: undefined } });
  if (params.city && !fixed.city) chips.push({ label: params.city, remove: { city: undefined, area: undefined } });
  if (params.area) chips.push({ label: params.area, remove: { area: undefined } });
  if (params.category && !fixed.category) chips.push({ label: CATEGORIES[params.category].label, remove: { category: undefined } });
  if (params.unit) chips.push({ label: `Per ${params.unit.toLowerCase()}`, remove: { unit: undefined } });
  if (params.minPrice) chips.push({ label: `From ₹${params.minPrice}`, remove: { minPrice: undefined } });
  if (params.maxPrice) chips.push({ label: `Up to ₹${params.maxPrice}`, remove: { maxPrice: undefined } });
  if (params.capacity) chips.push({ label: `${params.capacity}+ people`, remove: { capacity: undefined } });
  if (params.lat !== undefined) chips.push({ label: params.near ? `Near ${params.near}` : "Near me", remove: { lat: undefined, lng: undefined, near: undefined, radius: undefined } });

  const pins = items.map((s) => ({ id: s.id, slug: s.slug, title: s.title, lat: s.lat, lng: s.lng, price: lowestPrice(s)?.amount }));

  return (
    <div className="grid gap-8 lg:grid-cols-[260px_1fr]">
      <aside aria-label="Filters" className="lg:sticky lg:top-24 lg:self-start">
        <form action={basePath} className="card space-y-4 p-4">
          {/* Applying filters must not lose the place being searched. */}
          {(["q", "state", "city", "area", "near", "radius", "lat", "lng"] as const).map((k) => current[k] && <input key={k} type="hidden" name={k} value={current[k]} />)}
          {!fixed.category && (
            <div>
              <label className="label" htmlFor="f-cat">Space type</label>
              <select id="f-cat" name="category" defaultValue={params.category ?? ""} className="input">
                <option value="">All types</option>
                {Object.entries(CATEGORIES).map(([k, c]) => <option key={k} value={k}>{c.label}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label" htmlFor="f-unit">Rent by</label>
            <select id="f-unit" name="unit" defaultValue={params.unit ?? ""} className="input">
              <option value="">Any</option><option value="HOUR">Hour</option><option value="DAY">Day</option><option value="MONTH">Month</option>
            </select>
          </div>
          <div>
            <span className="label" id="f-price">Price range (₹ per unit)</span>
            <div className="grid grid-cols-2 gap-2" role="group" aria-labelledby="f-price">
              <input name="minPrice" type="number" min={0} defaultValue={params.minPrice} className="input" placeholder="Min" aria-label="Minimum price in rupees" />
              <input name="maxPrice" type="number" min={1} defaultValue={params.maxPrice} className="input" placeholder="Max" aria-label="Maximum price in rupees" />
            </div>
          </div>
          <div>
            <label className="label" htmlFor="f-cap">Min. capacity</label>
            <input id="f-cap" name="capacity" type="number" min={1} defaultValue={params.capacity} className="input" placeholder="Any" />
          </div>
          <div>
            <label className="label" htmlFor="f-sort">Sort by</label>
            <select id="f-sort" name="sort" defaultValue={params.sort ?? ""} className="input">
              <option value="">Recommended</option>
              {params.lat !== undefined && <option value="distance">Nearest</option>}
              <option value="price_asc">Price: low to high</option>
              <option value="price_desc">Price: high to low</option>
              <option value="rating">Top rated</option>
              <option value="newest">Newest</option>
            </select>
          </div>
          <button className="btn-primary w-full">Apply filters</button>
          <Link href={basePath} className="block text-center text-sm text-slate-500 hover:text-slate-800">Clear all</Link>
        </form>
      </aside>

      <section aria-live="polite">
        {chips.length > 0 && (
          <ul aria-label="Active filters" className="mb-4 flex flex-wrap gap-2">
            {chips.map((c) => (
              <li key={c.label}>
                <Link href={`${basePath}?${qs(current, c.remove)}`} className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 py-1 pl-3 pr-2 text-xs font-medium text-brand-800 hover:bg-brand-100" aria-label={`Remove filter: ${c.label}`}>
                  {c.label}<X size={12} aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
        {widened && total > 0 && (
          <p role="status" className="mb-4 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            No spaces are listed in <strong>{params.area}</strong> yet. Here is everything else in {merged.city}.
          </p>
        )}
        <p className="mb-4 text-sm text-slate-600"><strong className="text-ink">{total}</strong> space{total === 1 ? "" : "s"} found{params.lat !== undefined ? ` near ${params.near ?? "you"}` : ""}</p>
        {items.length === 0 ? (
          <div className="card grid place-items-center gap-3 px-6 py-16 text-center">
            <SearchX size={36} className="text-slate-400" />
            <h2 className="text-lg font-semibold">No spaces match these filters</h2>
            <p className="max-w-sm text-sm text-slate-600">Try widening your price range, removing a filter, or searching a nearby city.</p>
            <Link href={basePath} className="btn-secondary">Reset filters</Link>
          </div>
        ) : (
          <>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((s, i) => <SpaceCardView key={s.id} space={s} priority={i < 3} />)}
            </div>
            <div className="mt-10 h-96 overflow-hidden rounded-2xl border border-slate-200"><SpacesMap pins={pins} height={384} /></div>
            {pages > 1 && (
              <nav aria-label="Pagination" className="mt-8 flex items-center justify-center gap-2">
                {page > 1 && <Link rel="prev" className="btn-secondary" href={`${basePath}?${qs(current, { page: String(page - 1) })}`}>Previous</Link>}
                <span className="px-3 text-sm text-slate-600">Page {page} of {pages}</span>
                {page < pages && <Link rel="next" className="btn-secondary" href={`${basePath}?${qs(current, { page: String(page + 1) })}`}>Next</Link>}
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
}
