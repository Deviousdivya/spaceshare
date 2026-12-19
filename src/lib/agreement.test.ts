import { describe, expect, it } from "vitest";
import { buildAgreement, hashIp } from "./agreement";

const base = {
  code: "SS-ABC12345",
  spaceTitle: "Skyline Boardroom",
  address: "14 MG Road, Indiranagar, Bengaluru, Karnataka 560038",
  city: "Bengaluru",
  ownerName: "Maya Okafor",
  renterName: "Alex Rivera",
  startAt: new Date("2030-01-07T10:00:00Z"),
  endAt: new Date("2030-01-07T12:00:00Z"),
  unitLabel: "hours",
  quantity: 2,
  subtotalCents: 900000,
  currency: "INR",
  guests: 4,
  purpose: "Team workshop",
  rules: "No food in the room.",
};

describe("buildAgreement", () => {
  it("includes the parties, space, term, fee and house rules", () => {
    const { content } = buildAgreement(base);
    for (const s of ["SS-ABC12345", "Maya Okafor", "Alex Rivera", "Skyline Boardroom", "₹9,000", "Team workshop", "No food in the room.", "7 Jan 2030", "IST", "Information Technology Act, 2000", "Courts at Bengaluru"]) {
      expect(content).toContain(s);
    }
  });
  it("produces a stable SHA-256 fingerprint that changes with the content", () => {
    const a = buildAgreement(base);
    expect(a.contentHash).toMatch(/^[0-9a-f]{64}$/);
    expect(buildAgreement(base).contentHash).toBe(a.contentHash);
    expect(buildAgreement({ ...base, subtotalCents: 910000 }).contentHash).not.toBe(a.contentHash);
  });
  it("falls back to sensible defaults when optional text is missing", () => {
    const { content } = buildAgreement({ ...base, purpose: null, rules: null });
    expect(content).toContain("General business use");
    expect(content).toContain("Leave the Space clean");
  });
});

describe("hashIp", () => {
  it("is deterministic, irreversible-looking and null-safe", () => {
    expect(hashIp("203.0.113.9")).toBe(hashIp("203.0.113.9"));
    expect(hashIp("203.0.113.9")).not.toContain("203");
    expect(hashIp(null)).toBeNull();
  });
});
