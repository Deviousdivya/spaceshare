export type RecentSpace = { slug: string; title: string; city: string; image: string; price: string | null };

export const RECENT_KEY = "spaceshare:recent";
export const RECENT_LIMIT = 6;

/** Puts `item` first, removes any earlier entry for the same space and caps the list length. */
export function pushRecent(list: RecentSpace[], item: RecentSpace, limit = RECENT_LIMIT): RecentSpace[] {
  return [item, ...list.filter((entry) => entry.slug !== item.slug)].slice(0, limit);
}

/** Parses stored JSON defensively: anything malformed is dropped rather than thrown. */
export function parseRecent(raw: string | null): RecentSpace[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data
      .filter((e): e is RecentSpace => !!e && typeof e.slug === "string" && typeof e.title === "string" && typeof e.city === "string" && typeof e.image === "string" && (e.price === null || typeof e.price === "string"))
      .slice(0, RECENT_LIMIT);
  } catch {
    return [];
  }
}
