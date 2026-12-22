import type { Metadata, Viewport } from "next";
import { Alfa_Slab_One, Plus_Jakarta_Sans, Yellowtail } from "next/font/google";
import { AppStateProvider } from "@/contexts/app-state";
import "./globals.css";

const slab = Alfa_Slab_One({ subsets: ["latin"], weight: "400", variable: "--font-slab" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
const script = Yellowtail({ subsets: ["latin"], weight: "400", variable: "--font-yellowtail" });

/** Dirección pública, para que la imagen al compartir el link cargue bien. Vercel la detecta solo; Netlify la entrega en URL. */
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.URL;

export const metadata: Metadata = {
  ...(siteUrl && { metadataBase: new URL(siteUrl) }),
  openGraph: { siteName: "ChoqueCTM", locale: "es_CL", type: "website" },
  twitter: { card: "summary_large_image" },
  title: { default: "ChoqueCTM: todo para tu auto en un solo lugar", template: "%s · ChoqueCTM" },
  description: "Guarda tu auto y te mostramos solo lo que le sirve, al mejor precio.",
};
export const viewport: Viewport = { themeColor: "#ffc503", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${slab.variable} ${jakarta.variable} ${script.variable}`}>
      <body><AppStateProvider>{children}</AppStateProvider></body>
    </html>
  );
}
