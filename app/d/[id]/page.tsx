import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { Dashboard } from "./dashboard";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false },
};

export default async function DashboardPage(props: PageProps<"/d/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const key = typeof sp.key === "string" ? sp.key : "";
  const you = typeof sp.you === "string" ? sp.you : undefined;
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <Dashboard id={id} ownerKey={key} you={you} />
      </main>
      <SiteFooter />
    </>
  );
}
