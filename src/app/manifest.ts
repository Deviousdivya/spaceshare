import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SpaceShare",
    short_name: "SpaceShare",
    description: "Rent unused business spaces by the hour, day or month.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0a7e7a",
    shortcuts: [
      { name: "Explore spaces", url: "/spaces" },
      { name: "My bookings", url: "/dashboard/trips" },
      { name: "List a space", url: "/dashboard/listings/new" },
    ],
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
