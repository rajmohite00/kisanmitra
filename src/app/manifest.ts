import type { MetadataRoute } from "next";
import { BRAND } from "@frontend/lib/config/brand";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${BRAND.name} — Agricultural Marketplace & Companion`,
    short_name: BRAND.name,
    description: BRAND.description,
    start_url: "/",
    display: "standalone",
    background_color: BRAND.colors.background,
    theme_color: BRAND.colors.primary,
    lang: "en-IN",
    icons: [
      {
        src: "/images/hero-fields.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
