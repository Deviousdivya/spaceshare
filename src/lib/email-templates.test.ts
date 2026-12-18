import { describe, expect, it } from "vitest";
import { layout } from "./email-templates";

describe("email layout", () => {
  it("escapes HTML in user-provided content", () => {
    const m = layout("Hi <b>", ['<script>alert("x")</script>'], { label: "Open", url: "https://x.test/?a=1&b=2" });
    expect(m.html).not.toContain("<script>");
    expect(m.html).toContain("&lt;script&gt;");
    expect(m.html).toContain("a=1&amp;b=2");
  });
  it("provides a plain-text alternative with the call to action", () => {
    const m = layout("Title", ["Line one"], { label: "Open", url: "https://x.test" });
    expect(m.text).toBe("Title\n\nLine one\n\nOpen: https://x.test");
  });
});
