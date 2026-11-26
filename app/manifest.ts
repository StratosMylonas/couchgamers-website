import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "CouchGamersGR",
    short_name: "CouchGamers",
    description: "Gaming, ψυχαγωγία και pop culture από τους CouchGamers.",
    lang: "el",
    start_url: "/",
    display: "standalone",
    background_color: "#0b0809",
    theme_color: "#0b0809",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/logo-badge.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
