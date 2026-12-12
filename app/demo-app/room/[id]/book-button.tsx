"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Day } from "../../data";

export function BookButton({
  roomId,
  day,
  hour,
  label,
  busyLabel,
}: {
  roomId: string;
  day: Day;
  hour: number;
  label: string;
  busyLabel: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      onClick={() => {
        setBusy(true);
        router.push(`/demo-app/booked?room=${roomId}&date=${day}&time=${hour}`);
      }}
      className="mt-3 h-12 w-full cursor-pointer rounded-xl bg-[#1d5c4a] text-[15px] font-semibold text-white transition-colors duration-150 hover:bg-[#174b3c] disabled:opacity-70"
    >
      {busy ? busyLabel : label}
    </button>
  );
}
