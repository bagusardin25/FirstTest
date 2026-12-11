"use client";

import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type KeyboardEvent } from "react";
import { cn } from "@/lib/format";
import { Brand } from "./brand";
import { dayLabel, freeRooms, hourLabel, listHref, roomHref, SLOTS, type Day } from "./data";

const DAYS: Day[] = ["today", "tomorrow"];

export function RoomFinder({ day }: { day: Day }) {
  const router = useRouter();
  const [picked, setPicked] = useState<{ day: Day; hour: number } | null>(null);
  const hour = picked?.day === day ? picked.hour : null;
  const rooms = hour == null ? [] : freeRooms(day, hour);

  function goDay(d: Day) {
    if (d !== day) router.push(listHref(d), { scroll: false });
  }
  function onTabKey(e: KeyboardEvent) {
    if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
      e.preventDefault();
      const next = day === "today" ? "tomorrow" : "today";
      goDay(next);
      document.getElementById(`day-${next}`)?.focus();
    }
  }

  return (
    <>
      <header className="border-b border-[#d5ded9] bg-white">
        <div className="mx-auto flex max-w-md flex-col gap-4 px-4 pt-4 pb-3">
          <Brand />
          <div role="tablist" aria-label="Day" className="grid grid-cols-2 gap-1 rounded-xl bg-[#e6eee9] p-1">
            {DAYS.map((d) => (
              <button
                key={d}
                id={`day-${d}`}
                role="tab"
                aria-selected={d === day}
                aria-controls="slots-panel"
                tabIndex={d === day ? 0 : -1}
                onClick={() => goDay(d)}
                onKeyDown={onTabKey}
                className={cn(
                  "h-10 cursor-pointer rounded-lg text-sm font-medium transition-colors duration-150",
                  d === day ? "bg-white text-[#1d5c4a] shadow-sm" : "text-[#4b5a54] hover:text-[#14211c]",
                )}
              >
                {dayLabel(d)}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main id="slots-panel" role="tabpanel" aria-labelledby={`day-${day}`} className="mx-auto w-full max-w-md px-4 py-5">
        <h1 className="text-xl font-semibold">Book a study room</h1>
        <p className="mt-0.5 text-sm text-[#4b5a54]">Rooms are booked in two-hour blocks.</p>

        <h2 className="mt-5 text-sm font-semibold">Start time · {dayLabel(day)}</h2>
        <div role="group" aria-label="Start time" className="mt-2 grid grid-cols-3 gap-2">
          {SLOTS.map((h) => {
            const free = freeRooms(day, h).length;
            const on = hour === h;
            return (
              <button
                key={h}
                type="button"
                aria-pressed={on}
                disabled={free === 0}
                onClick={() => setPicked({ day, hour: h })}
                className={cn(
                  "flex cursor-pointer flex-col items-center rounded-xl border px-2 py-2.5 transition-colors duration-150 disabled:cursor-not-allowed disabled:border-transparent disabled:bg-[#e6eee9] disabled:text-[#4b5a54]",
                  on ? "border-[#1d5c4a] bg-[#1d5c4a] text-white" : "border-[#c4d1ca] bg-white hover:border-[#1d5c4a]",
                )}
              >
                <span className="text-[15px] font-medium tabular-nums">{hourLabel(h)}</span>
                <span className={cn("text-[11px]", on ? "text-white/85" : "text-[#4b5a54]")}>
                  {free === 0 ? "Full" : `${free} free`}
                </span>
              </button>
            );
          })}
        </div>

        <h2 className="mt-6 text-sm font-semibold">
          {hour == null ? "Free rooms" : `Free rooms · ${dayLabel(day)}, ${hourLabel(hour)}`}
        </h2>
        {hour == null ? (
          <p className="mt-2 rounded-xl border border-dashed border-[#c4d1ca] px-4 py-6 text-center text-sm text-[#4b5a54]">
            Pick a start time to see free rooms.
          </p>
        ) : (
          <ul className="mt-2 grid gap-2" aria-live="polite">
            {rooms.map((r) => (
              <li key={r.id}>
                <Link
                  href={roomHref(r.id, day, hour)}
                  className="flex items-center gap-3 rounded-xl border border-[#c4d1ca] bg-white px-4 py-3 transition-colors duration-150 hover:border-[#1d5c4a]"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">
                      {r.name} · {r.seats} seats
                    </span>
                    <span className="block text-sm text-[#4b5a54]">{r.features.join(" · ")}</span>
                  </span>
                  <ChevronRight className="size-4 text-[#4b5a54]" aria-hidden />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
}
