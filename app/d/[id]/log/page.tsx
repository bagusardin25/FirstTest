import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/site";
import { IterationLog } from "./iteration-log";

export const metadata: Metadata = {
  title: "Iteration log",
  robots: { index: false },
};

export default async function IterationLogPage(props: PageProps<"/d/[id]/log">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const key = typeof sp.key === "string" ? sp.key : "";
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 lg:py-10">
        <IterationLog id={id} ownerKey={key} />
      </main>
      <SiteFooter />
    </>
  );
}
