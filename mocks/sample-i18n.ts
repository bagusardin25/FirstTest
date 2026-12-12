// SAMPLE DATA, Indonesian version. The sample test (StudyNook) is our own fixture,
// so unlike a builder's data it can be shown in the reader's language.
// Exact-match table: a string is replaced only when it equals a key, so URLs,
// selectors, names and anything a real visitor typed pass through untouched.
// The UI labels match what StudyNook itself shows in Indonesian (app/demo-app/copy.ts).
import type { Lang } from "@/lib/i18n";

const ID: Record<string, string> = {
  // test
  "StudyNook — study room booking": "StudyNook — pesan ruang belajar",
  "Sample builder": "Contoh pembuat",
  "Book a study room for tomorrow at 3 pm.": "Pesan ruang belajar untuk besok jam 3 sore.",
  // Round 2 change note
  "Turned the “Today” label into real Today / Tomorrow tabs and moved “Book this room” above the fold on phones.":
    "Label “Hari ini” diubah jadi tab Hari ini / Besok yang sungguhan, dan “Pesan ruangan ini” dipindah ke layar pertama di ponsel.",
  // tester comments
  "I couldn’t find where to change the day.": "Aku tidak menemukan tempat untuk mengganti harinya.",
  "Tapped “Today” a bunch, nothing happened.": "Sudah berkali-kali mengetuk “Hari ini”, tidak terjadi apa-apa.",
  "Took a while to find the date link at the bottom.": "Lama baru ketemu link tanggal di bagian bawah.",
  "Gave up — I thought tomorrow wasn’t available.": "Menyerah — kukira besok tidak tersedia.",
  "Easy.": "Gampang.",
  "Took a second to spot the 3 pm slot.": "Butuh sebentar untuk menemukan slot jam 15.00.",
  "Book button right there, nice.": "Tombol pesannya langsung kelihatan, mantap.",
  // StudyNook UI labels recorded in the fixture clicks
  Today: "Hari ini",
  Tomorrow: "Besok",
  "Change date": "Ganti tanggal",
  "3:00 PM": "15.00",
  "Room B2 · 4 seats": "Ruang B2 · 4 kursi",
  "Room B2 layout": "Denah Ruang B2",
  "Book this room": "Pesan ruangan ini",
};

function walk(v: unknown, dict: Record<string, string>): unknown {
  if (typeof v === "string") return dict[v] ?? v;
  if (Array.isArray(v)) return v.map((x) => walk(x, dict));
  if (v && typeof v === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, x] of Object.entries(v)) out[k] = walk(x, dict);
    return out;
  }
  return v;
}

/** The sample test's text (task, change note, comments, click labels) in the reader's language. */
export function localizeSample<T>(value: T, lang: Lang): T {
  return lang === "id" ? (walk(value, ID) as T) : value;
}
