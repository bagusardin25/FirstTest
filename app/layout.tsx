import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { SITE_URL } from "@/lib/site";
import { DogfoodRecorder } from "@/components/dogfood-recorder";
import { LangProvider } from "@/components/lang";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});


const META: Record<Lang, { title: string; description: string }> = {
  en: {
    title: "FirstTest — the hallway usability test, in a link",
    description:
      "Paste one script tag, write one task, send a link to five friends. See who finished, where they got stuck, and what changed after your fix.",
  },
  id: {
    title: "FirstTest — tes kegunaan cepat ke teman, dalam satu link",
    description:
      "Pasang satu script tag, tulis satu tugas, kirim link ke lima teman. Lihat siapa yang selesai, di mana mereka tersangkut, dan apa yang berubah setelah kamu perbaiki.",
  },
};

// the browser tab and link previews follow the reader's language
export async function generateMetadata(): Promise<Metadata> {
  const m = META[await getLang()];
  return {
    metadataBase: new URL(SITE_URL),
    openGraph: { type: "website", siteName: "FirstTest", title: m.title, description: m.description },
    twitter: { card: "summary_large_image" },
    title: { default: m.title, template: "%s · FirstTest" },
    description: m.description,
  };
}

export const viewport: Viewport = {
  themeColor: "#f7f6f2",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const lang = await getLang();
  return (
    <html lang={lang} className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <LangProvider lang={lang}>
          {children}
          <DogfoodRecorder />
        </LangProvider>
      </body>
    </html>
  );
}
