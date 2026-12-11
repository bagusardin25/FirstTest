import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { DogfoodRecorder } from "@/components/dogfood-recorder";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


const DESCRIPTION =
  "Paste one script tag, write one task, send a link to five friends. See who finished, where they got stuck, and what changed after your fix.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: {
    type: "website",
    siteName: "FirstTest",
    title: "FirstTest — the hallway usability test, in a link",
    description: DESCRIPTION,
  },
  twitter: { card: "summary_large_image" },
  title: {
    default: "FirstTest — the hallway usability test, in a link",
    template: "%s · FirstTest",
  },
  description: DESCRIPTION,
};

export const viewport: Viewport = {
  themeColor: "#f7f6f2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        {children}
        <DogfoodRecorder />
      </body>
    </html>
  );
}
