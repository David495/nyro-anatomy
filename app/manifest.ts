import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Nyro Anatomy",
    short_name: "Nyro Anatomy",
    description: "Explore. Understand. Master Anatomy.",
    start_url: "/",
    display: "standalone",
    background_color: "#101B2D",
    theme_color: "#101B2D",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}
