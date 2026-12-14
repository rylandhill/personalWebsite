import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import localFont from "next/font/local";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

// Monocraft (SIL OFL 1.1, see fonts/Monocraft-OFL.txt): an open Minecraft-style pixel font.
// Mojang's own font is a game asset and must not be shipped. Subset to Latin + punctuation.
const monocraft = localFont({
  src: [
    { path: "./fonts/Monocraft-Regular.woff2", weight: "400", style: "normal" },
    { path: "./fonts/Monocraft-Bold.woff2", weight: "700", style: "normal" },
  ],
  variable: "--font-mc",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Ryland Hill",
  description: "Personal site",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${monocraft.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {children}
        <Analytics />
      </body>
    </html>
  );
}
