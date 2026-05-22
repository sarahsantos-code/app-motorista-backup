import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "App Motorista — Cubbo",
    short_name: "Motorista",
    description: "Aplicativo do motorista para entregas Cubbo",
    start_url: "/",
    display: "standalone",
    background_color: "#1e40af",
    theme_color: "#1e40af",
    orientation: "portrait",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
    ],
    categories: ["logistics", "productivity"],
  };
}
