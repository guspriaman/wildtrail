import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WildTrail",
    short_name: "WildTrail",
    description:
      "WildTrail adalah majalah digital perjalanan alam, trail, gunung, pantai, dan visual storytelling luar ruang.",
    start_url: "/",
    display: "standalone",
    background_color: "#feffff",
    theme_color: "#1c5a41",
    icons: [
      {
        src: "/logo/logo.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/logo/logo.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/logo/logo.png",
        sizes: "180x180",
        type: "image/png",
        purpose: "any",
      },
    ],
  };
}
