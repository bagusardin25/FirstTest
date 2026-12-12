import { BookOpen } from "lucide-react";
import Link from "next/link";
import type { Lang } from "@/lib/i18n";
import { STUDYNOOK } from "./copy";

export function Brand({ lang }: { lang: Lang }) {
  return (
    <Link href="/demo-app" className="inline-flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-[#1d5c4a] text-white">
        <BookOpen className="size-4" aria-hidden />
      </span>
      <span>
        <span className="block text-[15px] leading-tight font-semibold">StudyNook</span>
        <span className="block text-xs leading-tight text-[#4b5a54]">{STUDYNOOK[lang].place}</span>
      </span>
    </Link>
  );
}
