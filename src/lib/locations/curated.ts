/**
 * Business localities that renters search for, for the launch cities. Official gazetteers miss most
 * of these (numbered sectors, IT corridors), so they are maintained by hand.
 */
const sectors = (list: number[]) => list.map((n) => `Sector ${n}`);

export const CURATED_LOCALITIES: Record<string, string[]> = {
  Noida: [
    ...sectors([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 16, 18, 19, 20, 21, 22, 25, 27, 29, 30, 34, 37, 39, 41, 44, 45, 46, 47, 49, 50, 51, 52, 55, 56, 57, 58, 59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 70, 71, 72, 73, 74, 75, 76, 77, 78, 80, 81, 82, 83, 85, 88, 90, 92, 93, 94, 96, 98, 99, 100, 104, 105, 107, 108, 110, 112, 115, 117, 118, 119, 120, 121, 122, 125, 126, 127, 128, 129, 130, 131, 132, 134, 135, 136, 137, 138, 140, 142, 143, 144, 150, 151, 152, 153, 154, 155, 156, 157, 158, 159, 168]),
    "Film City", "Noida Expressway", "Atta Market", "Greater Noida", "Noida Extension",
  ],
  Gurugram: ["Cyber City", "Golf Course Road", "Golf Course Extension Road", "Udyog Vihar", "Sohna Road", "MG Road", "DLF Phase 1", "DLF Phase 3", "Manesar", ...sectors([14, 18, 29, 44, 48, 49, 56, 57])],
  Delhi: ["Connaught Place", "Nehru Place", "Okhla Phase III", "Saket", "Karol Bagh", "Lajpat Nagar", "Hauz Khas", "Dwarka", "Rohini", "Janakpuri", "Vasant Kunj", "Aerocity", "Netaji Subhash Place", "Mayur Vihar", "Jasola"],
  Mumbai: ["Andheri East", "Andheri West", "Lower Parel", "Bandra Kurla Complex", "Powai", "Goregaon", "Malad", "Vikhroli", "Dadar", "Worli", "Fort", "Chembur"],
  Bengaluru: ["Indiranagar", "Koramangala", "Whitefield", "HSR Layout", "Electronic City", "Marathahalli", "Jayanagar", "JP Nagar", "MG Road", "Bellandur", "Hebbal", "Yelahanka"],
  Hyderabad: ["Hitech City", "Gachibowli", "Banjara Hills", "Madhapur", "Jubilee Hills", "Kondapur", "Kukatpally", "Begumpet", "Secunderabad", "Financial District"],
  Chennai: ["T. Nagar", "Guindy", "OMR", "Anna Nagar", "Adyar", "Velachery", "Nungambakkam", "Porur", "Ambattur", "Sholinganallur"],
  Pune: ["Koregaon Park", "Hinjewadi", "Baner", "Kharadi", "Viman Nagar", "Hadapsar", "Aundh", "Kothrud", "Wakad", "Magarpatta"],
  Kolkata: ["Salt Lake Sector V", "Park Street", "New Town", "Ballygunge", "Rajarhat", "Howrah Maidan", "Alipore", "Gariahat"],
  Ahmedabad: ["SG Highway", "Navrangpura", "Prahlad Nagar", "Satellite", "Bodakdev", "Vastrapur", "Maninagar", "Naroda"],
  Jaipur: ["Malviya Nagar", "C-Scheme", "Vaishali Nagar", "Mansarovar", "Sitapura", "Tonk Road", "Raja Park", "Jagatpura"],
  Chandigarh: ["Sector 17", "Sector 34", "Sector 8", "Sector 22", "Sector 35", "Industrial Area Phase 1", "Industrial Area Phase 2", "IT Park", "Manimajra"],
};
