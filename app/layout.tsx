import type { Metadata } from "next";
import localFont from "next/font/local";
import { GridLines } from "~/components/utils/lines";
import { share, SITE } from "~/lib/share";
import "./globals.css";
import { Footer } from "./_components/footer";

// Geist, trimmed to the letters this site can use.
const geist = localFont({ src: "./fonts/Geist.woff2", weight: "100 900" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  ...share({
    title: "Shadrach Rafe Esin — Founding engineer",
    description:
      "I build cross-platform apps that don't just work, they wow. Live football in 180K+ pockets, the control room for an African cloud, and movie night in sync.",
    path: "/",
  }),
  applicationName: "Shadrach Rafe Esin",
  authors: [{ name: "Shadrach Rafe Esin", url: SITE }],
  referrer: "origin",
  appleWebApp: {
    capable: true,
    title: "Rafe Esin",
    statusBarStyle: "black-translucent",
  },
  formatDetection: { telephone: false },
  robots: { index: true, follow: true },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="bg-white-bg">
      <body className={`${geist.className} overflow-x-hidden`}>
        <GridLines />
        <div className="relative z-10">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
