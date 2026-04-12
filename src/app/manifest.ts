import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Insta-Kit",
    short_name: "InstaKit",
    description:
      "Secure, high-performance dashboard for bulk-managing and extracting Instagram Direct Messages.",

    start_url: "/",
    scope: "/",

    display: "standalone",
    orientation: "portrait",

    background_color: "#0f172a",
    theme_color: "#0f172a",

    lang: "en",

    categories: ["productivity", "utilities"],

    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/favicon-16x16.png",
        sizes: "16x16",
        type: "image/png",
      }
    ],

    shortcuts: [
      {
        name: "Open Dashboard",
        short_name: "Dashboard",
        url: "/dashboard",
        icons: [
          {
            src: "/android-chrome-192x192.png",
            sizes: "192x192",
          },
        ],
      },
    ],
  };
}