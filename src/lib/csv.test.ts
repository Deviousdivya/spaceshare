import { describe, expect, it } from "vitest";
import { toCsv } from "./csv";

describe("toCsv", () => {
  it("quotes commas, quotes and newlines", () => {
    expect(toCsv([["a,b", 'say "hi"', "x\ny"]])).toBe('"a,b","say ""hi""","x\ny"'.replace("\n", "\n"));
  });
  it("renders null and undefined as empty cells", () => {
    expect(toCsv([[1, null, undefined, "z"]])).toBe("1,,,z");
  });
  it("neutralises formula injection", () => {
    expect(toCsv([["=SUM(A1:A9)", "+1", "-2", "@cmd"]])).toBe("'=SUM(A1:A9),'+1,'-2,'@cmd");
  });
});
