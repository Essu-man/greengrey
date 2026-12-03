import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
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
      className={`${poppins.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans">{children}</body>
    </html>
  );
}
