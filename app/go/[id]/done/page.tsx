"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState, type FormEvent } from "react";
import { LangSwitch, useLang } from "@/components/lang";
import { Logo } from "@/components/site";
import { Button, ButtonLink, Card, Field, Textarea } from "@/components/ui/primitives";
import { endSession } from "@/lib/api";
import { clearStarted } from "@/lib/tester-return";
import { cn } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { Tape } from "@/components/ui/tape";
import { SAMPLE_OWNER_KEY, SAMPLE_TEST_ID } from "@/mocks/sample-test";

const SCALE = [1, 2, 3, 4, 5] as const;

const en = {
  scale: ["Very hard", "Hard", "Okay", "Easy", "Very easy"],
  thanks: "Thank you — that really helps.",
  previewSkipped: "Preview build: this run skipped the task, so nothing was recorded.",
  saved: "Your session is in the builder’s dashboard. You can close this tab.",
  seeSample: "See your session on the sample dashboard",
  building: "Building something too?",
  buildingHint: "Make your own hallway test in a minute — no signup.",
  create: "Create a test",
  gaveUp: "You gave up — that’s useful too",
  finished: "Task finished",
  saidDone: "You pressed “I’m done”",
  endedEarly: "Task ended",
  howEasy: "How easy was that?",
  legend: "Ease rating from 1 (very hard) to 5 (very easy)",
  comment: "Anything confusing? (optional)",
  commentPlaceholder: "I couldn’t find where to change the day…",
  commentCount: (n: number) => `${n}/500 characters`,
  sendError: "Couldn’t send. Check your connection and try again.",
  send: "Send feedback",
  sending: "Sending…",
  pickFirst: "Pick a number first.",
  previewNote:
    "Preview build: the recorder for prototypes on other sites (t.js) isn’t built yet, so this run skipped the task. Test ID ",
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    scale: ["Sangat sulit", "Sulit", "Biasa", "Mudah", "Sangat mudah"],
    thanks: "Terima kasih — ini sangat membantu.",
    previewSkipped: "Versi pratinjau: percobaan ini melewati tugas, jadi tidak ada yang direkam.",
    saved: "Sesimu sudah masuk ke dashboard pembuat. Kamu boleh menutup tab ini.",
    seeSample: "Lihat sesimu di dashboard sampel",
    building: "Sedang membuat sesuatu juga?",
    buildingHint: "Buat tes kegunaanmu sendiri dalam semenit — tanpa daftar akun.",
    create: "Buat tes",
    gaveUp: "Kamu menyerah — itu juga berguna",
    finished: "Tugas selesai",
    saidDone: "Kamu menekan “Selesai”",
    endedEarly: "Tugas diakhiri",
    howEasy: "Seberapa mudah tadi?",
    legend: "Nilai kemudahan dari 1 (sangat sulit) sampai 5 (sangat mudah)",
    comment: "Ada yang membingungkan? (opsional)",
    commentPlaceholder: "Aku tidak menemukan tempat untuk mengganti harinya…",
    commentCount: (n: number) => `${n}/500 karakter`,
    sendError: "Gagal mengirim. Cek koneksimu lalu coba lagi.",
    send: "Kirim masukan",
    sending: "Mengirim…",
    pickFirst: "Pilih angka dulu.",
    previewNote:
      "Versi pratinjau: perekam untuk prototipe di situs lain (t.js) belum dibuat, jadi percobaan ini melewati tugas. ID tes ",
  },
};

function DoneInner() {
  const t = COPY[useLang()];
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const sessionId = sp.get("session") ?? "";
  const outcome = sp.get("outcome");
  const preview = !!sp.get("preview");
  const [ease, setEase] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  // the task is over: the intro page no longer needs to offer "end the task here"
  useEffect(() => clearStarted(), []);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ease) return;
    setState("sending");
    try {
      await endSession(sessionId, {
        outcome: outcome === "gave_up" || outcome === "success" || outcome === "missed_goal" ? outcome : undefined,
        easeScore: ease,
        comment: comment.trim() || undefined,
      });
      setState("sent");
    } catch {
      setState("error");
    }
  }

  if (state === "sent")
    return (
      <div className="stagger-fast mt-10">
        <span className="pop-in flex size-10 items-center justify-center rounded-full bg-pass text-white">
          {/* the tick draws itself once (static with reduced motion) */}
          <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path className="draw-check" d="M5 12.5 9.5 17 19 7.5" />
          </svg>
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">{t.thanks}</h1>
        <p className="mt-2 text-ink-soft">{preview ? t.previewSkipped : t.saved}</p>
        {id === SAMPLE_TEST_ID && !preview && (
          <ButtonLink
            href={`/d/${SAMPLE_TEST_ID}?key=${SAMPLE_OWNER_KEY}${sessionId ? `&you=${encodeURIComponent(sessionId)}` : ""}`}
            className="mt-6"
          >
            {t.seeSample}
          </ButtonLink>
        )}
        <Card className="mt-8 p-5">
          <p className="font-medium">{t.building}</p>
          <p className="mt-1 text-sm text-ink-soft">{t.buildingHint}</p>
          <ButtonLink href="/new" variant="secondary" className="mt-4">
            {t.create}
          </ButtonLink>
        </Card>
      </div>
    );

  return (
    <form onSubmit={submit} className="stagger mt-10 grid gap-6">
      <div>
        <Tape as="p">
          {outcome === "gave_up"
            ? t.gaveUp
            : outcome === "missed_goal"
              ? t.saidDone
              : outcome === "abandoned"
                ? t.endedEarly
                : t.finished}
        </Tape>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">{t.howEasy}</h1>
      </div>
      <fieldset>
        <legend className="sr-only">{t.legend}</legend>
        <div className="grid grid-cols-5 gap-2">
          {SCALE.map((n, i) => (
            <label
              key={n}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1 rounded-xl border bg-surface px-1 py-3 text-center transition-[color,background-color,border-color,scale] duration-[120ms] active:scale-[0.96] has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink",
                ease === n ? "border-ink bg-highlight-soft" : "border-line-strong/50 hover:border-ink",
              )}
            >
              <input
                type="radio"
                name="ease"
                value={n}
                className="sr-only"
                checked={ease === n}
                onChange={() => setEase(n)}
              />
              <span className="font-mono text-xl font-semibold tabular">{n}</span>
              <span className="text-[11px] leading-tight text-muted sm:text-xs">{t.scale[i]}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {/* the field stops at 500 characters: a Round 8 tester only found out by hitting the limit */}
      <Field label={t.comment} htmlFor="comment" hint={t.commentCount(comment.length)}>
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={t.commentPlaceholder}
          maxLength={500}
          aria-describedby="comment-hint"
        />
      </Field>
      {state === "error" && (
        <p className="text-sm text-fail" role="alert">
          {t.sendError}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={!ease} loading={state === "sending"}>
          {state === "sending" ? t.sending : t.send}
        </Button>
        {!ease && <span className="text-sm text-muted">{t.pickFirst}</span>}
      </div>
      {preview && (
        <p className="text-sm text-muted">
          {t.previewNote}<span className="font-mono">{id}</span>.
        </p>
      )}
    </form>
  );
}

export default function DonePage() {
  return (
    <main className="ruled-paper flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-xl px-4 py-8 sm:py-14">
        <div className="flex items-center justify-between gap-4">
          <Logo />
          <LangSwitch />
        </div>
        <Suspense>
          <DoneInner />
        </Suspense>
      </div>
    </main>
  );
}
