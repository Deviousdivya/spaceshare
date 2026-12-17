/* Demo data for local development and the public demo deployment. */
import { PrismaClient, type SpaceCategory } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();
const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=70`;

const CITIES = [
  { city: "New York", region: "NY", lat: 40.7128, lng: -74.006, streets: ["W 27th St", "Bond St", "Atlantic Ave", "Wythe Ave"] },
  { city: "San Francisco", region: "CA", lat: 37.7749, lng: -122.4194, streets: ["Howard St", "Folsom St", "Valencia St", "Mission St"] },
  { city: "Austin", region: "TX", lat: 30.2672, lng: -97.7431, streets: ["E 6th St", "S Lamar Blvd", "Congress Ave", "Airport Blvd"] },
  { city: "Chicago", region: "IL", lat: 41.8781, lng: -87.6298, streets: ["W Fulton Market", "N Milwaukee Ave", "S Halsted St", "W Lake St"] },
  { city: "Los Angeles", region: "CA", lat: 34.0522, lng: -118.2437, streets: ["S Santa Fe Ave", "Sunset Blvd", "Venice Blvd", "E 7th St"] },
  { city: "Seattle", region: "WA", lat: 47.6062, lng: -122.3321, streets: ["1st Ave S", "Pike St", "Westlake Ave", "Airport Way S"] },
];

type Tpl = {
  category: SpaceCategory;
  names: string[];
  blurb: string;
  images: string[];
  hourly?: number; daily?: number; monthly?: number;
  capacity: number; area: number; minHours: number;
  amenities: string[];
  rules: string;
  hours: [number, number]; // open, close hour
  weekend: boolean;
};

const TEMPLATES: Tpl[] = [
  {
    category: "MEETING_ROOM",
    names: ["Skyline Boardroom", "Glasshouse Meeting Suite", "The Huddle Room"],
    blurb: "A bright, quiet meeting room that sits empty most afternoons in our agency's office. Ideal for client workshops, interviews and team offsites, with a large display and fast Wi-Fi.",
    images: [U("1497366216548-37526070297c"), U("1522071820081-009f0129c71c"), U("1540575467063-178a50c2df87")],
    hourly: 45, daily: 280, capacity: 12, area: 420, minHours: 1,
    amenities: ["Wi-Fi", "Projector", "Whiteboard", "Air conditioning", "Natural light", "Wheelchair access"],
    rules: "No food in the room. Please reset chairs and wipe whiteboards before you leave.",
    hours: [8, 19], weekend: false,
  },
  {
    category: "KITCHEN",
    names: ["Prep & Co. Commercial Kitchen", "The Shared Line", "Harvest Test Kitchen"],
    blurb: "Fully licensed commercial kitchen used by our restaurant during service only. Rent it off-peak for catering prep, meal-kit batches, baking and recipe development.",
    images: [U("1556911220-bff31c812dba"), U("1577219491135-ce391730fb2c"), U("1556740749-887f6717d7e4")],
    hourly: 38, daily: 240, monthly: 2400, capacity: 6, area: 900, minHours: 3,
    amenities: ["Kitchenette", "Loading dock", "Climate control", "Restrooms", "Parking", "CCTV"],
    rules: "Food-handler certificate and liability insurance required. Clean down and sanitise all stations at the end of your booking.",
    hours: [5, 16], weekend: true,
  },
  {
    category: "STUDIO",
    names: ["Cyc Wall Photo Studio", "Echo Podcast Booth", "North Light Creative Studio"],
    blurb: "Soundproofed, well-equipped creative studio with a flexible layout. Perfect for photo and video shoots, podcast recordings and content days.",
    images: [U("1598928506311-c55ded91a20c"), U("1590650153855-d9e808231d41"), U("1598653222000-6b7b7a552625")],
    hourly: 60, daily: 420, capacity: 8, area: 650, minHours: 2,
    amenities: ["Wi-Fi", "Soundproofing", "Lighting kit", "Air conditioning", "Restrooms", "Natural light"],
    rules: "Gear is included but must be signed out and returned. Tape and paint on walls are not allowed.",
    hours: [8, 22], weekend: true,
  },
  {
    category: "STORAGE",
    names: ["Secure Inventory Cage", "Dry Storage Bays", "Climate-Controlled Unit"],
    blurb: "Locked, camera-monitored storage space inside our logistics yard. Flexible monthly terms for e-commerce stock, event gear and seasonal inventory.",
    images: [U("1604328698692-f76ea9498e76"), U("1586528116311-ad8dd3c8310d"), U("1553413077-190dd305871c")],
    daily: 45, monthly: 380, capacity: 2, area: 300, minHours: 1,
    amenities: ["CCTV", "24/7 access", "Loading dock", "Climate control", "Parking"],
    rules: "No hazardous, perishable or illegal goods. Access is by keypad code issued after booking.",
    hours: [6, 22], weekend: true,
  },
  {
    category: "WAREHOUSE",
    names: ["Fulfilment Floor A", "Pallet Racking Bay", "Cross-Dock Warehouse"],
    blurb: "Open warehouse floor with racking, dock doors and forklift access. Rent pallet positions or the whole floor for peak season, pop-up fulfilment or short-run production.",
    images: [U("1565891741441-64926e441838"), U("1586528116311-ad8dd3c8310d"), U("1553413077-190dd305871c")],
    daily: 220, monthly: 2900, capacity: 20, area: 5200, minHours: 1,
    amenities: ["Loading dock", "Forklift", "Freight elevator", "24/7 access", "CCTV", "Parking"],
    rules: "Forklift operators must hold a valid certification. Keep dock aisles clear.",
    hours: [6, 20], weekend: false,
  },
  {
    category: "OFFICE",
    names: ["Corner Day Office", "Quiet Founders' Suite", "Sunny Private Office"],
    blurb: "Private lockable office in an established consultancy. Bring a laptop and get straight to work with desks, ergonomic chairs and printing on hand.",
    images: [U("1497366811353-6870744d04b2"), U("1497215842964-222b430dc094"), U("1431540015161-0bf868a2d407")],
    hourly: 22, daily: 110, monthly: 1450, capacity: 4, area: 260, minHours: 2,
    amenities: ["Wi-Fi", "Air conditioning", "Kitchenette", "Restrooms", "Natural light", "Wheelchair access"],
    rules: "Quiet hours apply. Guests must be registered at reception.",
    hours: [8, 19], weekend: false,
  },
  {
    category: "EVENT_SPACE",
    names: ["The Loft Event Hall", "Courtyard Pop-Up Space", "Gallery Launch Room"],
    blurb: "Flexible event space with high ceilings, movable furniture and a built-in sound system. Great for product launches, workshops, supper clubs and pop-up retail.",
    images: [U("1492684223066-81342ee5ff30"), U("1519167758481-83f550bb49b3"), U("1505373877841-8d25f7d46678")],
    hourly: 120, daily: 900, capacity: 120, area: 2800, minHours: 4,
    amenities: ["Wi-Fi", "Soundproofing", "Parking", "Restrooms", "Wheelchair access", "Projector"],
    rules: "Amplified music ends at 11 PM. Decorations must not damage walls or floors.",
    hours: [9, 23], weekend: true,
  },
  {
    category: "WORKSHOP",
    names: ["Maker Bench Workshop", "Woodshop After Hours", "Fabrication Lab"],
    blurb: "Well-kept workshop with benches, hand tools and ventilation. Build prototypes, run classes or finish a production batch without buying a single machine.",
    images: [U("1581092160562-40aa08e78837"), U("1504148455328-c376907d081c"), U("1581091226825-a6a2a5aee158")],
    hourly: 30, daily: 190, monthly: 1100, capacity: 6, area: 1200, minHours: 2,
    amenities: ["Tools provided", "Wi-Fi", "Loading dock", "Parking", "CCTV", "Climate control"],
    rules: "Safety induction required on first visit. Eye and ear protection must be worn at all times.",
    hours: [7, 21], weekend: true,
  },
];

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

async function main() {
  const rand = rng(42);
  const pw = await bcrypt.hash("Passw0rd!demo", 11);

  const owners = await Promise.all(
    [
      ["Maya Okafor", "maya@spaceshare.demo", true],
      ["Daniel Reyes", "daniel@spaceshare.demo", false],
      ["Priya Nair", "priya@spaceshare.demo", true],
      ["Tom Becker", "tom@spaceshare.demo", false],
    ].map(async ([name, email, premium]) =>
      db.user.upsert({
        where: { email: email as string },
        update: {},
        create: {
          name: name as string,
          email: email as string,
          passwordHash: pw,
          bio: "Local business owner renting out spare space through SpaceShare.",
          subscription: premium
            ? { create: { plan: "PREMIUM", provider: "sandbox", currentPeriodEnd: new Date(Date.now() + 365 * 86400000) } }
            : undefined,
        },
      }),
    ),
  );
  const renter = await db.user.upsert({
    where: { email: "renter@spaceshare.demo" },
    update: {},
    create: { name: "Alex Rivera", email: "renter@spaceshare.demo", passwordHash: pw },
  });

  let created = 0;
  for (const [ci, c] of CITIES.entries()) {
    for (const [ti, t] of TEMPLATES.entries()) {
      if ((ci + ti) % 3 === 2) continue; // vary the catalogue
      const name = t.names[(ci + ti) % t.names.length];
      const slug = `${name}-${c.city}`.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
      if (await db.space.findUnique({ where: { slug } })) continue;
      const jitter = () => (rand() - 0.5) * 0.09;
      const owner = owners[(ci + ti) % owners.length];
      const days = t.weekend ? [0, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5];
      const price = (v?: number) => (v ? Math.round(v * (0.85 + rand() * 0.5)) * 100 : null);

      const space = await db.space.create({
        data: {
          slug,
          ownerId: owner.id,
          title: `${name} · ${c.city}`,
          description: t.blurb,
          category: t.category,
          status: "PUBLISHED",
          address: `${100 + Math.floor(rand() * 800)} ${c.streets[(ci + ti) % c.streets.length]}`,
          city: c.city,
          region: c.region,
          lat: c.lat + jitter(),
          lng: c.lng + jitter(),
          capacity: t.capacity,
          areaSqft: t.area,
          amenities: t.amenities,
          images: t.images,
          rules: t.rules,
          hourlyRateCents: price(t.hourly),
          dailyRateCents: price(t.daily),
          monthlyRateCents: price(t.monthly),
          minHours: t.minHours,
          availability: {
            create: days.map((weekday) => ({ weekday, openMinute: t.hours[0] * 60, closeMinute: t.hours[1] * 60 })),
          },
        },
      });
      created++;

      // A couple of completed, reviewed bookings so ratings are real database rows.
      if (rand() > 0.35) {
        const unit = space.hourlyRateCents ? "HOUR" : "DAY";
        const qty = unit === "HOUR" ? Math.max(t.minHours, 2) : 1;
        const unitPrice = (unit === "HOUR" ? space.hourlyRateCents : space.dailyRateCents)!;
        const start = new Date(Date.UTC(2026, 10, 3 + Math.floor(rand() * 20), 10));
        const end = new Date(unit === "HOUR" ? start.getTime() + qty * 3600000 : start.getTime() + 86400000);
        const sub = unitPrice * qty;
        const rating = rand() > 0.25 ? 5 : 4;
        const booking = await db.booking.create({
          data: {
            code: `SS-DEMO${ci}${ti}${Math.floor(rand() * 90 + 10)}`,
            spaceId: space.id,
            renterId: renter.id,
            unit,
            quantity: qty,
            startAt: unit === "HOUR" ? start : new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate())),
            endAt: unit === "HOUR" ? end : new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth(), start.getUTCDate() + 1)),
            subtotalCents: sub,
            renterFeeCents: Math.round(sub * 0.08),
            totalCents: sub + Math.round(sub * 0.08),
            ownerCommissionCents: Math.round(sub * 0.12),
            ownerPayoutCents: sub - Math.round(sub * 0.12),
            status: "COMPLETED",
            paidAt: start,
          },
        });
        await db.review.create({
          data: {
            bookingId: booking.id,
            spaceId: space.id,
            authorId: renter.id,
            rating,
            comment: ["Exactly as described and the host was super responsive. Would book again.", "Clean, easy to access and great value for the area. Highly recommend.", "Smooth booking and a really well-kept space. Perfect for what we needed."][Math.floor(rand() * 3)],
          },
        });
        await db.space.update({ where: { id: space.id }, data: { ratingAvg: rating, ratingCount: 1 } });
      }
    }
  }
  console.log(`Seeded ${created} spaces. Demo logins: renter@spaceshare.demo / maya@spaceshare.demo — password: Passw0rd!demo`);
}

main().finally(() => db.$disconnect());
