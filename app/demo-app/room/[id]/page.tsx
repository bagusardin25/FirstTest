import { ArrowLeft, CalendarClock } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Brand } from "../../brand";
import { dayLabel, freeRooms, hourLabel, listHref, parseDay, parseHour, ROOMS } from "../../data";
import { BookButton } from "./book-button";

export default async function RoomPage(props: PageProps<"/demo-app/room/[id]">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const room = ROOMS.find((r) => r.id === id);
  if (!room) notFound();
  const day = parseDay(sp.date);
  const hour = parseHour(sp.time);
  const free = hour != null && freeRooms(day, hour).some((r) => r.id === room.id);

  return (
    <>
      <header className="border-b border-[#d5ded9] bg-white">
        <div className="mx-auto flex max-w-md items-center justify-between gap-3 px-4 py-3">
          <Brand />
          <Link
            href={listHref(day)}
            className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm text-[#1d5c4a] hover:bg-[#e6eee9]"
          >
            <ArrowLeft className="size-4" aria-hidden /> All rooms
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-md px-4 py-5">
        <h1 className="text-2xl font-semibold">{room.name}</h1>
        <p className="mt-0.5 text-[#4b5a54]">
          {room.seats} seats · {room.features.join(" · ")}
        </p>

        {hour != null && free ? (
          <div className="mt-4 rounded-xl border border-[#c4d1ca] bg-white p-4">
            <p className="flex items-center gap-2 text-[15px]">
              <CalendarClock className="size-4 text-[#1d5c4a]" aria-hidden />
              {dayLabel(day)}, {hourLabel(hour)} – {hourLabel(hour + 2)}
            </p>
            <BookButton roomId={room.id} day={day} hour={hour} />
          </div>
        ) : (
          <p className="mt-4 rounded-xl border border-dashed border-[#c4d1ca] p-4 text-sm text-[#4b5a54]">
            {hour == null ? "Pick a start time first." : "This room is taken at that time."}{" "}
            <Link href={listHref(day)} className="font-medium text-[#1d5c4a] underline underline-offset-2">
              Back to times
            </Link>
          </p>
        )}

        <Image
          src={`/demo-app/room-${room.id}.svg`}
          alt={`${room.name} layout`}
          width={320}
          height={200}
          unoptimized
          className="mt-5 h-auto w-full rounded-xl border border-[#d5ded9]"
        />
        <ul className="mt-4 grid gap-1.5 text-sm text-[#4b5a54]">
          <li>• Bring your student card to check in.</li>
          <li>• Rooms are held for 10 minutes after the start time.</li>
        </ul>
      </main>
    </>
  );
}
