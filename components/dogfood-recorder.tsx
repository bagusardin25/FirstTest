"use client";

// Experiment 01: FirstTest records its own pages with its own snippet.
// Like any FirstTest snippet it does nothing for normal visitors — it only
// switches on for someone who arrived through the experiment's tester link.
import { usePathname } from "next/navigation";
import Script from "next/script";
import { USE_MOCK } from "@/lib/api";

export const DOGFOOD_TEST_ID = "ibg8pgei";

export function DogfoodRecorder() {
  const path = usePathname();
  // StudyNook (the sample prototype) loads its own snippet for the sample test.
  if (USE_MOCK || path.startsWith("/demo-app")) return null;
  return <Script id="firsttest-dogfood" src="/t.js" data-firsttest={DOGFOOD_TEST_ID} strategy="afterInteractive" />;
}
