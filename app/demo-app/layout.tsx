import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { LiveTaskBar } from "@/components/live-task-bar";
import { USE_MOCK } from "@/lib/api";
import { getLang } from "@/lib/i18n-server";
import { ANY_TEST } from "@/lib/recorder";
import { SAMPLE_TEST_ID } from "@/mocks/sample-test";
import { STUDYNOOK } from "./copy";

export async function generateMetadata(): Promise<Metadata> {
  const title = (await getLang()) === "id" ? "StudyNook — prototipe contoh" : "StudyNook — sample prototype";
  return { title: { absolute: title }, robots: { index: false } };
}

// The builder's prototype in the demo. It has its own look on purpose: this is
// "someone else's app" with FirstTest embedded, like the one-line snippet would.
// It hosts any test (data-firsttest="*"), so "Fill in an example" on /new can point
// a builder's own test here: the tester link names the test (&ftt=).
export default async function DemoAppLayout({ children }: LayoutProps<"/demo-app">) {
  const t = STUDYNOOK[await getLang()];
  return (
    <div className="flex flex-1 flex-col bg-[#f2f5f3] pb-44 text-[#14211c] sm:pb-32">
      {children}
      <footer className="mx-auto mt-auto w-full max-w-md px-4 pt-12 text-xs leading-relaxed text-[#4b5a54]">
        {t.footer}{" "}
        <Link href={`/go/${SAMPLE_TEST_ID}`} className="underline underline-offset-2">
          {t.tryIt}
        </Link>
      </footer>
      {USE_MOCK ? (
        // preview build without a backend: same recorder, React task bar, data in this browser
        <LiveTaskBar testId={ANY_TEST} />
      ) : (
        // the real one-line snippet, exactly what a builder pastes into their prototype
        <Script src="/t.js" data-firsttest={ANY_TEST} strategy="afterInteractive" />
      )}
    </div>
  );
}
