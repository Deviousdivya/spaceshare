import { normalize } from "./text";

/** Whole-word match, so "Sector 1" never matches an address in "Sector 18". */
export const addressHasArea = (address: string, area: string) =>
  ` ${normalize(address)} `.includes(` ${normalize(area)} `);
