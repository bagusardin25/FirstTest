"use client";

import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState, useSyncExternalStore } from "react";
import { useLang } from "@/components/lang";
import { endSession, getPublicTest, sendEvents } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import * as rec from "@/lib/recorder";
import type { PublicTest } from "@/lib/types";
import { TaskBar } from "./task-bar";

const en = { complete: "Task complete", ended: "Ended" };
const COPY: Record<Lang, typeof en> = { en, id: { complete: "Tugas selesai", ended: "Berakhir" } };

const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * The live task bar + recorder for a prototype that embeds FirstTest.
 * Renders nothing unless this tab is in a tester session (?ft=…).
 * testId is the page's own test, or rec.ANY_TEST for a page that hosts any test.
 */
export function LiveTaskBar({ testId: pageTest }: { testId: string }) {
  const router = useRouter();
  const lang = useLang();
  const t = COPY[lang];
  const session = useSyncExternalStore(rec.subscribe, rec.getSnapshot, rec.getServerSnapshot);
  const [test, setTest] = useState<PublicTest | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [ended, setEnded] = useState<{ outcome: rec.Finish; label: string; ms: number } | null>(null);

  const active = !!session && (pageTest === rec.ANY_TEST ? !!session.anyTest : session.testId === pageTest);
  const testId = active ? session.testId : pageTest;

  // start (?ft=…) or resume this tab's tester session
  useEffect(() => {
    rec.init(pageTest);
  }, [pageTest]);

  // load the task text and success rule
  useEffect(() => {
    if (!active) return;
    let alive = true;
    getPublicTest(testId, lang)
      .then((t) => alive && setTest(t))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [active, testId, lang]);

  // ticking clock
  const startedAt = session?.startedAt;
  useEffect(() => {
    if (!startedAt || ended) return;
    const tick = () => setElapsed(Date.now() - startedAt);
    const iv = setInterval(tick, 1000);
    const first = setTimeout(tick, 0);
    return () => {
      clearInterval(iv);
      clearTimeout(first);
    };
  }, [startedAt, ended]);

  async function end(outcome: rec.Finish) {
    if (ended || !session) return;
    // show the end state first so the bar never blinks out while we send
    setEnded({ outcome, label: outcome === "success" ? t.complete : t.ended, ms: Date.now() - session.startedAt });
    const r = await rec.finish(outcome, sendEvents);
    if (!r) return;
    await endSession(r.sessionId, { outcome });
    await pause(outcome === "success" ? 1100 : 300);
    router.push(`/go/${r.testId}/done?session=${r.sessionId}&outcome=${outcome}`);
  }
  const onSuccess = useEffectEvent(() => void end("success"));

  // record while the task runs
  const sessionId = session?.sessionId;
  useEffect(() => {
    if (!sessionId || !test) return;
    return rec.attach({
      successUrlContains: test.successUrlContains,
      send: sendEvents,
      onSuccess,
    });
  }, [sessionId, test]);

  if (!test || (!active && !ended)) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 px-2 pb-2 sm:px-4 sm:pb-4" {...{ [rec.UI_ATTR]: "" }}>
      <TaskBar
        className="mx-auto max-w-3xl"
        task={test.task}
        elapsedMs={ended ? ended.ms : elapsed}
        onDone={() => void end(rec.doneOutcome(test.successUrlContains))}
        onGiveUp={() => void end("gave_up")}
        ended={ended ?? undefined}
      />
    </div>
  );
}
