import { describe, expect, it } from "vitest";
import { readEnv } from "./env";

const ok = { DATABASE_URL: "postgresql://u:p@localhost:5432/db", AUTH_SECRET: "x".repeat(32) } as unknown as NodeJS.ProcessEnv;

describe("readEnv", () => {
  it("accepts a minimal valid configuration", () => {
    expect(readEnv(ok).DATABASE_URL).toContain("postgresql://");
  });
  it("explains what is wrong", () => {
    expect(() => readEnv({ ...ok, AUTH_SECRET: "short" } as unknown as NodeJS.ProcessEnv)).toThrow(/AUTH_SECRET/);
    expect(() => readEnv({} as NodeJS.ProcessEnv)).toThrow(/DATABASE_URL/);
  });
});
