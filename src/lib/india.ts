/** India-specific reference data used across forms, search and seeding. */
export const COUNTRY = "IN" as const;
export const CURRENCY = "INR" as const;
export const TIMEZONE_LABEL = "IST";
export const GST_RATE = 0.18;

/** Rough bounding box of India incl. islands; used to reject out-of-country coordinates. */
export const INDIA_BOUNDS = { minLat: 6.4, maxLat: 37.6, minLng: 68.0, maxLng: 97.5 } as const;
export const INDIA_CENTER: [number, number] = [22.9734, 78.6569];

export const STATES = [
  "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana",
  "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur",
  "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana",
  "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal",
  "Andaman and Nicobar Islands", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi",
  "Jammu and Kashmir", "Ladakh", "Lakshadweep", "Puducherry",
] as const;

export type CityInfo = { city: string; state: (typeof STATES)[number]; lat: number; lng: number; areas: string[] };

export const CITIES: CityInfo[] = [
  { city: "Mumbai", state: "Maharashtra", lat: 19.076, lng: 72.8777, areas: ["Andheri East", "Lower Parel", "Bandra Kurla Complex", "Powai"] },
  { city: "Delhi", state: "Delhi", lat: 28.6139, lng: 77.209, areas: ["Connaught Place", "Nehru Place", "Okhla Phase III", "Saket"] },
  { city: "Bengaluru", state: "Karnataka", lat: 12.9716, lng: 77.5946, areas: ["Indiranagar", "Koramangala", "Whitefield", "HSR Layout"] },
  { city: "Hyderabad", state: "Telangana", lat: 17.385, lng: 78.4867, areas: ["Hitech City", "Gachibowli", "Banjara Hills", "Madhapur"] },
  { city: "Chennai", state: "Tamil Nadu", lat: 13.0827, lng: 80.2707, areas: ["T. Nagar", "Guindy", "OMR", "Anna Nagar"] },
  { city: "Pune", state: "Maharashtra", lat: 18.5204, lng: 73.8567, areas: ["Koregaon Park", "Hinjewadi", "Baner", "Kharadi"] },
  { city: "Kolkata", state: "West Bengal", lat: 22.5726, lng: 88.3639, areas: ["Salt Lake Sector V", "Park Street", "New Town", "Ballygunge"] },
  { city: "Ahmedabad", state: "Gujarat", lat: 23.0225, lng: 72.5714, areas: ["SG Highway", "Navrangpura", "Prahlad Nagar", "Satellite"] },
  { city: "Jaipur", state: "Rajasthan", lat: 26.9124, lng: 75.7873, areas: ["Malviya Nagar", "C-Scheme", "Vaishali Nagar", "Mansarovar"] },
  { city: "Gurugram", state: "Haryana", lat: 28.4595, lng: 77.0266, areas: ["Cyber City", "Golf Course Road", "Udyog Vihar", "Sohna Road"] },
  { city: "Noida", state: "Uttar Pradesh", lat: 28.5355, lng: 77.391, areas: ["Sector 62", "Sector 18", "Sector 135", "Greater Noida"] },
  { city: "Chandigarh", state: "Chandigarh", lat: 30.7333, lng: 76.7794, areas: ["Sector 17", "Industrial Area Phase 1", "Sector 34", "Mohali"] },
];

export const PIN_REGEX = /^[1-9][0-9]{5}$/;
export const GSTIN_REGEX = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
export const IN_MOBILE_REGEX = /^(\+91[\s-]?)?[6-9][0-9]{9}$/;

export const isInIndia = (lat: number, lng: number) =>
  lat >= INDIA_BOUNDS.minLat && lat <= INDIA_BOUNDS.maxLat && lng >= INDIA_BOUNDS.minLng && lng <= INDIA_BOUNDS.maxLng;
