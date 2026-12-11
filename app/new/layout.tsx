import type { Metadata } from "next";

export const metadata: Metadata = { title: "Create a test" };

export default function Layout({ children }: LayoutProps<"/new">) {
  return children;
}
