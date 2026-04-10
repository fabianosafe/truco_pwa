import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Truco PWA",
    short_name: "Truco",
    description: "Marcador de truco offline, instalável e sem backend.",
    start_url: "/",
    display: "standalone",
    background_color: "#0e1613",
    theme_color: "#d97706",
    lang: "pt-BR",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
