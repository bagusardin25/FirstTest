import { ArrowUpRight } from "lucide-react";
import { Tape } from "@/components/ui/tape";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

// Results from real people (the builder's friends) testing FirstTest with FirstTest,
// Rounds 3–8 of the dogfood test (Round 6 had no testers). Numbers and wording must match
// evidence/2026-12-12-real-rounds-3-5.md and README "Results from real testers".
// Update both when a round closes. Never add a round that has not happened.

const REPO = "https://github.com/bagusardin25/FirstTest/blob/main";
export const EVIDENCE_ROUNDS = `${REPO}/evidence/2026-12-12-real-rounds-3-5.md`;
export const EVIDENCE_EXPORT = `${REPO}/evidence/2026-12-12-firsttest-export-ibg8pgei.md`;

type Round = { round: string; who: string; stats: string; changed: string };

const en = {
  tape: "Real testers",
  title: "Friends tested FirstTest: 20 sessions in five rounds, and a change after each.",
  intro:
    "We test FirstTest with FirstTest: the task is to create a test and open its dashboard, and FirstTest’s own script records the session. Rounds 1–2 were AI QA smoke tests. From Round 3 on, the testers are the builder’s friends (students), on their own devices.",
  changedNext: "What we changed next",
  rounds: [
    {
      round: "Round 3",
      who: "1 friend",
      stats: "0 of 1 finished · gave up after 57 s",
      changed:
        "No comment left; our guess was no prototype link at hand. Added a “Fill in an example” button, a “No prototype yet?” hint, and Bahasa Indonesia.",
    },
    {
      round: "Round 4",
      who: "7 friends · 9 sessions",
      stats: "8 of 9 really finished · median 32 s · ease 4.5",
      changed:
        "5 of 7 comments: “Open dashboard” jumped straight to the rating page. Now the tester stays on the goal page and taps “Give feedback”. Also: the task bar no longer covers fields, and the script-tag step is explained.",
    },
    {
      round: "Round 5",
      who: "4 new friends · 1 on a phone",
      stats: "3 of 4 finished · median 18 s · ease 3.5",
      changed:
        "One gave up: they didn’t know their campus site’s address. Link errors now sit on the link field, https:// is added where you can see it, and the phone task bar is smaller and can be hidden.",
    },
    {
      round: "Round 7",
      who: "3 testers · all on phones",
      stats: "2 of 3 finished · 1 thought done · ease 4.0",
      changed:
        "One saw “Test created”, pressed “I’m done” and never opened the dashboard; “Thought done” caught it. That button sat under the task bar, so “Open dashboard” now comes first. On phones “Hide” shrinks the bar to a small pill, and each tester starts with the task in view.",
    },
    {
      round: "Round 8",
      who: "3 friends · all on phones",
      stats: "2 of 3 finished · 1 thought done · ease 3.7",
      changed:
        "One again stopped at “Test created”, so the card now says “one step left”. The “can’t edit this site?” note now shows before the test is created, the link hint no longer says “must”, a tapped field is lifted clear of the task bar, and the comment box counts to 500.",
    },
  ] as Round[],
  mistakesTitle: "Testing also caught FirstTest’s own mistakes",
  mistakes: [
    "Round 4 said 9 of 9 finished. One tester had only opened the sample dashboard, and its address matched our success rule (/d/). The real “Open dashboard” link now carries a marker (created=1).",
    "“I’m done” pressed before the success page counted as finished. It is now recorded as “Thought done”, shown where it happened, and not counted as finished.",
    "Our example pointed at example.com, which has no FirstTest script, so its testers got no task bar. The example is now StudyNook, which has the script; a tester who comes back without a task bar can end the task, and the dashboard says the script is missing.",
    "Typing in a form looks like a pause, because we never record keystrokes. Round 5’s top suggested fix was wrong for that reason; we list it as a known limit.",
  ],
  caveat:
    "A hallway test, not a study: the testers are the builder’s friends, the rounds are small, two Round 4 friends took the test twice, one Round 7 tester may have tried it before, and times come from FirstTest’s own clock. Times are for testers who finished; ease averages every rating given (Round 4 leaves out the false success).",
  linkRounds: "Every session (paraphrased)",
  linkExport: "FirstTest’s own export",
};

const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    tape: "Penguji sungguhan",
    title: "Teman-teman menguji FirstTest: 20 sesi dalam lima ronde, dan perubahan setelah tiap ronde.",
    intro:
      "FirstTest kami uji pakai FirstTest: tugasnya membuat tes lalu membuka dashboard-nya, dan script FirstTest sendiri merekam sesinya. Ronde 1–2 adalah uji cepat oleh AI QA. Mulai Ronde 3, pengujinya teman-teman pembuat (mahasiswa) di perangkat mereka sendiri.",
    changedNext: "Yang kami ubah berikutnya",
    rounds: [
      {
        round: "Ronde 3",
        who: "1 teman",
        stats: "0 dari 1 selesai · menyerah setelah 57 dtk",
        changed:
          "Tidak ada komentar; dugaan kami, ia tidak punya link prototipe. Kami menambah tombol “Isi dengan contoh”, petunjuk “Belum punya prototipe?”, dan Bahasa Indonesia.",
      },
      {
        round: "Ronde 4",
        who: "7 teman · 9 sesi",
        stats: "8 dari 9 benar-benar selesai · median 32 dtk · kemudahan 4,5",
        changed:
          "5 dari 7 komentar: “Buka dashboard” langsung melempar ke halaman penilaian. Sekarang penguji tetap di halaman tujuan lalu menekan “Beri penilaian”. Selain itu, bar tugas tidak lagi menutupi kolom, dan langkah tag script dijelaskan.",
      },
      {
        round: "Ronde 5",
        who: "4 teman baru · 1 lewat HP",
        stats: "3 dari 4 selesai · median 18 dtk · kemudahan 3,5",
        changed:
          "Satu menyerah: tidak hafal alamat web kampusnya. Pesan error link kini muncul di kolom link, https:// ditambahkan dengan terlihat, dan bar tugas di HP lebih kecil serta bisa disembunyikan.",
      },
      {
        round: "Ronde 7",
        who: "3 penguji · semua lewat HP",
        stats: "2 dari 3 selesai · 1 mengira selesai · kemudahan 4,0",
        changed:
          "Satu melihat “Tes dibuat”, menekan “Selesai”, dan tidak pernah membuka dashboard; “Mengira selesai” menangkapnya. Tombolnya tertutup bar tugas, jadi “Buka dashboard” sekarang tombol pertama. Di HP “Sembunyikan” mengecilkan bar jadi pil kecil, dan tiap penguji mulai dengan tugas terlihat.",
      },
      {
        round: "Ronde 8",
        who: "3 teman · semua lewat HP",
        stats: "2 dari 3 selesai · 1 mengira selesai · kemudahan 3,7",
        changed:
          "Satu lagi berhenti di “Tes dibuat”, jadi kartunya kini bilang “tinggal satu langkah”. Catatan “tidak bisa mengubah situs ini?” kini muncul sebelum tes dibuat, petunjuk link tidak lagi bilang “harus”, kolom yang diketuk terangkat dari bawah bar tugas, dan kolom komentar punya penghitung sampai 500.",
      },
    ],
    mistakesTitle: "Pengujian juga menemukan kesalahan FirstTest sendiri",
    mistakes: [
      "Ronde 4 mencatat 9 dari 9 selesai. Satu penguji cuma membuka dashboard sampel, dan alamatnya cocok dengan aturan sukses kami (/d/). Link “Buka dashboard” yang asli sekarang membawa penanda (created=1).",
      "“Selesai” yang ditekan sebelum halaman sukses dihitung sebagai berhasil. Sekarang dicatat sebagai “Mengira selesai”, ditunjukkan di halaman mana terjadinya, dan tidak dihitung selesai.",
      "Contoh kami memakai example.com, yang tidak punya script FirstTest, jadi pengujinya tidak mendapat bar tugas. Contohnya sekarang StudyNook yang sudah punya script; penguji yang kembali tanpa bar tugas bisa mengakhiri tugas, dan dashboard memberi tahu bahwa script-nya belum terpasang.",
      "Mengetik di form terlihat seperti jeda, karena kami tidak pernah merekam ketikan. Itu sebabnya saran perbaikan teratas di Ronde 5 keliru; kami mencatatnya sebagai batasan.",
    ],
    caveat:
      "Ini tes cepat ke teman, bukan studi: pengujinya teman pembuat, rondenya kecil, dua teman di Ronde 4 mencoba dua kali, satu penguji Ronde 7 mungkin pernah mencoba sebelumnya, dan waktunya dari jam FirstTest sendiri. Waktu dihitung dari penguji yang selesai; kemudahan adalah rata-rata semua nilai yang diberikan (Ronde 4 tanpa sukses palsu).",
    linkRounds: "Semua sesi (diparafrasekan)",
    linkExport: "Ekspor dari FirstTest sendiri",
  },
};

export async function RealRounds() {
  const t = COPY[await getLang()];
  return (
    <section className="border-t border-line" aria-labelledby="real-rounds-title">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="reveal">
          <Tape as="p">{t.tape}</Tape>
          <h2 id="real-rounds-title" className="mt-3 max-w-3xl text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
            {t.title}
          </h2>
          <p className="mt-3 max-w-2xl text-ink-soft">{t.intro}</p>
        </div>
        <ol className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {t.rounds.map((r) => (
            <li key={r.round} className="reveal flex min-w-0 flex-col rounded-xl border border-line bg-surface p-5">
              <p className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <span className="font-semibold">{r.round}</span>
                <span className="font-mono text-xs text-muted">{r.who}</span>
              </p>
              <p className="mt-2 text-lg leading-snug font-medium tabular">{r.stats}</p>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-wider text-muted">{t.changedNext}</p>
              <p className="mt-1 text-[15px] text-ink-soft text-pretty">{r.changed}</p>
            </li>
          ))}
        </ol>
        <div className="reveal mt-10 grid gap-8 lg:grid-cols-[1.3fr_1fr] lg:gap-14">
          <div className="min-w-0">
            <h3 className="text-lg font-semibold">{t.mistakesTitle}</h3>
            <ul className="mt-3 grid gap-2.5 text-ink-soft">
              {t.mistakes.map((m) => (
                <li key={m} className="grid grid-cols-[1rem_1fr] gap-1 text-pretty">
                  <span aria-hidden>•</span>
                  <span>{m}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="min-w-0">
            <p className="text-sm text-muted">{t.caveat}</p>
            <p className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium">
              <a href={EVIDENCE_ROUNDS} className="inline-flex items-center gap-1 underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                {t.linkRounds} <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
              <a href={EVIDENCE_EXPORT} className="inline-flex items-center gap-1 underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                {t.linkExport} <ArrowUpRight className="size-3.5" aria-hidden />
              </a>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
