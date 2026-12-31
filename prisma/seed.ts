/* Demo data for local development and the public demo deployment. */
import { PrismaClient, type SpaceCategory } from "@prisma/client";
import bcrypt from "bcryptjs";
import { CITIES } from "../src/lib/india";
import { computeQuote } from "../src/lib/pricing";

const db = new PrismaClient();
const U = (id: string) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1400&q=70`;

const PINCODES: Record<string, string[]> = {
  Mumbai: ["400069", "400013", "400051", "400076"], Delhi: ["110001", "110019", "110020", "110017"],
  Bengaluru: ["560038", "560034", "560066", "560102"], Hyderabad: ["500081", "500032", "500034", "500081"],
  Chennai: ["600017", "600032", "600096", "600040"], Pune: ["411001", "411057", "411045", "411014"],
  Kolkata: ["700091", "700016", "700156", "700019"], Ahmedabad: ["380015", "380009", "380015", "380015"],
  Jaipur: ["302017", "302001", "302021", "302020"], Gurugram: ["122002", "122002", "122015", "122018"],
  Noida: ["201309", "201301", "201305", "201310"], Chandigarh: ["160017", "160002", "160022", "160101"],
};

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
    hourly: 600, daily: 4500, capacity: 12, area: 420, minHours: 1,
    amenities: ["Wi-Fi", "Projector", "Whiteboard", "Air conditioning", "Power backup", "Lift", "Chai & water"],
    rules: "No food in the room. Please reset chairs and wipe whiteboards before you leave.",
    hours: [8, 19], weekend: false,
  },
  {
    category: "KITCHEN",
    names: ["Rasoi Cloud Kitchen", "The Shared Tandoor Line", "Masala Test Kitchen"],
    blurb: "FSSAI-licensed commercial kitchen used by our restaurant only during service hours. Rent it off-peak for cloud kitchen batches, catering prep, tiffin services, baking and recipe development. Gas and induction stations, cold storage and hygiene audit records included.",
    images: [U("1556911220-bff31c812dba"), U("1577219491135-ce391730fb2c"), U("1556740749-887f6717d7e4")],
    hourly: 350, daily: 2500, monthly: 45000, capacity: 6, area: 900, minHours: 3,
    amenities: ["Kitchenette", "Loading dock", "Power backup", "Fire safety compliant", "Two-wheeler parking", "CCTV"],
    rules: "A valid FSSAI registration or licence for your food business is required. Clean down and sanitise all stations at the end of your booking.",
    hours: [5, 16], weekend: true,
  },
  {
    category: "STUDIO",
    names: ["Cyc Wall Photo Studio", "Echo Podcast Booth", "North Light Creative Studio"],
    blurb: "Soundproofed, well-equipped creative studio with a flexible layout. Perfect for photo and video shoots, podcast recordings and content days.",
    images: [U("1598928506311-c55ded91a20c"), U("1590650153855-d9e808231d41"), U("1598653222000-6b7b7a552625")],
    hourly: 1200, daily: 8000, capacity: 8, area: 650, minHours: 2,
    amenities: ["Wi-Fi", "Soundproofing", "Lighting kit", "Air conditioning", "Restrooms", "Natural light"],
    rules: "Gear is included but must be signed out and returned. Tape and paint on walls are not allowed.",
    hours: [8, 22], weekend: true,
  },
  {
    category: "STORAGE",
    names: ["Secure Godown Cage", "Dry Storage Bays", "Climate-Controlled Unit"],
    blurb: "Locked, camera-monitored storage space inside our logistics yard. Flexible monthly terms for D2C e-commerce stock, event gear and festive-season inventory.",
    images: [U("1604328698692-f76ea9498e76"), U("1586528116311-ad8dd3c8310d"), U("1553413077-190dd305871c")],
    daily: 400, monthly: 6500, capacity: 2, area: 300, minHours: 1,
    amenities: ["CCTV", "24/7 access", "Loading dock", "Climate control", "Parking"],
    rules: "No hazardous, perishable or illegal goods. Access is by keypad code issued after booking.",
    hours: [6, 22], weekend: true,
  },
  {
    category: "WAREHOUSE",
    names: ["Fulfilment Floor A", "Pallet Racking Bay", "Cross-Dock Warehouse"],
    blurb: "Open warehouse floor with racking, dock doors and forklift access. Rent pallet positions or the whole floor for peak season, pop-up fulfilment or short-run production.",
    images: [U("1565891741441-64926e441838"), U("1586528116311-ad8dd3c8310d"), U("1553413077-190dd305871c")],
    daily: 3500, monthly: 55000, capacity: 20, area: 5200, minHours: 1,
    amenities: ["Loading dock", "Forklift", "Freight elevator", "24/7 access", "CCTV", "Power backup"],
    rules: "Forklift operators must hold a valid certification. Keep dock aisles clear.",
    hours: [6, 20], weekend: false,
  },
  {
    category: "OFFICE",
    names: ["Corner Day Office", "Quiet Founders' Suite", "Sunny Private Office"],
    blurb: "Private lockable office in an established consultancy. Bring a laptop and get straight to work with desks, ergonomic chairs and printing on hand.",
    images: [U("1497366811353-6870744d04b2"), U("1497215842964-222b430dc094"), U("1431540015161-0bf868a2d407")],
    hourly: 250, daily: 1500, monthly: 15000, capacity: 4, area: 260, minHours: 2,
    amenities: ["Wi-Fi", "Air conditioning", "Kitchenette", "Restrooms", "Natural light", "Wheelchair access"],
    rules: "Quiet hours apply. Guests must be registered at reception.",
    hours: [8, 19], weekend: false,
  },
  {
    category: "EVENT_SPACE",
    names: ["The Loft Event Hall", "Courtyard Pop-Up Space", "Gallery Launch Room"],
    blurb: "Flexible event space with high ceilings, movable furniture and a built-in sound system. Great for product launches, workshops, supper clubs and pop-up retail.",
    images: [U("1492684223066-81342ee5ff30"), U("1519167758481-83f550bb49b3"), U("1505373877841-8d25f7d46678")],
    hourly: 3500, daily: 25000, capacity: 120, area: 2800, minHours: 4,
    amenities: ["Wi-Fi", "Soundproofing", "Parking", "Restrooms", "Wheelchair access", "Projector"],
    rules: "Amplified music ends at 10 PM as per local noise regulations. Decorations must not damage walls or floors.",
    hours: [9, 23], weekend: true,
  },
  {
    category: "WORKSHOP",
    names: ["Maker Bench Workshop", "Woodshop After Hours", "Fabrication Lab"],
    blurb: "Well-kept workshop with benches, hand tools and ventilation. Build prototypes, run classes or finish a production batch without buying a single machine.",
    images: [U("1581092160562-40aa08e78837"), U("1504148455328-c376907d081c"), U("1581091226825-a6a2a5aee158")],
    hourly: 500, daily: 3500, monthly: 20000, capacity: 6, area: 1200, minHours: 2,
    amenities: ["Tools provided", "Wi-Fi", "Loading dock", "Parking", "CCTV", "Climate control"],
    rules: "Safety induction required on first visit. Eye and ear protection must be worn at all times.",
    hours: [7, 21], weekend: true,
  },
];

/** Seeded pseudo-random generator, so demo data is the same on every run. */
function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296);
}

/** `npm run db:seed -- --reset-demo` removes previous demo data (users @spaceshare.demo and their spaces) first. */
async function resetDemo() {
  const demo = await db.user.findMany({ where: { email: { endsWith: "@spaceshare.demo" } }, select: { id: true } });
  const ids = demo.map((u) => u.id);
  await db.booking.deleteMany({ where: { OR: [{ renterId: { in: ids } }, { space: { ownerId: { in: ids } } }] } });
  await db.space.deleteMany({ where: { ownerId: { in: ids } } });
  await db.user.deleteMany({ where: { id: { in: ids } } });
  console.log(`Removed demo data for ${ids.length} users`);
}

async function main() {
  if (process.argv.includes("--reset-demo")) await resetDemo();
  const rand = rng(42);
  const pw = await bcrypt.hash("Passw0rd!demo", 11);

  const owners = await Promise.all(
    [
      ["Ananya Iyer", "maya@spaceshare.demo", true],
      ["Rohan Mehta", "daniel@spaceshare.demo", false],
      ["Priya Nair", "priya@spaceshare.demo", true],
      ["Imran Qureshi", "tom@spaceshare.demo", false],
    ].map(async ([name, email, premium]) =>
      db.user.upsert({
        where: { email: email as string },
        update: {},
        create: {
          name: name as string,
          email: email as string,
          passwordHash: pw,
          bio: "Local business owner renting out spare space through SpaceShare in India.",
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
    create: { name: "Aarav Sharma", email: "renter@spaceshare.demo", passwordHash: pw },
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
      const price = (v?: number) => (v ? Math.round((v * (0.85 + rand() * 0.5)) / 50) * 50 * 100 : null);

      const space = await db.space.create({
        data: {
          slug,
          ownerId: owner.id,
          title: `${name} · ${c.city}`,
          description: t.blurb,
          category: t.category,
          status: "PUBLISHED",
          address: `${10 + Math.floor(rand() * 190)}, ${c.areas[(ci + ti) % c.areas.length]}`,
          pincode: PINCODES[c.city][(ci + ti) % 4],
          city: c.city,
          region: c.state,
          country: "IN",
          currency: "INR",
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
        const q = computeQuote(space, unit, qty, "FREE");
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
            subtotalCents: q.subtotalCents,
            renterFeeCents: q.renterFeeCents,
            renterGstCents: q.renterGstCents,
            totalCents: q.totalCents,
            ownerCommissionCents: q.ownerCommissionCents,
            commissionGstCents: q.commissionGstCents,
            ownerPayoutCents: q.ownerPayoutCents,
            currency: "INR",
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
  console.log(`Seeded ${created} spaces. Demo logins: renter@spaceshare.demo / maya@spaceshare.demo (password: Passw0rd!demo)`);
}

main().finally(() => db.$disconnect());
