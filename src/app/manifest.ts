import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { BUSINESS_NAME } from "@/lib/config";
import { getShop } from "@/lib/shop/store";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  await connection(); // la DB no está disponible durante el build
  const { settings } = await getShop();
  return {
    name: "Ancora — Vivero, plantines y jardines",
    short_name: BUSINESS_NAME,
    description: settings.tagline,
    lang: "es-AR",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8f2",
    theme_color: "#f4efe4",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
