export type PlaceType = "city" | "locality" | "landmark";

export type Suggestion = {
  type: PlaceType;
  /** Place name shown to the user, e.g. "Sector 62". */
  name: string;
  city: string;
  state: string;
  /** Landmarks and gazetteer localities carry coordinates for radius search. */
  lat?: number;
  lng?: number;
  /** e.g. "Airport" or "Railway station". */
  kind?: string;
  /** Published listings at this place. */
  count: number;
};
