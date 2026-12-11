import type { Metadata } from "next";
import Link from "next/link";
import Script from "next/script";
import { LiveTaskBar } from "@/components/live-task-bar";
import { USE_MOCK } from "@/lib/api";
import { SAMPLE_TEST_ID } from "@/mocks/sample-test";

export const metadata: Metadata = {
  title: { absolute: "StudyNook — sample prototype" },
  robots: { index: false },
};

// The builder's prototype in the demo. It has its own look on purpose: this is
// "someone else's app" with FirstTest embedded, like the one-line snippet would.
export default function DemoAppLayout({ children }: LayoutProps<"/demo-app">) {
  return (
    <div className="flex flex-1 flex-col bg-[#f2f5f3] pb-44 text-[#14211c] sm:pb-32">
      {children}
      <footer className="mx-auto mt-auto w-full max-w-md px-4 pt-12 text-xs leading-relaxed text-[#4b5a54]">
        StudyNook is a sample prototype for the FirstTest demo. Bookings are not real.{" "}
        <Link href={`/go/${SAMPLE_TEST_ID}`} className="underline underline-offset-2">
          Try it as a tester
        </Link>
      </footer>
      {USE_MOCK ? (
        // preview build without a backend: same recorder, React task bar, data in this browser
        <LiveTaskBar testId={SAMPLE_TEST_ID} />
      ) : (
        // the real one-line snippet, exactly what a builder pastes into their prototype
        <Script src="/t.js" data-firsttest={SAMPLE_TEST_ID} strategy="afterInteractive" />
      )}
    </div>
  );
}
