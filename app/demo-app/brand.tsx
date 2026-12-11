import { BookOpen } from "lucide-react";
import Link from "next/link";

export function Brand() {
  return (
    <Link href="/demo-app" className="inline-flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg bg-[#1d5c4a] text-white">
        <BookOpen className="size-4" aria-hidden />
      </span>
      <span>
        <span className="block text-[15px] leading-tight font-semibold">StudyNook</span>
        <span className="block text-xs leading-tight text-[#4b5a54]">Central Library · Floor 2</span>
      </span>
    </Link>
  );
}
