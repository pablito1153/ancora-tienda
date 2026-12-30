import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Jost } from "next/font/google";
import { SITE_URL } from "@/lib/config";
import { OG_BASE, OG_DEFAULT_IMAGE } from "@/lib/seo";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

// Geométrica de trazo limpio, en sintonía con la bajada "PLANTINES Y JARDINES" del logo.
const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
});

const description =
  "Vivero Ancora: plantas de interior y exterior, plantines, macetas, sustratos y accesorios. Armá tu pedido online y lo coordinamos por WhatsApp.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Ancora — Vivero, plantines y jardines",
    template: "%s — Ancora",
  },
  description,
  applicationName: "Ancora",
  keywords: [
    "vivero",
    "plantas",
    "plantas de interior",
    "plantas de exterior",
    "plantines",
    "macetas",
    "sustratos",
    "jardín",
    "suculentas",
    "comprar plantas online",
  ],
  openGraph: {
    ...OG_BASE,
    title: "Ancora — Vivero, plantines y jardines",
    description,
    images: [OG_DEFAULT_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Ancora — Vivero, plantines y jardines",
    description,
    images: ["/og.jpg"],
  },
  formatDetection: { telephone: false, email: false, address: false },
};

export const viewport: Viewport = {
  themeColor: "#f4efe4",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-AR" className={`${cormorant.variable} ${jost.variable} h-full`}>
      <body className="flex min-h-full flex-col">
        {children}
      </body>
    </html>
  );
}
