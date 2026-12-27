import type { Metadata, Viewport } from "next";
import { Manrope } from "next/font/google";
import { AuthProvider } from "@/components/AuthContext";
import { CartProvider } from "@/components/CartContext";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Pop Culture — Slow-Roasted 5-Sutta Makhana | Launching Soon",
  description:
    "Bihar's boldest hand-sorted 5-sutta foxnuts in 5 crave-worthy flavours: Peri Peri, Cheddar Cheese, Himalayan Pink Salt, Cream & Onion, and Raw Makhana. Launching soon.",
  keywords: [
    "Pop Culture",
    "Makhana",
    "Roasted Foxnuts",
    "5-Sutta Makhana",
    "Healthy Snacks India",
    "Peri Peri Makhana",
    "Cheddar Cheese Makhana",
    "Pink Salt Makhana",
    "Cream and Onion Makhana",
    "Raw Makhana",
  ],
  openGraph: {
    title: "Pop Culture — 5 Bold Makhana Flavours Launching Soon",
    description:
      "Slow-roasted, never fried. Explore Pop Culture's 5 bold makhana flavours launching January 2027.",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#D73B3A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={manrope.variable}>
      <body className="min-h-screen bg-bg text-espresso font-sans antialiased">
        <AuthProvider>
          <CartProvider>{children}</CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
