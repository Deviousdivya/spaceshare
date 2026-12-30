/** Lower-case, accent-free, single-spaced form used for every location comparison. */
export function normalize(input: string) {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

/**
 * How well a normalised name matches a normalised query; lower is better, null is no match.
 * 0 exact, 1 name starts with it, 2 a later word starts with it, 3 found inside (3+ letters only).
 */
export function matchRank(name: string, query: string): 0 | 1 | 2 | 3 | null {
  if (!query) return null;
  if (name === query) return 0;
  if (name.startsWith(query)) return 1;
  if (name.includes(` ${query}`)) return 2;
  if (query.length >= 3 && name.includes(query)) return 3;
  return null;
}

/** Splits `label` around the part matching `query`, for highlighting. */
export function highlightParts(label: string, query: string): [string, string, string] {
  const needle = query.trim().toLowerCase();
  const at = needle ? label.toLowerCase().indexOf(needle) : -1;
  if (at < 0) return [label, "", ""];
  return [label.slice(0, at), label.slice(at, at + needle.length), label.slice(at + needle.length)];
}
