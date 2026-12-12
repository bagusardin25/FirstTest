import { Check } from "lucide-react";
import Link from "next/link";
import { getLang } from "@/lib/i18n-server";
import { Brand } from "../brand";
import { STUDYNOOK } from "../copy";
import { listHref, parseDay, parseHour, ROOMS } from "../data";

export default async function BookedPage(props: PageProps<"/demo-app/booked">) {
  const sp = await props.searchParams;
  const room = ROOMS.find((r) => r.id === sp.room) ?? ROOMS[1];
  const day = parseDay(sp.date);
  const hour = parseHour(sp.time) ?? 15;
  const lang = await getLang();
  const t = STUDYNOOK[lang];
  const ref = `SN-${(room.id.charCodeAt(0) * 37 + hour * 11 + (day === "tomorrow" ? 500 : 0)).toString().padStart(4, "0")}`;

  return (
    <>
      <header className="border-b border-[#d5ded9] bg-white">
        <div className="mx-auto max-w-md px-4 py-3">
          <Brand lang={lang} />
        </div>
      </header>
      <main className="mx-auto w-full max-w-md px-4 py-8">
        <span className="flex size-11 items-center justify-center rounded-full bg-[#1d5c4a] text-white">
          <Check className="size-6" aria-hidden />
        </span>
        <h1 className="mt-4 text-2xl font-semibold">{t.booked}</h1>
        <div className="mt-4 rounded-xl border border-[#c4d1ca] bg-white p-4">
          <p className="font-medium">
            {t.room(room.code)} · {t.seats(room.seats)}
          </p>
          <p className="mt-0.5 text-[#4b5a54]">
            {t.day[day]}, {t.hour(hour)} – {t.hour(hour + 2)}
          </p>
          <p className="mt-3 text-sm text-[#4b5a54]">
            {t.reference} <span className="font-mono text-[#14211c]">{ref}</span>
          </p>
        </div>
        <Link href={listHref(day)} className="mt-5 inline-block text-sm font-medium text-[#1d5c4a] underline underline-offset-2">
          {t.another}
        </Link>
      </main>
    </>
  );
}
