import { afterEach, describe, expect, it, vi } from "vitest";
import { rateLimit } from "./rate-limit";

afterEach(() => vi.useRealTimers());

describe("rateLimit", () => {
  it("allows up to max hits per window then blocks", () => {
    const key = `t1-${Math.random()}`;
    expect([1, 2, 3].map(() => rateLimit(key, 3, 1000))).toEqual([true, true, true]);
    expect(rateLimit(key, 3, 1000)).toBe(false);
  });
  it("recovers after the window passes and isolates keys", () => {
    vi.useFakeTimers();
    const a = `a-${Math.random()}`;
    rateLimit(a, 1, 1000);
    expect(rateLimit(a, 1, 1000)).toBe(false);
    expect(rateLimit(`b-${Math.random()}`, 1, 1000)).toBe(true);
    vi.advanceTimersByTime(1001);
    expect(rateLimit(a, 1, 1000)).toBe(true);
  });
});
