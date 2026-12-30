/** Old, colloquial and alternate spellings mapped to the city name used in listings. */
export const CITY_ALIASES: Record<string, string> = {
  bangalore: "Bengaluru", gurgaon: "Gurugram", bombay: "Mumbai", calcutta: "Kolkata", madras: "Chennai",
  poona: "Pune", mysore: "Mysuru", mangalore: "Mangaluru", trivandrum: "Thiruvananthapuram", cochin: "Kochi",
  calicut: "Kozhikode", baroda: "Vadodara", benares: "Varanasi", banaras: "Varanasi", allahabad: "Prayagraj",
  vizag: "Visakhapatnam", pondicherry: "Puducherry", simla: "Shimla", belgaum: "Belagavi", hubli: "Hubballi",
};

/** Rewrites a typed name to the canonical city, including partial aliases such as "bang". */
export function aliasTargets(query: string): string[] {
  if (query.length < 3) return [];
  return Object.entries(CITY_ALIASES)
    .filter(([alias]) => alias.startsWith(query))
    .map(([, city]) => city);
}

export const canonicalCity = (name: string) => CITY_ALIASES[name.trim().toLowerCase()] ?? name.trim();
