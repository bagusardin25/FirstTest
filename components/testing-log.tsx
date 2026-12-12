import { Tape } from "@/components/ui/tape";
import type { Lang } from "@/lib/i18n";
import { getLang } from "@/lib/i18n-server";

// Real findings from running FirstTest's own flows while building it, each with where to check it.
// Keep this list honest: only things that happened, only changes that shipped.
// Both languages list the same nine rows in the same order. Quotes of what FirstTest showed at the
// time (fix text, advice, field labels) stay in English in both, because that is what was recorded.
const en = {
  tape: "Build log",
  title: "What testing changed while building",
  intro:
    "Each row is something we saw while running FirstTest’s own flows on phone and desktop, and what we changed because of it. These rows come from the builder and an AI QA assistant, before friends tested; what friends found is under “Real testers” above.",
  found: "Found",
  changed: "Changed",
  where: "Where to check",
  note: "Rows 02–05 were fixed before the repository’s first commit, so git shows only the fixed code. Row 01’s before and after are both in the git history.",
  findings: [
    {
      found:
        "First live run (12 Dec): the fix text read “…on /demo-app/room/b2?date=tomorrow&time=15”. Problems were grouped by full address, so one confusing picture would split into a separate problem for every date and time testers picked.",
      changed: "Problems are now grouped by page; query strings are ignored.",
      proof: "tests/metrics.test.ts › groups the same dead click on one page across different query strings",
    },
    {
      found:
        "Phone run on StudyNook: tapping a room link was logged as a dead click, because the next page took 1.1 s to load and the check gave up after 1 s.",
      changed: "A page change within 3 s now counts as the click working.",
      proof: "lib/recorder.ts › NAV_CREDIT_MS",
    },
    {
      found: "Builder review on a phone: the Round 1 → Round 2 result sat below the fold, so the point of the product was invisible.",
      changed: "A compact result strip now sits in the phone hero.",
      proof: "app/page.tsx › phone-only result strip",
    },
    {
      found: "375 px phone check: the landing page was 385 px wide and scrolled sideways.",
      changed: "Fixed the table that leaked out of its box; every page re-checked at 375 px.",
      proof: "evidence/2026-12-12-what-testing-changed.md",
    },
    {
      found: "An empty dashboard offered “Start Round 2” before anyone had tested Round 1.",
      changed: "The button appears only once the current round has testers.",
      proof: "app/d/[id]/dashboard.tsx",
    },
    {
      found:
        "Experiment 01, Round 1 (AI QA run, phone): the saved session held the new dashboard’s address with its private ?key=… FirstTest was saving full page addresses, query values included.",
      changed: "Only the names of query parameters are saved now (?key=… becomes ?key) — in the snippet, and again in the API.",
      proof: "tests/url.test.ts › page addresses are saved without query values",
    },
    {
      found:
        "Same run: selecting the link field with a triple-click counted as a rage click, so the top fix told the builder to “give instant feedback” on a text field.",
      changed: "Clicks in text fields no longer count toward rage clicks.",
      proof: "tests/url.test.ts › a triple-click that selects text in a field is not rage",
    },
    {
      found:
        "Same run: “brewlist.vercel.app” was rejected until retyped with https://, and the dashboard address in the result card could be selected but not opened.",
      changed:
        "Links without https:// are accepted, and the dashboard link has an Open button. Round 2 (same AI tester, same input): one submit instead of two.",
      proof: "Experiment 01 below · app/new/page.tsx",
    },
    {
      found:
        "Reading the exported log: clicks on form fields were named by their placeholder (“StudyNook”), which reads as if the tester typed it.",
      changed: "Fields are named by their label (“Prototype name”) in sessions recorded from now on.",
      proof: "lib/recorder.ts › fieldLabel",
    },
  ],
};

const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    tape: "Log pembuatan",
    title: "Yang diubah berkat pengujian selama membangun",
    intro:
      "Tiap baris adalah sesuatu yang kami lihat saat menjalankan alur FirstTest sendiri di HP dan desktop, beserta apa yang kami ubah karenanya. Baris-baris ini dari pembuat dan asisten AI QA, sebelum teman-teman menguji; temuan dari teman ada di bagian “Penguji sungguhan” di atas.",
    found: "Temuan",
    changed: "Yang diubah",
    where: "Cek di",
    note: "Baris 02–05 sudah diperbaiki sebelum commit pertama di repo, jadi git hanya menampilkan kode yang sudah diperbaiki. Versi sebelum dan sesudah baris 01 dua-duanya ada di riwayat git.",
    findings: [
      {
        found:
          "Uji live pertama (12 Des): teks perbaikannya berbunyi “…on /demo-app/room/b2?date=tomorrow&time=15”. Masalah dikelompokkan per alamat lengkap, jadi satu gambar yang membingungkan bisa terpecah jadi masalah terpisah untuk setiap tanggal dan jam yang dipilih penguji.",
        changed: "Sekarang masalah dikelompokkan per halaman; query string diabaikan.",
        proof: "tests/metrics.test.ts › groups the same dead click on one page across different query strings",
      },
      {
        found:
          "Uji di HP pada StudyNook: mengetuk link ruangan tercatat sebagai klik mati, karena halaman berikutnya butuh 1,1 detik untuk dimuat, sementara pengecekannya berhenti setelah 1 detik.",
        changed: "Pindah halaman dalam 3 detik sekarang dihitung sebagai klik yang berhasil.",
        proof: "lib/recorder.ts › NAV_CREDIT_MS",
      },
      {
        found:
          "Review pembuat di HP: hasil Ronde 1 → Ronde 2 baru kelihatan setelah scroll, jadi inti produknya tidak terlihat di layar pertama.",
        changed: "Sekarang ada strip hasil ringkas di bagian paling atas versi HP.",
        proof: "app/page.tsx › strip hasil khusus HP",
      },
      {
        found: "Cek HP 375 px: landing page-nya selebar 385 px dan bisa digeser ke samping.",
        changed: "Tabel yang keluar dari kotaknya sudah diperbaiki; semua halaman dicek ulang di 375 px.",
        proof: "evidence/2026-12-12-what-testing-changed.md",
      },
      {
        found: "Dashboard yang masih kosong sudah menawarkan “Start Round 2” padahal belum ada yang menguji Ronde 1.",
        changed: "Tombolnya baru muncul setelah ronde yang sedang berjalan punya penguji.",
        proof: "app/d/[id]/dashboard.tsx",
      },
      {
        found:
          "Eksperimen 01, Ronde 1 (AI QA run, HP): sesi yang tersimpan memuat alamat dashboard baru lengkap dengan ?key=… privatnya. Ternyata FirstTest menyimpan alamat halaman secara utuh, termasuk nilai query-nya.",
        changed: "Sekarang hanya nama parameter query yang disimpan (?key=… jadi ?key) — di snippet, dan sekali lagi di API.",
        proof: "tests/url.test.ts › page addresses are saved without query values",
      },
      {
        found:
          "Uji yang sama: memilih isi kolom link dengan klik tiga kali terhitung sebagai klik frustrasi, jadi perbaikan teratas menyuruh pembuat untuk “give instant feedback” di sebuah kolom teks.",
        changed: "Klik di kolom teks tidak lagi dihitung sebagai klik frustrasi.",
        proof: "tests/url.test.ts › a triple-click that selects text in a field is not rage",
      },
      {
        found:
          "Uji yang sama: “brewlist.vercel.app” ditolak sampai diketik ulang dengan https://, dan alamat dashboard di kartu hasil bisa diseleksi tapi tidak bisa dibuka.",
        changed:
          "Link tanpa https:// sekarang diterima, dan link dashboard punya tombol Buka. Ronde 2 (penguji AI yang sama, input yang sama): cukup satu kali submit, bukan dua.",
        proof: "Eksperimen 01 di bawah · app/new/page.tsx",
      },
      {
        found:
          "Saat membaca log yang diekspor: klik di kolom form dinamai sesuai placeholder-nya (“StudyNook”), jadi terbaca seolah-olah penguji yang mengetiknya.",
        changed: "Untuk sesi yang direkam mulai sekarang, kolom dinamai sesuai label-nya (“Prototype name”).",
        proof: "lib/recorder.ts › fieldLabel",
      },
    ],
  },
};

export async function TestingLog() {
  const t = COPY[await getLang()];
  return (
    <section className="border-t border-line" aria-labelledby="testing-log-title">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="reveal">
        <Tape as="p">{t.tape}</Tape>
        <h2 id="testing-log-title" className="mt-3 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.title}
        </h2>
        <p className="mt-3 max-w-2xl text-ink-soft">{t.intro}</p>
        </div>
        <ol className="mt-8 border-t border-line">
          {t.findings.map((f, i) => (
            <li
              key={f.proof}
              className="reveal grid min-w-0 gap-3 border-b border-line py-5 md:grid-cols-[2rem_minmax(0,1.3fr)_minmax(0,1fr)_minmax(0,0.9fr)] md:gap-6"
            >
              <span className="font-mono text-sm text-muted tabular" aria-hidden>
                {String(i + 1).padStart(2, "0")}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{t.found}</p>
                <p className="mt-1 text-ink-soft text-pretty">{f.found}</p>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{t.changed}</p>
                <p className="mt-1 text-pretty">
                  <span className="mark">{f.changed}</span>
                </p>
              </div>
              <div className="min-w-0">
                <p className="font-mono text-[11px] uppercase tracking-wider text-muted">{t.where}</p>
                <p className="mt-1 font-mono text-[13px] leading-relaxed break-words text-ink-soft">{f.proof}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-4 max-w-2xl text-sm text-muted">{t.note}</p>
      </div>
    </section>
  );
}
