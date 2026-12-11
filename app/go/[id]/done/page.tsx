"use client";

import { Check } from "lucide-react";
import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { Logo } from "@/components/site";
import { Button, ButtonLink, Card, Field, Textarea } from "@/components/ui/primitives";
import { endSession } from "@/lib/api";
import { cn } from "@/lib/format";
import { Tape } from "@/components/ui/tape";
import { SAMPLE_OWNER_KEY, SAMPLE_TEST_ID } from "@/mocks/sample-test";

const SCALE = [
  [1, "Very hard"],
  [2, "Hard"],
  [3, "Okay"],
  [4, "Easy"],
  [5, "Very easy"],
] as const;

function DoneInner() {
  const { id } = useParams<{ id: string }>();
  const sp = useSearchParams();
  const sessionId = sp.get("session") ?? "";
  const outcome = sp.get("outcome");
  const preview = !!sp.get("preview");
  const [ease, setEase] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!ease) return;
    setState("sending");
    try {
      await endSession(sessionId, {
        outcome: outcome === "gave_up" ? "gave_up" : outcome === "success" ? "success" : undefined,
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
      <div className="stagger mt-10">
        <span className="pop-in flex size-10 items-center justify-center rounded-full bg-pass text-white">
          <Check className="size-5" aria-hidden />
        </span>
        <h1 className="mt-4 text-3xl font-semibold tracking-tight">Thank you — that really helps.</h1>
        <p className="mt-2 text-ink-soft">
          {preview
            ? "Preview build: this run skipped the task, so nothing was recorded."
            : "Your session is in the builder’s dashboard. You can close this tab."}
        </p>
        {id === SAMPLE_TEST_ID && !preview && (
          <ButtonLink
            href={`/d/${SAMPLE_TEST_ID}?key=${SAMPLE_OWNER_KEY}${sessionId ? `&you=${encodeURIComponent(sessionId)}` : ""}`}
            className="mt-6"
          >
            See your session on the sample dashboard
          </ButtonLink>
        )}
        <Card className="mt-8 p-5">
          <p className="font-medium">Building something too?</p>
          <p className="mt-1 text-sm text-ink-soft">Make your own hallway test in a minute — no signup.</p>
          <ButtonLink href="/new" variant="secondary" className="mt-4">
            Create a test
          </ButtonLink>
        </Card>
      </div>
    );

  return (
    <form onSubmit={submit} className="stagger mt-10 grid gap-6">
      <div>
        <Tape as="p">{outcome === "gave_up" ? "You gave up — that’s useful too" : "Task finished"}</Tape>
        <h1 className="mt-3 text-3xl font-semibold tracking-tight">How easy was that?</h1>
      </div>
      <fieldset>
        <legend className="sr-only">Ease rating from 1 (very hard) to 5 (very easy)</legend>
        <div className="grid grid-cols-5 gap-2">
          {SCALE.map(([n, label]) => (
            <label
              key={n}
              className={cn(
                "flex cursor-pointer flex-col items-center gap-1 rounded-xl border bg-surface px-1 py-3 text-center transition-[color,background-color,border-color,scale] duration-150 active:scale-95 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ink",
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
              <span className="text-[11px] leading-tight text-muted sm:text-xs">{label}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <Field label="Anything confusing? (optional)" htmlFor="comment">
        <Textarea
          id="comment"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="I couldn’t find where to change the day…"
          maxLength={500}
        />
      </Field>
      {state === "error" && (
        <p className="text-sm text-fail" role="alert">
          Couldn’t send. Check your connection and try again.
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" size="lg" disabled={!ease} loading={state === "sending"}>
          Send feedback
        </Button>
        {!ease && <span className="text-sm text-muted">Pick a number first.</span>}
      </div>
      {preview && (
        <p className="text-sm text-muted">
          Preview build: the recorder for prototypes on other sites (t.js) isn’t built yet, so this run skipped the
          task. Test ID <span className="font-mono">{id}</span>.
        </p>
      )}
    </form>
  );
}

export default function DonePage() {
  return (
    <main className="ruled-paper flex flex-1 flex-col">
      <div className="mx-auto w-full max-w-xl px-4 py-8 sm:py-14">
        <Logo />
        <Suspense>
          <DoneInner />
        </Suspense>
      </div>
    </main>
  );
}
