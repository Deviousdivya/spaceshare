/**
 * Builds src/data/in-places.json from the GeoNames India dump (CC BY 4.0).
 *
 *   curl -O https://download.geonames.org/export/dump/IN.zip && unzip IN.zip
 *   npx tsx scripts/build-places.ts IN.txt
 */
import { readFileSync, writeFileSync } from "node:fs";
import { STATES } from "../src/lib/india";
import { haversineKm } from "../src/lib/geo";

/** GeoNames admin1 codes mapped onto the state names used across the app. */
const ADMIN1: Record<string, (typeof STATES)[number]> = {
  "01": "Andaman and Nicobar Islands", "02": "Andhra Pradesh", "03": "Assam", "05": "Chandigarh", "07": "Delhi",
  "09": "Gujarat", "10": "Haryana", "11": "Himachal Pradesh", "12": "Jammu and Kashmir", "13": "Kerala",
  "14": "Lakshadweep", "16": "Maharashtra", "17": "Manipur", "18": "Meghalaya", "19": "Karnataka", "20": "Nagaland",
  "21": "Odisha", "22": "Puducherry", "23": "Punjab", "24": "Rajasthan", "25": "Tamil Nadu", "26": "Tripura",
  "28": "West Bengal", "29": "Sikkim", "30": "Arunachal Pradesh", "31": "Mizoram", "33": "Goa", "34": "Bihar",
  "35": "Madhya Pradesh", "36": "Uttar Pradesh", "37": "Chhattisgarh", "38": "Jharkhand", "39": "Uttarakhand",
  "40": "Telangana", "41": "Ladakh", "52": "Dadra and Nagar Haveli and Daman and Diu",
};

const LANDMARKS: Record<string, string> = {
  AIRP: "Airport", RSTN: "Railway station", UNIV: "University", MALL: "Shopping mall",
  MUS: "Museum", STDM: "Stadium", FT: "Fort", MNMT: "Monument",
};

type Row = { name: string; lat: number; lng: number; code: string; cls: string; state: (typeof STATES)[number]; population: number };

const rows: Row[] = readFileSync(process.argv[2] ?? "IN.txt", "utf8")
  .split("\n")
  .map((line) => line.split("\t"))
  .filter((f) => f.length > 14 && ADMIN1[f[10]])
  .map((f) => ({ name: f[2].trim(), lat: +(+f[4]).toFixed(4), lng: +(+f[5]).toFixed(4), cls: f[6], code: f[7], state: ADMIN1[f[10]], population: +f[14] }))
  .filter((r) => r.name);

/** A populated place counts as a city by size or administrative status. */
const isCity = (r: Row) =>
  r.cls === "P" && !["PPLX", "PPLQ", "PPLH", "PPLW"].includes(r.code) && (r.population >= 5000 || /^PPL(C|A|A2)$/.test(r.code));

/** Largest first, so the biggest place wins when a name repeats within a state. */
const seen = new Set<string>();
const once = (key: string) => !seen.has(key) && !!seen.add(key);
const cities = rows.filter(isCity).sort((a, b) => b.population - a.population).filter((r) => once(`c:${r.state}:${r.name.toLowerCase()}`));

/** Attach a neighbourhood or landmark to the closest city in its own state. */
function nearestCity(r: Row, maxKm: number) {
  let best: { name: string; score: number } | undefined;
  for (const c of cities) {
    if (c.state !== r.state || Math.abs(c.lat - r.lat) > 0.5 || Math.abs(c.lng - r.lng) > 0.5) continue;
    const km = haversineKm(r, c);
    // A metro's outskirts belong to the metro even when a small town is slightly closer.
    const score = km / Math.log10(Math.max(c.population, 10_000));
    if (km <= maxKm && (!best || score < best.score)) best = { name: c.name, score };
  }
  return best?.name;
}

const localities = rows
  .filter((r) => r.cls === "P" && r.code === "PPLX")
  .flatMap((r) => {
    const city = nearestCity(r, 30);
    return city && once(`l:${r.state}:${city}:${r.name.toLowerCase()}`) ? [[r.name, city, r.state, r.lat, r.lng]] : [];
  });

const landmarks = rows
  .filter((r) => LANDMARKS[r.code])
  .flatMap((r) => {
    const city = nearestCity(r, 25);
    return city && once(`m:${r.state}:${r.name.toLowerCase()}:${r.code}`) ? [[r.name, city, r.state, r.lat, r.lng, LANDMARKS[r.code]]] : [];
  });

writeFileSync(
  "src/data/in-places.json",
  JSON.stringify({ cities: cities.map((c) => [c.name, c.state, c.lat, c.lng, c.population]), localities, landmarks }),
);
console.log(`cities=${cities.length} localities=${localities.length} landmarks=${landmarks.length}`);
