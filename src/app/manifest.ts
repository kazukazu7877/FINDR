import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FINDR - Campus Lost & Found Intelligence",
    short_name: "FINDR",
    description: "AI-assisted lost and found verification platform for university campus.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F7F2",
    theme_color: "#286B65",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
