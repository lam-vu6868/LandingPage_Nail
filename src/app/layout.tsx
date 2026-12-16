import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "@/i18n/LanguageContext";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jakarta",
  display: "swap",
});

export const metadata: Metadata = {
  title: "LUMIÈRE Nail Atelier — Nghệ Thuật Chăm Sóc Móng & Đặt Lịch",
  description:
    "Tiệm nail phong cách Quiet Luxury tại trung tâm TP.HCM. Sơn gel Nhật/Hàn, úp móng Gel-X, Nail Art tinh tế & Nailbox thiết kế riêng. Đặt lịch online nhanh trong 30 giây.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#FAF7F2",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${cormorant.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen bg-cashmere text-espresso selection:bg-champagne/25 selection:text-espresso">
        <LanguageProvider>{children}</LanguageProvider>
      </body>
    </html>
  );
}
