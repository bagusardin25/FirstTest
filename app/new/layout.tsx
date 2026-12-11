import type { Metadata } from "next";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

const TITLE: Record<Lang, string> = { en: "Create a test", id: "Buat tes" };

export async function generateMetadata(): Promise<Metadata> {
  return { title: TITLE[await getLang()] };
}

export default function Layout({ children }: LayoutProps<"/new">) {
  return children;
}
