import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Barlow, Barlow_Condensed } from "next/font/google";
import { AppProvider } from "@/contexts/AppContext";
import Shell from "@/components/Shell";
import "./globals.css";

const texto = Barlow({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-texto" });
const titular = Barlow_Condensed({ subsets: ["latin"], weight: "800", style: "italic", variable: "--font-titular" });
export const metadata: Metadata = { title: "ChoqueCTM · Compara repuestos para tu auto", description: "Compara precios de repuestos entre tiendas, revisa si le sirven a tu auto y pídelos por WhatsApp." };

// Aplica el tema elegido antes de pintar, para que no parpadee.
const TEMA = `try{if(localStorage.getItem("choquectm:tema")==="claro")document.documentElement.dataset.tema="claro"}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CL" className={`${texto.variable} ${titular.variable}`} suppressHydrationWarning>
      <body className="font-sans">
        <script dangerouslySetInnerHTML={{ __html: TEMA }} />
        <AppProvider><Shell>{children}</Shell></AppProvider>
      </body>
    </html>
  );
}
