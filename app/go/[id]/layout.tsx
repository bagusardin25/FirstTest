import type { Metadata } from "next";

export const metadata: Metadata = { title: "You’re a tester", robots: { index: false } };

export default function Layout({ children }: LayoutProps<"/go/[id]">) {
  return children;
}
