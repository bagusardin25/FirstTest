import { ArrowRight, Check, Minus } from "lucide-react";
import Link from "next/link";
import { RoundCompare } from "@/components/round-compare";
import { SiteFooter, SiteHeader } from "@/components/site";
import { TaskBarDemo } from "@/components/task-bar-demo";
import { RealRounds } from "@/components/real-rounds";
import { TestingLog } from "@/components/testing-log";
import { ButtonLink, Card, CopyButton, SampleBadge } from "@/components/ui/primitives";
import { Tape, TapeStrip } from "@/components/ui/tape";
import { fmtDuration } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";
import { SITE_URL } from "@/lib/site";
import { buildDetail } from "@/lib/metrics";
import { sampleRounds, sampleSessions, sampleTest } from "@/mocks/sample-test";
import { localizeSample } from "@/mocks/sample-i18n";

const SNIPPET = `<script src="${SITE_URL}/t.js"
        data-firsttest="k3v9q2ma" defer></script>`;

/** Which column has a check mark in the comparison table: [FirstTest, session analytics]. Same order as `compareRows`. */
const COMPARE: [boolean, boolean][] = [
  [true, false],
  [true, false],
  [true, false],
  [true, false],
  [true, false],
  [false, true],
];

/** Experiment 01 numbers (finished, submits, ease, time), same order as `expRounds`. */
const EXP_RESULTS: [string, string, string, string][] = [
  ["1/1", "2", "3/5", "51 s"],
  ["1/1", "1", "5/5", "20 s"],
];

const en = {
  tape: "For student & indie builders",
  headline: "Watch five friends try your prototype. Fix what they trip on.",
  introBefore:
    "Paste one script tag, write one task, send a link. FirstTest records clicks, pages and pauses — then shows who finished, where they got stuck, and ",
  introMark: "what changed after your fix",
  introAfter: ".",
  stripLabel: (f1: number, n1: number, f2: number, n2: number) =>
    `Sample result: Round 1, ${f1} of ${n1} finished. Round 2 after one fix, ${f2} of ${n2} finished. Open the sample dashboard.`,
  round: (n: number) => `Round ${n}`,
  finished: "finished",
  beTester: "Be a tester — 1 min",
  create: "Create a test",
  noSignup: "No signup. Testers install nothing.",
  task: (task: string) => `Task: “${task}”`,
  openSample: "Open the sample dashboard",
  stepsTitle: "A hallway test in four steps",
  steps: [
    ["Add one line", "Paste the script before </body>. It stays silent unless someone opens your tester link."],
    ["Write one task", "“Sign up for the waitlist.” Optional: the URL that means they made it."],
    ["Send the link to five people", "They do the task on your real prototype, with a small task bar at the bottom."],
    ["Fix, then run Round 2", "Write what you changed. FirstTest compares the rounds and writes your “what we learned”."],
  ] as [string, string][],
  step1: "Step 1 · your prototype",
  step3: "Step 3 · what testers see — try it",
  compareTitle: "Analytics show what your traffic did. FirstTest shows whether five people could finish one task.",
  analyticsCol: "Session analytics (Hotjar, Clarity)",
  compareRows: [
    "Works before you have users",
    "No account needed to run a test",
    "One task, pass or fail per tester",
    "Compares Round 1 vs Round 2 after a fix",
    "Writes your “what we learned” section",
    "Heatmaps and session video",
  ],
  yes: "Yes",
  no: "No",
  cousins:
    "Closer cousins are research platforms like Maze and Lyssna: full suites with accounts, participant panels and Figma prototype tests. FirstTest is the small version for the week before demo day — free, no account, one task on the prototype you already built, with the Round 1 → Round 2 comparison and the write-up built in.",
  expTape: "Experiment 01",
  expBadge: "Rounds 1–2 · AI QA smoke test",
  expTitle: "FirstTest, tested with FirstTest",
  expQuestionLabel: "Question",
  expQuestion: "Can you set up a test on a phone without getting stuck — and where does it trip?",
  expTaskLabel: "Task for testers",
  expTask: "“Create a test for any website and open its dashboard.” FirstTest’s own snippet records its own pages.",
  expMeasureLabel: "We measure",
  expMeasure: "Finished, retries, dead and rage clicks, ease 1–5, time.",
  expCaption: "Experiment 01 results, from FirstTest’s exported Iteration Log.",
  expCols: ["Round", "Finished", "Submits", "Ease", "Time"],
  expRounds: ["Round 1", "Round 2 · fixed"],
  expNote:
    "Run on 12 Dec 2026 by an AI QA assistant on a phone-sized screen (tester name “AI QA run”) — one session per round, not outside users. Its times include the agent’s own delays, so read the time column as a rough signal. Round 2 repeated the same input after the fix, so it confirms the fixes rather than testing new people. Finished, ease and time come from FirstTest’s exported Iteration Log; submits are counted from the recorded events. The four findings are rows 06–09 of the build log above. Rounds 3–8, with friends, are under “Real testers” at the top.",
  limitsTitle: "Honest limits",
  limitVideo: "No screen video or heatmap images — clicks, pages and timing only.",
  /** text around the two code samples: before `?q=…`, between, after `?q` */
  limitQuery: [
    "Never records keystrokes or what testers type. Page addresses are saved without their query values (",
    " becomes ",
    ").",
  ] as [string, string, string],
  limitFive: "Five testers find big problems, not small ones. It is a hallway test, not a study.",
  limitScript: "Your prototype must let you add a script tag.",
  limitAnimate: "Any change on the page counts as a response to a click, so pages that animate all the time can hide dead clicks.",
};

const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    tape: "Untuk pelajar & pembuat indie",
    headline: "Lihat lima teman mencoba prototipemu. Perbaiki bagian yang bikin mereka tersandung.",
    introBefore:
      "Pasang satu script tag, tulis satu tugas, kirim satu link. FirstTest merekam klik, halaman, dan jeda — lalu menunjukkan siapa yang selesai, di mana mereka tersangkut, dan ",
    introMark: "apa yang berubah setelah kamu perbaiki",
    introAfter: ".",
    stripLabel: (f1, n1, f2, n2) =>
      `Contoh hasil: Ronde 1, ${f1} dari ${n1} selesai. Ronde 2 setelah satu perbaikan, ${f2} dari ${n2} selesai. Buka contoh dashboard.`,
    round: (n) => `Ronde ${n}`,
    finished: "selesai",
    beTester: "Jadi penguji — 1 menit",
    create: "Buat tes",
    noSignup: "Tanpa daftar akun. Penguji tidak perlu instal apa pun.",
    task: (task) => `Tugas: “${task}”`,
    openSample: "Buka contoh dashboard",
    stepsTitle: "Tes cepat ke teman, dalam empat langkah",
    steps: [
      ["Tambahkan satu baris", "Tempel script-nya sebelum </body>. Script ini diam saja sampai ada yang membuka link pengujimu."],
      ["Tulis satu tugas", "“Daftar ke waitlist.” Opsional: URL yang menandakan mereka berhasil."],
      ["Kirim link-nya ke lima orang", "Mereka mengerjakan tugasnya di prototipe aslimu, dengan bilah tugas kecil di bagian bawah."],
      ["Perbaiki, lalu jalankan Ronde 2", "Tulis apa yang kamu ubah. FirstTest membandingkan kedua ronde dan menuliskan bagian “Yang kami pelajari” untukmu."],
    ],
    step1: "Langkah 1 · prototipemu",
    step3: "Langkah 3 · yang dilihat penguji — coba sendiri",
    compareTitle:
      "Analytics menunjukkan apa yang dilakukan pengunjungmu. FirstTest menunjukkan apakah lima orang bisa menyelesaikan satu tugas.",
    analyticsCol: "Analytics sesi (Hotjar, Clarity)",
    compareRows: [
      "Bisa dipakai sebelum kamu punya pengguna",
      "Tanpa akun untuk menjalankan tes",
      "Satu tugas, lulus atau gagal per penguji",
      "Membandingkan Ronde 1 vs Ronde 2 setelah perbaikan",
      "Menuliskan bagian “Yang kami pelajari” untukmu",
      "Heatmap dan video sesi",
    ],
    yes: "Ya",
    no: "Tidak",
    cousins:
      "Pembanding yang lebih dekat adalah platform riset seperti Maze dan Lyssna: paket lengkap dengan akun, panel partisipan, dan tes prototipe Figma. FirstTest versi kecilnya, untuk seminggu sebelum demo day. Gratis, tanpa akun, satu tugas di prototipe yang sudah kamu buat — perbandingan Ronde 1 → Ronde 2 dan laporan tertulisnya sudah termasuk.",
    expTape: "Eksperimen 01",
    expBadge: "Ronde 1–2 · uji cepat AI QA",
    expTitle: "FirstTest, dites pakai FirstTest",
    expQuestionLabel: "Pertanyaan",
    expQuestion: "Bisakah kamu membuat tes lewat HP tanpa tersangkut — dan di bagian mana kamu tersandung?",
    expTaskLabel: "Tugas untuk penguji",
    expTask: "“Buat tes untuk website apa saja, lalu buka dashboard-nya.” Snippet milik FirstTest sendiri merekam halaman-halamannya.",
    expMeasureLabel: "Yang kami ukur",
    expMeasure: "Selesai atau tidak, percobaan ulang, klik mati dan klik frustrasi, kemudahan 1–5, waktu.",
    expCaption: "Hasil Eksperimen 01, dari Log iterasi FirstTest yang diekspor.",
    expCols: ["Ronde", "Selesai", "Submit", "Kemudahan", "Waktu"],
    expRounds: ["Ronde 1", "Ronde 2 · diperbaiki"],
    expNote:
      "Dijalankan pada 12 Des 2026 oleh asisten AI QA di layar seukuran HP (nama penguji “AI QA run”) — satu sesi per ronde, bukan pengguna dari luar. Waktunya ikut menghitung jeda dari agen itu sendiri, jadi anggap kolom waktu sebagai gambaran kasar saja. Ronde 2 mengulang input yang sama setelah perbaikan, jadi ronde ini memastikan perbaikannya bekerja, bukan menguji orang baru. Selesai, kemudahan, dan waktu diambil dari Log iterasi FirstTest yang diekspor; jumlah submit dihitung dari event yang terekam. Keempat temuan ini adalah baris 06–09 di log pembuatan di atas. Ronde 3–8 bersama teman ada di bagian “Penguji sungguhan” di atas.",
    limitsTitle: "Batasan, apa adanya",
    limitVideo: "Tidak ada video layar atau gambar heatmap — hanya klik, halaman, dan waktu.",
    limitQuery: [
      "Tidak pernah merekam ketikan atau apa yang diketik penguji. Alamat halaman disimpan tanpa nilai query-nya (",
      " jadi ",
      ").",
    ],
    limitFive: "Lima penguji bisa menemukan masalah besar, bukan yang kecil. Ini tes cepat ke teman, bukan studi riset.",
    limitScript: "Prototipemu harus bisa ditambahi script tag.",
    limitAnimate:
      "Perubahan apa pun di halaman dihitung sebagai respons atas klik, jadi halaman yang terus beranimasi bisa menyembunyikan klik mati.",
  },
};

export default async function Home() {
  const lang = await getLang();
  const t = COPY[lang];
  const { metricsByRound } = buildDetail(sampleSessions, sampleRounds);
  // the sample's own text (name, task, change note) in the reader's language
  const sample = localizeSample({ test: sampleTest, round2: sampleRounds[1] }, lang);
  const [r1, r2] = metricsByRound;

  return (
    <>
      <SiteHeader />
      <main className="flex-1">
        {/* Hero: the outcome is visible before any scrolling */}
        <div className="ruled-paper">
        <section className="mx-auto grid max-w-6xl gap-10 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-14 lg:pt-16">
          <div className="stagger min-w-0 max-w-xl">
            <Tape as="p">{t.tape}</Tape>
            <h1 className="mt-3 text-[2.05rem] leading-[1.08] font-semibold tracking-tight text-balance sm:text-5xl">
              {t.headline}
            </h1>
            <p className="mt-5 text-lg leading-relaxed text-ink-soft text-pretty">
              {t.introBefore}<span className="mark mark-end [--mark-delay:650ms]">{t.introMark}</span>{t.introAfter}
            </p>
            {/* Phones: show the outcome before the fold; desktop shows the full card beside the copy */}
            <Link
              href="/d/demo?key=demo"
              className="mt-6 flex items-center gap-3 rounded-xl border border-line bg-surface p-3 shadow-[var(--shadow-card)] lg:hidden"
              aria-label={t.stripLabel(r1.finished, r1.testers, r2.finished, r2.testers)}
            >
              <span className="grid min-w-0 flex-1 grid-cols-[auto_auto_auto] items-baseline justify-start gap-x-3" aria-hidden>
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{t.round(1)}</span>
                <span />
                <span className="font-mono text-[10px] uppercase tracking-wider text-muted">{t.round(2)}</span>
                <span className="text-2xl font-semibold tracking-tight tabular">
                  {r1.finished}/{r1.testers}
                </span>
                <ArrowRight className="size-4 self-center text-muted" />
                <span className="text-2xl font-semibold tracking-tight tabular">
                  {r2.finished}/{r2.testers}
                  <span className="ml-1.5 text-sm font-normal text-muted">{t.finished}</span>
                </span>
              </span>
              <span className="grid justify-items-end gap-1 text-right" aria-hidden>
                <SampleBadge />
                <span className="font-mono text-xs text-ink-soft tabular">
                  {fmtDuration(r1.medianTimeMs)} → {fmtDuration(r2.medianTimeMs)}
                </span>
              </span>
            </Link>
            <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:mt-8">
              <ButtonLink href="/go/demo" size="lg">
                {t.beTester} <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href="/new" size="lg" variant="secondary">
                {t.create}
              </ButtonLink>
            </div>
            <p className="mt-3 text-sm text-muted">{t.noSignup}</p>
          </div>

          <Card className="rise-in relative min-w-0 p-5 [--d:180ms] [--mark-delay:900ms] [--tape-delay:520ms] sm:p-7">
            <TapeStrip className="-top-2.5 left-1/2 -translate-x-1/2 -rotate-2" />
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-medium">{sample.test.name}</p>
                <p className="mt-0.5 text-sm text-muted">{t.task(sample.test.task)}</p>
              </div>
              <SampleBadge />
            </div>
            <div className="mt-6">
              <RoundCompare before={r1} after={r2} round={sample.round2} />
            </div>
            <Link
              href="/d/demo?key=demo"
              className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium underline decoration-line-strong underline-offset-4 hover:decoration-ink"
            >
              {t.openSample} <ArrowRight className="size-3.5" aria-hidden />
            </Link>
          </Card>
        </section>
        </div>

        {/* Real people testing FirstTest with FirstTest: the strongest evidence, right after the hero */}
        <RealRounds />

        {/* How it works: one numbered sequence, real artifacts instead of icon cards */}
        <section className="border-t border-line bg-surface">
          <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
            <div className="min-w-0">
              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{t.stepsTitle}</h2>
              <ol className="mt-8 grid gap-6">
                {t.steps.map(([title, body], i) => (
                  <li key={title} className="reveal grid grid-cols-[2rem_1fr] gap-4">
                    <span className="flex size-8 items-center justify-center rounded-full border border-ink font-mono text-sm tabular" aria-hidden>
                      {i + 1}
                    </span>
                    <div>
                      <p className="font-medium">{title}</p>
                      <p className="mt-1 text-ink-soft">{body}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
            <div className="flex min-w-0 flex-col gap-5">
              <div className="reveal">
                <div className="mb-3 flex items-center justify-between gap-3">
                  <Tape as="p">{t.step1}</Tape>
                  <CopyButton value={SNIPPET.replace(/\n\s+/, " ")} />
                </div>
                <pre className="overflow-x-auto rounded-xl border border-line bg-canvas p-4 font-mono text-[13px] leading-relaxed text-ink-soft">
                  <code>{SNIPPET}</code>
                </pre>
              </div>
              <div className="reveal">
                <Tape as="p" className="mb-3">{t.step3}</Tape>
                <TaskBarDemo task={sample.test.task} />
              </div>
            </div>
          </div>
        </section>

        {/* Positioning against what judges already know */}
        <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="reveal max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
            {t.compareTitle}
          </h2>
          <div className="reveal mt-8 overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-[15px]">
              <thead>
                <tr className="border-b border-line text-sm text-muted">
                  <th className="py-2 pr-4 font-normal" scope="col"></th>
                  <th className="py-2 pr-4 font-medium text-ink" scope="col">FirstTest</th>
                  <th className="py-2 font-normal" scope="col">{t.analyticsCol}</th>
                </tr>
              </thead>
              <tbody className="[&_tr]:border-b [&_tr]:border-line">
                {t.compareRows.map((label, i) => {
                  const [a, b] = COMPARE[i];
                  return (
                    <tr key={label}>
                      <th scope="row" className="py-3 pr-4 font-normal text-ink-soft">{label}</th>
                      <td className="py-3 pr-4">{a ? <Check className="size-4 text-pass" aria-label={t.yes} /> : <Minus className="size-4 text-muted" aria-label={t.no} />}</td>
                      <td className="py-3">{b ? <Check className="size-4 text-pass" aria-label={t.yes} /> : <Minus className="size-4 text-muted" aria-label={t.no} />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="reveal mt-6 max-w-2xl text-ink-soft">{t.cousins}</p>
        </section>

        {/* What testing changed while building FirstTest (real findings, each with a pointer to proof) */}
        <TestingLog />

        {/* Dogfooding (a lab-notebook entry, results only from real rounds) + honest limits */}
        <section className="border-t border-line">
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[1.25fr_1fr] lg:gap-14">
            <Card className="reveal relative min-w-0 p-5 sm:p-7">
              <TapeStrip className="-top-2.5 left-8 rotate-1" />
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Tape>{t.expTape}</Tape>
                <span className="rounded-md border border-line-strong/50 bg-surface px-2 py-0.5 font-mono text-xs text-ink-soft">
                  {t.expBadge}
                </span>
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight">{t.expTitle}</h2>
              <dl className="mt-4 grid gap-3 sm:grid-cols-[8.5rem_1fr] sm:gap-x-4">
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted sm:pt-1">{t.expQuestionLabel}</dt>
                <dd className="text-ink-soft">{t.expQuestion}</dd>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted sm:pt-1">{t.expTaskLabel}</dt>
                <dd className="text-ink-soft">{t.expTask}</dd>
                <dt className="font-mono text-[11px] uppercase tracking-wider text-muted sm:pt-1">{t.expMeasureLabel}</dt>
                <dd className="text-ink-soft">{t.expMeasure}</dd>
              </dl>
              <div className="relative mt-5 overflow-x-auto">
                <table className="w-full min-w-[18rem] border-collapse text-left text-sm">
                  <caption className="sr-only">{t.expCaption}</caption>
                  <thead>
                    <tr className="border-b border-line-strong/40 font-mono text-[11px] uppercase tracking-wider text-muted">
                      <th scope="col" className="py-2 pr-3 font-normal">{t.expCols[0]}</th>
                      <th scope="col" className="py-2 pr-3 font-normal">{t.expCols[1]}</th>
                      <th scope="col" className="py-2 pr-3 font-normal">{t.expCols[2]}</th>
                      <th scope="col" className="py-2 pr-3 font-normal">{t.expCols[3]}</th>
                      <th scope="col" className="py-2 font-normal">{t.expCols[4]}</th>
                    </tr>
                  </thead>
                  <tbody className="[&_tr]:border-b [&_tr]:border-line">
                    {EXP_RESULTS.map(([finished, submits, ease, time], i) => {
                      const round = t.expRounds[i];
                      return (
                        <tr key={round}>
                          <th scope="row" className="py-2.5 pr-3 font-medium">{round}</th>
                          <td className="py-2.5 pr-3 tabular text-ink-soft">{finished}</td>
                          <td className="py-2.5 pr-3 tabular text-ink-soft">{submits}</td>
                          <td className="py-2.5 pr-3 tabular text-ink-soft">{ease}</td>
                          <td className="py-2.5 tabular text-ink-soft">{time}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm text-muted">{t.expNote}</p>
            </Card>
            <div className="reveal min-w-0 lg:pt-4">
              <h2 className="text-2xl font-semibold tracking-tight">{t.limitsTitle}</h2>
              <ul className="mt-3 grid gap-2 text-ink-soft">
                <li>• {t.limitVideo}</li>
                <li>• {t.limitQuery[0]}<code className="font-mono text-[13px]">?q=…</code>{t.limitQuery[1]}<code className="font-mono text-[13px]">?q</code>{t.limitQuery[2]}</li>
                <li>• {t.limitFive}</li>
                <li>• {t.limitScript}</li>
                <li>• {t.limitAnimate}</li>
              </ul>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
