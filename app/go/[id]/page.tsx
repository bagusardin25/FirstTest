"use client";

import { ArrowRight, CircleAlert, ShieldCheck } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Logo } from "@/components/site";
import { Button, ButtonLink, Card, Field, Input, SampleBadge, Skeleton } from "@/components/ui/primitives";
import { ApiError, getPublicTest, startSession, USE_MOCK } from "@/lib/api";
import type { PublicTest } from "@/lib/types";
import { Tape } from "@/components/ui/tape";

export default function TesterIntroPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [test, setTest] = useState<PublicTest | null>(null);
  const [error, setError] = useState<{ status: number; message: string } | null>(null);
  const [name, setName] = useState("");
  const [starting, setStarting] = useState(false);

  useEffect(() => {
    let alive = true;
    getPublicTest(id)
      .then((t) => alive && setTest(t))
      .catch((e) => alive && setError({ status: e instanceof ApiError ? e.status : 0, message: e.message }));
    return () => {
      alive = false;
    };
  }, [id]);

  async function start() {
    if (!test) return;
    setStarting(true);
    try {
      const device = window.matchMedia("(max-width: 767px)").matches ? "mobile" : "desktop";
      const r = await startSession(test.id, name.trim() || undefined, device);
      if (USE_MOCK && !test.prototypeUrl.startsWith("/")) {
        // Preview build: t.js for outside prototypes isn't built yet, so skip to feedback.
        router.push(`/go/${test.id}/done?session=${r.sessionId}&preview=1`);
      } else {
        // a full page load, exactly like opening someone's prototype on another site
        window.location.assign(r.startUrl);
      }
    } catch (e) {
      setError({ status: 0, message: e instanceof Error ? e.message : "Could not start the test." });
      setStarting(false);
    }
  }

  return (
    <main className="ruled-paper flex min-h-full flex-1 flex-col">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 py-8 sm:py-14">
        <Logo />
        {error ? (
          <Card className="mt-10 p-6">
            <CircleAlert className="size-5 text-fail" aria-hidden />
            <h1 className="mt-3 text-xl font-semibold">
              {error.status === 404 ? "This test link doesn’t exist" : "Something went wrong"}
            </h1>
            <p className="mt-2 text-ink-soft">
              {error.status === 404
                ? "Check the link with the person who sent it — it may have a typo."
                : error.message}
            </p>
            <ButtonLink href="/" variant="secondary" className="mt-5">
              Go to FirstTest
            </ButtonLink>
          </Card>
        ) : !test ? (
          <div className="mt-10 grid gap-4" aria-busy="true" aria-label="Loading test">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="stagger mt-10">
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-ink-soft">
                <span className="font-medium text-ink">{test.builderName}</span> asked you to try
              </p>
              {test.isSample && <SampleBadge />}
            </div>
            <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">{test.name}</h1>

            <Card className="mt-6 p-5">
              <Tape as="p">Your task</Tape>
              <p className="mt-3 text-xl leading-snug font-medium">{test.task}</p>
              <p className="mt-3 text-sm text-ink-soft">
                Usually takes a minute or two. There are no wrong answers — if you get stuck, that’s exactly what we need to
                see. Press <span className="font-medium">“I’m done”</span> or <span className="font-medium">“Give up”</span> in the bar at the bottom.
              </p>
            </Card>

            <p className="mt-4 flex gap-2 text-sm text-ink-soft">
              <ShieldCheck className="mt-0.5 size-4 shrink-0 text-pass" aria-hidden />
              <span>
                Records where you click, which pages you open and how long each step takes.{" "}
                <span className="font-medium text-ink">Never</span> what you type, your screen or your camera.
              </span>
            </p>

            <div className="mt-6 grid gap-4">
              <Field label="Your first name (optional)" htmlFor="tester-name" hint="So the builder can thank you.">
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
              <Button size="lg" onClick={start} loading={starting} className="w-full sm:w-auto">
                Start the task <ArrowRight className="size-4" aria-hidden />
              </Button>
              {USE_MOCK && !test.prototypeUrl.startsWith("/") && (
                <p className="text-sm text-muted">
                  Preview build: recording on prototypes hosted elsewhere isn’t live yet, so “Start” skips straight
                  to the feedback screen.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
