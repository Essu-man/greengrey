import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "GreenGray Guest House — Kumasi & Kwabenya (Accra)",
    template: "%s | GreenGray Guest House",
  },
  description:
    "Modern boutique guest house accommodation in Ghana. Book comfortable rooms and suites at GreenGrey Guest House — Kumasi and GreenGray — Kwabenya (Accra).",
  openGraph: {
    title: "GreenGray Guest House — Kumasi & Kwabenya (Accra)",
    description:
      "Warm boutique hospitality and serene comfort across our Kumasi and Kwabenya (Accra) branches.",
    type: "website",
    locale: "en_GH",
    siteName: "GreenGray Guest House",
    images: [{ url: "/logo.png", alt: "GreenGray Guest House Logo" }],
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/logo-icon.png", type: "image/png" },
    ],
    apple: "/logo-icon.png",
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
