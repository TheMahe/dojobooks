import type { Metadata } from "next";
import { Anton, Oswald, Inter } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SITE_URL } from "@/lib/site";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const oswald = Oswald({
  weight: ["400", "500", "600", "700"],
  subsets: ["latin"],
  variable: "--font-oswald",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "DojoBooks — A ChessDojo book library",
    template: "%s | DojoBooks",
  },
  description:
    "A ChessDojo book library. Find the right chess books for your level, browse by training area and difficulty, watch ChessDojo reviews, and see what Dojo members think.",
  applicationName: "DojoBooks",
  alternates: { canonical: "/" },
  manifest: "/manifest.webmanifest",
  openGraph: {
    type: "website",
    url: "/",
    locale: "en_US",
    siteName: "DojoBooks",
    title: "DojoBooks — A ChessDojo book library",
    description:
      "Find chess books that fit your level and training, with ChessDojo program assignments and review videos.",
  },
  twitter: {
    card: "summary",
    title: "DojoBooks — A ChessDojo book library",
    description:
      "Find chess books that fit your level and training, with ChessDojo program assignments and review videos.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${anton.variable} ${oswald.variable} ${inter.variable} h-full`}
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only z-[100] rounded-md bg-accent px-4 py-2 font-heading font-semibold uppercase text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Navbar />
        <div id="main-content" tabIndex={-1} className="flex-1">
          {children}
        </div>
        <Footer />
      </body>
    </html>
  );
}
