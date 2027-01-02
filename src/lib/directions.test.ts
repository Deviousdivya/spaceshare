import { expect, it } from "vitest";
import { directionsUrl } from "./directions";

it("links to directions for the coordinates", () => {
  expect(directionsUrl(28.61, 77.2)).toBe("https://www.google.com/maps/dir/?api=1&destination=28.61,77.2");
});
