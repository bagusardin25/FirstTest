"use client";

import { ArrowRight, CircleAlert, ShieldCheck, Undo2 } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { LangSwitch, useLang } from "@/components/lang";
import { Logo } from "@/components/site";
import { Button, ButtonLink, Card, Field, Input, SampleBadge, Skeleton } from "@/components/ui/primitives";
import { ApiError, endSession, getPublicTest, startSession, USE_MOCK } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import { clearStarted, markStarted, readStarted, type Started } from "@/lib/tester-return";
import type { PublicTest } from "@/lib/types";
import { Tape } from "@/components/ui/tape";

const en = {
  notFound: "This test link doesn’t exist",
  failed: "Something went wrong",
  notFoundHint: "Check the link with the person who sent it — it may have a typo.",
  home: "Go to FirstTest",
  loading: "Loading test",
  askedYou: " asked you to try",
  yourTask: "Your task",
  intro: "Usually takes a minute or two. There are no wrong answers — if you get stuck, that’s exactly what we need to see. Press ",
  done: "“I’m done”",
  or: " or ",
  giveUp: "“Give up”",
  inBar: " in the bar at the bottom.",
  records: "Records where you click, which pages you open and how long each step takes.",
  never: "Never",
  notRecorded: " what you type, your screen or your camera.",
  name: "Your first name (optional)",
  nameHint: "So the builder can thank you.",
  start: "Start the task",
  preview:
    "Preview build: recording on prototypes hosted elsewhere isn’t live yet, so “Start” skips straight to the feedback screen.",
  couldNotStart: "Could not start the test.",
  backTitle: "Back from the prototype?",
  backBody:
    "If you didn’t see the FirstTest task bar at the bottom of the page, the builder’s script isn’t set up there yet. You can end the task here and still leave feedback.",
  endHere: "End the task here",
  backToPrototype: "Back to the prototype",
  /** server messages this page can show, by their English text */
  server: {} as Record<string, string>,
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    notFound: "Link tes ini tidak ada",
    failed: "Ada yang salah",
    notFoundHint: "Cek lagi linknya ke orang yang mengirim — mungkin ada salah ketik.",
    home: "Ke FirstTest",
    loading: "Memuat tes",
    askedYou: " memintamu mencoba",
    yourTask: "Tugasmu",
    intro: "Biasanya cuma satu-dua menit. Tidak ada jawaban yang salah — kalau kamu bingung, justru itu yang perlu kami lihat. Tekan ",
    done: "“Selesai”",
    or: " atau ",
    giveUp: "“Menyerah”",
    inBar: " di bar bagian bawah.",
    records: "Merekam di mana kamu mengklik, halaman apa yang kamu buka, dan berapa lama tiap langkah.",
    never: "Tidak pernah",
    notRecorded: " merekam apa yang kamu ketik, layarmu, atau kameramu.",
    name: "Nama depanmu (opsional)",
    nameHint: "Supaya pembuatnya bisa berterima kasih.",
    start: "Mulai tugas",
    preview:
      "Versi pratinjau: perekaman di prototipe yang di-hosting di tempat lain belum aktif, jadi “Mulai” langsung lompat ke layar masukan.",
    couldNotStart: "Tes tidak bisa dimulai.",
    backTitle: "Kembali dari prototipe?",
    backBody:
      "Kalau bar tugas FirstTest tidak muncul di bagian bawah halaman, script pembuatnya belum terpasang di sana. Kamu tetap bisa mengakhiri tugas di sini dan memberi masukan.",
    endHere: "Akhiri tugas di sini",
    backToPrototype: "Kembali ke prototipe",
    server: {
      "Test not found": "Tes tidak ditemukan.",
      "Something went wrong on our side.": "Ada masalah di sisi kami.",
    },
  },
};

/** a prototype served by FirstTest itself (StudyNook), which the preview build can run */
function onThisSite(url: string) {
  if (url.startsWith("/")) return true;
  try {
    return typeof window !== "undefined" && new URL(url).origin === window.location.origin;
  } catch {
    return false;
  }
}

export default function TesterIntroPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const lang = useLang();
  const t = COPY[lang];
  const [test, setTest] = useState<PublicTest | null>(null);
  // message undefined = our own fallback text, so it follows the language switch
  const [error, setError] = useState<{ status: number; message?: string } | null>(null);
  const [name, setName] = useState("");
  const [starting, setStarting] = useState(false);
  /** this tab started a session for this test and came back here: maybe no task bar showed up */
  const [back, setBack] = useState<Started | null>(null);
  const [ending, setEnding] = useState(false);

  useEffect(() => {
    const check = () => {
      setStarting(false); // the Back button can restore this page mid-"starting"
      setBack(readStarted(id));
    };
    const first = setTimeout(check, 0);
    const onShow = (e: PageTransitionEvent) => e.persisted && check();
    window.addEventListener("pageshow", onShow);
    return () => {
      clearTimeout(first);
      window.removeEventListener("pageshow", onShow);
    };
  }, [id]);

  async function endHere() {
    if (!back || ending) return;
    setEnding(true);
    // left early: the session counts as a tester who did not finish; no-op if it already ended
    await endSession(back.sessionId, { outcome: "abandoned" }).catch(() => {});
    clearStarted();
    router.push(`/go/${id}/done?session=${back.sessionId}&outcome=abandoned`);
  }

  useEffect(() => {
    let alive = true;
    getPublicTest(id, lang)
      .then((t) => alive && setTest(t))
      .catch((e) => alive && setError({ status: e instanceof ApiError ? e.status : 0, message: e.message }));
    return () => {
      alive = false;
    };
  }, [id, lang]);

  async function start(e: FormEvent) {
    e.preventDefault(); // Enter in the name field starts the task too
    if (!test || starting) return;
    setStarting(true);
    try {
      const device = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
      const r = await startSession(test.id, name.trim() || undefined, device);
      if (USE_MOCK && !onThisSite(test.prototypeUrl)) {
        // Preview build: t.js for outside prototypes isn't built yet, so skip to feedback.
        router.push(`/go/${test.id}/done?session=${r.sessionId}&preview=1`);
      } else {
        // the task bar runs on the prototype's site and can't read our cookie, so the
        // tester's language rides along next to ?ft= (before any #hash), and so does the
        // test id, for a shared sample prototype that hosts any test (StudyNook)
        const u = new URL(r.startUrl, window.location.href);
        u.search = `${u.search ? `${u.search}&` : "?"}ftl=${lang}&ftt=${encodeURIComponent(test.id)}`;
        markStarted({ testId: test.id, sessionId: r.sessionId, at: Date.now() });
        // a full page load, exactly like opening someone's prototype on another site
        window.location.assign(u.href);
      }
    } catch (e) {
      setError({ status: 0, message: e instanceof Error ? e.message : undefined });
      setStarting(false);
    }
  }

  return (
    <main className="ruled-paper flex min-h-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-8 sm:py-14">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <LangSwitch />
        </div>
        {error ? (
          <Card className="mt-10 p-6">
            <CircleAlert className="size-5 text-fail" aria-hidden />
            <h1 className="mt-3 text-xl font-semibold">{error.status === 404 ? t.notFound : t.failed}</h1>
            <p className="mt-2 text-ink-soft">
              {error.status === 404
                ? t.notFoundHint
                : error.message === undefined
                  ? t.couldNotStart
                  : (t.server[error.message] ?? error.message)}
            </p>
            <ButtonLink href="/" variant="secondary" className="mt-5">
              {t.home}
            </ButtonLink>
          </Card>
        ) : !test ? (
          <div className="mt-10 grid gap-4" aria-busy="true" aria-label={t.loading}>
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="stagger mt-10">
            {back && !starting && (
              <Card className="mb-6 border-pause/40 bg-pause-soft p-5" role="status">
                <p className="flex items-center gap-2 font-medium">
                  <Undo2 className="size-4 text-pause" aria-hidden /> {t.backTitle}
                </p>
                <p className="mt-1.5 text-sm text-ink-soft">{t.backBody}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button size="sm" onClick={endHere} loading={ending}>
                    {t.endHere}
                  </Button>
                  <ButtonLink href={test.prototypeUrl} size="sm" variant="secondary">
                    {t.backToPrototype}
                  </ButtonLink>
                </div>
              </Card>
            )}
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-ink-soft">
                <span className="font-medium text-ink">{test.builderName}</span>{t.askedYou}
              </p>
              {test.isSample && <SampleBadge />}
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">{test.name}</h1>

            <Card className="mt-6 p-5">
              <Tape as="p">{t.yourTask}</Tape>
              <p className="mt-3 text-xl leading-snug font-medium">{test.task}</p>
              <p className="mt-3 text-sm text-ink-soft">
                {t.intro}<span className="font-medium">{t.done}</span>{t.or}<span className="font-medium">{t.giveUp}</span>{t.inBar}
              </p>
            </Card>

            <p className="mt-4 flex gap-2 text-sm text-ink-soft">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-pass" aria-hidden />
              <span>
                {t.records}{" "}
                <span className="font-medium text-ink">{t.never}</span>{t.notRecorded}
              </span>
            </p>

            <form onSubmit={start} className="mt-6 grid gap-4">
              <Field label={t.name} htmlFor="tester-name" hint={t.nameHint}>
                <Input
                  id="tester-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Rina"
                  autoComplete="given-name"
                  maxLength={40}
                  aria-describedby="tester-name-hint"
                />
              </Field>
              <Button type="submit" size="lg" loading={starting} className="w-full sm:w-auto">
                {t.start} <ArrowRight className="size-4" aria-hidden />
              </Button>
              {USE_MOCK && !onThisSite(test.prototypeUrl) && <p className="text-sm text-muted">{t.preview}</p>}
            </form>
          </div>
        )}
      </div>
    </main>
  );
}
