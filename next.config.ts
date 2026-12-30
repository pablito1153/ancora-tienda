import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Las fotos de productos se suben por server action (WebP ya comprimido, máx. 3,5 MB).
  experimental: {
    serverActions: { bodySizeLimit: "4mb" },
    // Volver a una página ya visitada en los últimos 30 s es instantáneo (no vuelve al servidor).
    // Guardar algo en el panel (revalidatePath/updateTag en una server action) vacía esta caché.
    staleTimes: { dynamic: 30 },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
