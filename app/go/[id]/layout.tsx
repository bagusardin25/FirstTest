import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

const TITLE: Record<Lang, string> = { en: "You’re a tester", id: "Kamu jadi penguji" };

export async function generateMetadata(): Promise<Metadata> {
  return { title: TITLE[await getLang()], robots: { index: false } };
}

export default function Layout({ children }: LayoutProps<"/go/[id]">) {
  return children;
}
