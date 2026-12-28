import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Plus_Jakarta_Sans } from "next/font/google";
import { AppProvider } from "@/contexts/AppContext";
import Shell from "@/components/Shell";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta" });
export const metadata: Metadata = { title: "ChoqueCTM", description: "Repuestos para tu auto al mejor precio: compara tiendas, mira si le sirve a tu auto y pide servicios." };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es-CL" className={jakarta.variable}>
      <body className="font-sans"><AppProvider><Shell>{children}</Shell></AppProvider></body>
    </html>
  );
}
