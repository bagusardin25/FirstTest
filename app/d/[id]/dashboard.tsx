"use client";

import { ArrowRight, CircleAlert, FileText, Link2, Plus, RotateCw, Unplug } from "lucide-react";
import Link from "next/link";
import { useLayoutEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { StuckPointList, FixList } from "@/components/findings";
import { Tape } from "@/components/ui/tape";
import { SessionRow, TimelineAxis, TimelineLegend } from "@/components/session-timeline";
import { Button, ButtonLink, Card, CopyButton, CopyField, Field, Input, SampleBadge, Skeleton, Textarea } from "@/components/ui/primitives";
import { useLang } from "@/components/lang";
import { useTestDetail } from "@/components/use-test-detail";
import { links, startRound, USE_MOCK } from "@/lib/api";
import { cn, delta, fmtDuration, fmtPct } from "@/lib/format";
import type { Lang } from "@/lib/i18n";
import { heuristicFixes, previousWithTesters, silentSessions } from "@/lib/metrics";
import { deltaIn } from "@/lib/report";
import type { RoundMetrics, TestDetail } from "@/lib/types";

const en = {
  finished: "Finished the task",
  medianTime: "Median time",
  ofFinishers: "of finishers",
  rage: "Rage clicks",
  perTester: "per tester",
  dead: "Dead clicks",
  pauses: "Long pauses",
  ease: "Ease rating",
  selfReported: "self-reported",
  needNote: "Write one sentence about what you changed — it becomes part of your iteration log.",
  startFailed: "Could not start the round.",
  changeLabel: (n: number) => `What did you change before Round ${n}?`,
  changeHint: "Testers in the new round use the same link. Results are kept per round.",
  changePlaceholder: "Made the date chips clickable and moved “Book” above the fold on phones.",
  taskLabel: "Task for testers",
  taskHint:
    "Keep it the same so rounds compare fairly. Reword it only if testers misread it — for example, write it in your testers’ language.",
  taskBad: "Keep the task to one sentence, 8–160 characters.",
  successLabel: "Success page (optional)",
  successHint:
    "The task counts as finished when the tester’s URL contains this. Leave it empty if testers press “I’m done” themselves.",
  startRound: (n: number) => `Start Round ${n}`,
  cancel: "Cancel",
  task: "Task:",
  copyTesterLink: "Copy tester link",
  iterationLog: "Iteration log",
  rounds: "Rounds",
  round: (n: number) => `Round ${n}`,
  noTestersYet: (n: number) => `Round ${n} · no testers yet`,
  created: "✓ Test created",
  scriptFirst: "First, check the script tag is on your prototype — without it, nothing is recorded.",
  sendLink: "Send your tester link to five people",
  silentTitle: "FirstTest hasn’t heard from your prototype",
  silentBody: (n: number) =>
    `${n} ${n === 1 ? "tester" : "testers"} opened your link in this round, but no clicks or pages came back, so they saw no task bar. Check that the script tag is on the page your link opens (just before </body>), publish again, then try the tester link yourself.`,
  appearSoon: "Sessions appear here a few seconds after each tester finishes.",
  measures: "This round measures your change: ",
  testerLink: "Tester link",
  checkNew: "Check for new sessions",
  compareLabel: (a: RoundMetrics, b: RoundMetrics) =>
    `Round ${a.roundNumber}: ${a.finished} of ${a.testers} finished. Round ${b.roundNumber}: ${b.finished} of ${b.testers} finished.`,
  finishedWord: "finished",
  whatChanged: "What changed · ",
  stuckTitle: "Where people got stuck",
  stuckSub: "Grouped by element. Ranked by how many testers hit it.",
  sessions: "Sessions",
  sessionsSub: "Each line is one tester, left to right in time.",
  fixesTitle: "Top 3 fixes",
  fixesSub: (n: number) => `For Round ${n}, from what testers actually did.`,
  logTitle: "Your iteration log",
  logBody: "Round-by-round results and what you changed, as Markdown for your README or Devpost “What we learned”.",
  openLog: "Open iteration log",
  sameLink: "Same link for every round.",
  link: "Link",
  visitorsTitle: "Visitors trying the sample",
  visitorsBody:
    "Recorded live from people who tried StudyNook. Not counted in the numbers above, so the sample story stays the same for everyone. Names and comments show only on your own session.",
  showingLatest: (shown: number, total: number) => `Showing the latest ${shown} of ${total} other visitors.`,
  noVisitors: "No visitors yet.",
  tryAsTester: "Try it as a tester",
  showsUpHere: "— your session shows up here.",
  loading: "Loading dashboard",
  incomplete: "This dashboard link is incomplete",
  notFound: "Test not found",
  loadFailed: "Couldn’t load the dashboard",
  incompleteBody: "Dashboard links carry a private key (…?key=…). Open the full link you saved when you created the test.",
  notFoundBody: "Check the link — or create a new test.",
  tryAgain: "Try again",
  createTest: "Create a test",
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    finished: "Menyelesaikan tugas",
    medianTime: "Waktu median",
    ofFinishers: "dari yang selesai",
    rage: "Klik frustrasi",
    perTester: "per penguji",
    dead: "Klik mati",
    pauses: "Jeda lama",
    ease: "Kemudahan",
    selfReported: "dinilai penguji",
    needNote: "Tulis satu kalimat tentang apa yang kamu ubah — kalimat ini masuk ke log iterasimu.",
    startFailed: "Ronde baru gagal dimulai.",
    changeLabel: (n) => `Apa yang kamu ubah sebelum Ronde ${n}?`,
    changeHint: "Penguji di ronde baru memakai link yang sama. Hasil disimpan per ronde.",
    changePlaceholder: "Chip tanggal sekarang bisa diklik, dan “Book” dipindah ke bagian atas layar di ponsel.",
    taskLabel: "Tugas untuk penguji",
    taskHint:
      "Biarkan sama supaya ronde bisa dibandingkan dengan adil. Ubah kalimatnya hanya kalau penguji salah paham — misalnya tulis dalam bahasa pengujimu.",
    taskBad: "Tulis tugas dalam satu kalimat, 8–160 karakter.",
    successLabel: "Halaman sukses (opsional)",
    successHint:
      "Tugas dianggap selesai saat URL penguji memuat teks ini. Kosongkan kalau penguji menekan “Selesai” sendiri.",
    startRound: (n) => `Mulai Ronde ${n}`,
    cancel: "Batal",
    task: "Tugas:",
    copyTesterLink: "Salin link penguji",
    iterationLog: "Log iterasi",
    rounds: "Ronde",
    round: (n) => `Ronde ${n}`,
    noTestersYet: (n) => `Ronde ${n} · belum ada penguji`,
    created: "✓ Tes sudah dibuat",
    scriptFirst: "Pastikan dulu script tag sudah terpasang di prototipemu — tanpa itu, tidak ada yang terekam.",
    sendLink: "Kirim link penguji ke lima orang",
    silentTitle: "FirstTest belum menerima apa pun dari prototipemu",
    silentBody: (n) =>
      `${n} penguji sudah membuka linkmu di ronde ini, tapi tidak ada klik atau halaman yang masuk, jadi mereka tidak melihat bar tugas. Pastikan tag script ada di halaman yang dibuka link itu (tepat sebelum </body>), publish ulang, lalu coba link penguji sendiri.`,
    appearSoon: "Sesi muncul di sini beberapa detik setelah tiap penguji selesai.",
    measures: "Ronde ini mengukur perubahanmu: ",
    testerLink: "Link penguji",
    checkNew: "Cek sesi baru",
    compareLabel: (a, b) =>
      `Ronde ${a.roundNumber}: ${a.finished} dari ${a.testers} selesai. Ronde ${b.roundNumber}: ${b.finished} dari ${b.testers} selesai.`,
    finishedWord: "selesai",
    whatChanged: "Yang diubah · ",
    stuckTitle: "Di mana orang tersangkut",
    stuckSub: "Dikelompokkan per elemen. Diurutkan dari yang paling banyak dialami penguji.",
    sessions: "Sesi",
    sessionsSub: "Tiap baris adalah satu penguji, dari kiri ke kanan sesuai waktu.",
    fixesTitle: "3 perbaikan teratas",
    fixesSub: (n) => `Untuk Ronde ${n}, dari apa yang benar-benar dilakukan penguji.`,
    logTitle: "Log iterasimu",
    logBody: "Hasil tiap ronde dan apa yang kamu ubah, dalam format Markdown untuk README atau bagian “What we learned” di Devpost.",
    openLog: "Buka log iterasi",
    sameLink: "Link yang sama untuk semua ronde.",
    link: "Link",
    visitorsTitle: "Pengunjung yang mencoba sampel",
    visitorsBody:
      "Direkam langsung dari orang yang mencoba StudyNook. Tidak dihitung di angka di atas, jadi cerita sampelnya tetap sama untuk semua orang. Nama dan komentar hanya tampil di sesimu sendiri.",
    showingLatest: (shown, total) => `Menampilkan ${shown} terbaru dari ${total} pengunjung lain.`,
    noVisitors: "Belum ada pengunjung.",
    tryAsTester: "Coba sebagai penguji",
    showsUpHere: "— sesimu akan muncul di sini.",
    loading: "Memuat dashboard",
    incomplete: "Link dashboard ini tidak lengkap",
    notFound: "Tes tidak ditemukan",
    loadFailed: "Dashboard gagal dimuat",
    incompleteBody: "Link dashboard membawa kunci pribadi (…?key=…). Buka link lengkap yang kamu simpan saat membuat tes.",
    notFoundBody: "Cek lagi link-nya — atau buat tes baru.",
    tryAgain: "Coba lagi",
    createTest: "Buat tes",
  },
};

function Metric({
  label,
  value,
  sub,
  change,
  good,
}: {
  label: string;
  value: string;
  sub?: string;
  change?: string;
  good?: boolean | null;
}) {
  return (
    <div className="min-w-0 px-4 py-4 sm:px-5">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 text-2xl font-semibold tracking-tight tabular">{value}</dd>
      <dd className="mt-0.5 flex flex-wrap items-baseline gap-x-2 text-xs tabular">
        {sub && <span className="text-muted">{sub}</span>}
        {change && change !== "—" && (
          <span className={cn("font-mono", good === true ? "text-pass" : good === false ? "text-fail" : "text-muted")}>
            {change}
          </span>
        )}
      </dd>
    </div>
  );
}

function emptyRound(roundNumber: number): RoundMetrics {
  return {
    roundNumber,
    testers: 0,
    finished: 0,
    gaveUp: 0,
    missedGoal: 0,
    successRate: 0,
    medianTimeMs: null,
    rageClicksPerTester: 0,
    deadClicksPerTester: 0,
    hesitationsPerTester: 0,
    avgEase: null,
  };
}

function MetricsRow({ m, prev }: { m: RoundMetrics; prev?: RoundMetrics }) {
  const lang = useLang();
  const t = COPY[lang];
  return (
    <dl className="stagger-fast grid grid-cols-2 gap-px bg-line sm:grid-cols-3 lg:grid-cols-6 [&>*]:bg-surface">
      <Metric
        label={t.finished}
        value={`${m.finished}/${m.testers}`}
        sub={fmtPct(m.successRate)}
        change={prev ? deltaIn(lang, prev.successRate, m.successRate, "pct-points") : undefined}
        good={prev ? (m.successRate === prev.successRate ? null : m.successRate > prev.successRate) : null}
      />
      <Metric
        label={t.medianTime}
        value={fmtDuration(m.medianTimeMs)}
        sub={t.ofFinishers}
        change={prev ? delta(prev.medianTimeMs, m.medianTimeMs, "relative") : undefined}
        good={prev && prev.medianTimeMs !== null && m.medianTimeMs !== null ? m.medianTimeMs < prev.medianTimeMs : null}
      />
      <Metric
        label={t.rage}
        value={String(m.rageClicksPerTester)}
        sub={t.perTester}
        change={prev ? delta(prev.rageClicksPerTester, m.rageClicksPerTester, "absolute") : undefined}
        good={prev ? (m.rageClicksPerTester === prev.rageClicksPerTester ? null : m.rageClicksPerTester < prev.rageClicksPerTester) : null}
      />
      <Metric
        label={t.dead}
        value={String(m.deadClicksPerTester)}
        sub={t.perTester}
        change={prev ? delta(prev.deadClicksPerTester, m.deadClicksPerTester, "absolute") : undefined}
        good={prev ? (m.deadClicksPerTester === prev.deadClicksPerTester ? null : m.deadClicksPerTester < prev.deadClicksPerTester) : null}
      />
      <Metric
        label={t.pauses}
        value={String(m.hesitationsPerTester)}
        sub={t.perTester}
        change={prev ? delta(prev.hesitationsPerTester, m.hesitationsPerTester, "absolute") : undefined}
        good={prev ? (m.hesitationsPerTester === prev.hesitationsPerTester ? null : m.hesitationsPerTester < prev.hesitationsPerTester) : null}
      />
      <Metric
        label={t.ease}
        value={m.avgEase === null ? "—" : `${m.avgEase}/5`}
        sub={t.selfReported}
        change={prev ? delta(prev.avgEase, m.avgEase, "absolute") : undefined}
        good={prev && prev.avgEase !== null && m.avgEase !== null ? (m.avgEase === prev.avgEase ? null : m.avgEase > prev.avgEase) : null}
      />
    </dl>
  );
}

function NewRoundPanel({
  next,
  onCancel,
  onDone,
  testId,
  ownerKey,
  task: currentTask,
  success: currentSuccess = "",
}: {
  next: number;
  onCancel: () => void;
  onDone: (n: number) => void;
  testId: string;
  ownerKey: string;
  task: string;
  success?: string;
}) {
  const t = COPY[useLang()];
  const [note, setNote] = useState("");
  const [task, setTask] = useState(currentTask);
  const [success, setSuccess] = useState(currentSuccess);
  const [err, setErr] = useState<string | null>(null);
  const [taskErr, setTaskErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function submit(e: FormEvent) {
    e.preventDefault();
    const nextTask = task.trim();
    const noteOk = note.trim().length >= 10;
    const taskOk = nextTask.length >= 8 && nextTask.length <= 160;
    setErr(noteOk ? null : t.needNote);
    setTaskErr(taskOk ? null : t.taskBad);
    if (!noteOk || !taskOk) return;
    setBusy(true);
    try {
      const nextSuccess = success.trim();
      const r = await startRound(testId, ownerKey, note.trim(), {
        ...(nextTask !== currentTask ? { task: nextTask } : {}),
        ...(nextSuccess !== currentSuccess ? { successUrlContains: nextSuccess } : {}),
      });
      onDone(r.number);
    } catch (x) {
      setErr(x instanceof Error ? x.message : t.startFailed);
      setBusy(false);
    }
  }
  return (
    <Card className="rise-in p-5">
      <form onSubmit={submit} className="grid gap-4">
        <Field
          label={t.changeLabel(next)}
          htmlFor="change-note"
          error={err ?? undefined}
          hint={t.changeHint}
        >
          <Textarea
            id="change-note"
            autoFocus
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder={t.changePlaceholder}
            invalid={!!err}
          />
        </Field>
        <Field label={t.taskLabel} htmlFor="round-task" error={taskErr ?? undefined} hint={t.taskHint}>
          <Textarea
            id="round-task"
            rows={2}
            value={task}
            onChange={(e) => setTask(e.target.value)}
            invalid={!!taskErr}
          />
        </Field>
        <Field label={t.successLabel} htmlFor="round-success" hint={t.successHint}>
          <Input id="round-success" value={success} onChange={(e) => setSuccess(e.target.value)} placeholder="/done" />
        </Field>
        <div className="flex gap-2">
          <Button type="submit" loading={busy}>
            {t.startRound(next)}
          </Button>
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t.cancel}
          </Button>
        </div>
      </form>
    </Card>
  );
}

function Results({
  data,
  ownerKey,
  reload,
  created,
}: {
  data: TestDetail;
  ownerKey: string;
  reload: () => void;
  created?: boolean;
}) {
  const lang = useLang();
  const t = COPY[lang];
  const { test, rounds, sessions, analyses, metricsByRound, stuckPoints } = data;
  const latestWithData = [...metricsByRound].reverse().find((m) => m.testers > 0)?.roundNumber ?? test.currentRound;
  const [selected, setSelected] = useState<number>(latestWithData);
  const [panel, setPanel] = useState(false);
  // the round tabs' underline slides to the selected tab (moved by hand, no re-render)
  const tabsRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const list = tabsRef.current;
    const ink = inkRef.current;
    if (!list || !ink) return;
    const place = () => {
      const tab = list.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]');
      if (!tab) return;
      ink.style.width = `${tab.offsetWidth}px`;
      ink.style.transform = `translateX(${tab.offsetLeft}px)`;
    };
    place();
    const ro = new ResizeObserver(place);
    ro.observe(list);
    return () => ro.disconnect();
  }, [selected, rounds.length, lang]);
  const { testerLink } = links(test.id, ownerKey);

  // a round that just started isn't in the data until the reload lands: show it empty,
  // not as another round (that read "Round 1 → Round 1" for a moment)
  const m = metricsByRound.find((x) => x.roundNumber === selected) ?? emptyRound(selected);
  const prev = previousWithTesters(metricsByRound, selected);
  const round = rounds.find((r) => r.number === selected);
  const roundSessions = sessions.filter((s) => s.roundNumber === selected);
  const points = stuckPoints.filter((p) => p.roundNumber === selected).slice(0, 6);
  // The API sends rule-based fixes in English; other languages rebuild them from the same stuck points.
  const fixes = useMemo(
    () =>
      selected === latestWithData && data.fixes.length && (lang === "en" || data.fixes[0].source === "ai")
        ? data.fixes
        : heuristicFixes(stuckPoints, m, lang),
    [selected, latestWithData, data.fixes, stuckPoints, m, lang],
  );
  const scale = Math.max(30000, ...analyses.map((a) => a.durationMs)) * 1.04;
  const byId = new Map(analyses.map((a) => [a.sessionId, a]));
  const [loadedAt] = useState(() => Date.now());
  const silent = silentSessions(sessions.filter((s) => s.roundNumber === selected), loadedAt);
  const silentNote = silent > 0 && (
    <div className="flex gap-3 rounded-xl border border-pause/40 bg-pause-soft p-4" role="status">
      <Unplug className="mt-0.5 size-5 shrink-0 text-pause" aria-hidden />
      <div>
        <p className="font-medium">{t.silentTitle}</p>
        <p className="mt-1 text-sm text-ink-soft">{t.silentBody(silent)}</p>
      </div>
    </div>
  );

  return (
    <div className="stagger-fast grid gap-5">
      {/* header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <Tape>Dashboard</Tape>
            {test.isSample && <SampleBadge />}
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-balance">{test.name}</h1>
          <p className="mt-1 text-ink-soft">{t.task} “{test.task}”</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <CopyButton value={testerLink} label={t.copyTesterLink} />
          <ButtonLink href={`/d/${test.id}/log?key=${encodeURIComponent(ownerKey)}`} variant="secondary" size="sm">
            <FileText className="size-4" aria-hidden /> {t.iterationLog}
          </ButtonLink>
          {/* the shared sample is read-only once it lives in the real database */}
          {!panel && !(test.isSample && !USE_MOCK) && (metricsByRound.find((x) => x.roundNumber === test.currentRound)?.testers ?? 0) > 0 && (
            <Button size="sm" onClick={() => setPanel(true)}>
              <Plus className="size-4" aria-hidden /> {t.startRound(test.currentRound + 1)}
            </Button>
          )}
        </div>
      </div>

      {panel && (
        <NewRoundPanel
          next={test.currentRound + 1}
          testId={test.id}
          ownerKey={ownerKey}
          task={test.task}
          success={test.successUrlContains}
          onCancel={() => setPanel(false)}
          onDone={(n) => {
            setPanel(false);
            setSelected(n);
            reload();
          }}
        />
      )}

      {/* round switcher */}
      <div
        ref={tabsRef}
        role="tablist"
        aria-label={t.rounds}
        className="relative flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none]"
      >
        <span
          ref={inkRef}
          className="pointer-events-none absolute bottom-0 left-0 h-0.5 w-0 bg-ink transition-[transform,width] duration-200 ease-out"
          aria-hidden
        />
        {rounds.map((r) => {
          const rm = metricsByRound.find((x) => x.roundNumber === r.number);
          const active = r.number === selected;
          return (
            <button
              key={r.number}
              role="tab"
              aria-selected={active}
              onClick={() => setSelected(r.number)}
              className={cn(
                "-mb-px flex cursor-pointer items-center gap-2 border-b-2 px-3 py-2.5 text-sm whitespace-nowrap transition-colors duration-150",
                active ? "border-transparent font-medium text-ink" : "border-transparent text-muted hover:text-ink",
              )}
            >
              {t.round(r.number)}
              <span className="rounded bg-line/70 px-1.5 font-mono text-[11px] text-ink-soft tabular">{rm?.testers ?? 0}</span>
            </button>
          );
        })}
      </div>

      {m.testers > 0 && silentNote}

      {m.testers === 0 ? (
        <Card className="grid gap-5 p-6 sm:p-8">
          {silentNote}
          <div>
            <Tape as="p">{created && selected === 1 ? t.created : t.noTestersYet(selected)}</Tape>
            <h2 className="mt-3 text-xl font-semibold">{t.sendLink}</h2>
            {selected === 1 && <p className="mt-1 max-w-xl text-ink-soft">{t.scriptFirst}</p>}
            <p className="mt-1 max-w-xl text-ink-soft">
              {t.appearSoon}{" "}
              {round?.changeNote && (
                <>
                  {t.measures}<span className="mark">{round.changeNote}</span>
                </>
              )}
            </p>
          </div>
          <div className="max-w-xl">
            <CopyField label={t.testerLink} value={testerLink} />
          </div>
          <div>
            <Button variant="secondary" size="sm" onClick={reload}>
              <RotateCw className="size-4" aria-hidden /> {t.checkNew}
            </Button>
          </div>
        </Card>
      ) : (
        <>
          {/* one block: what changed between rounds + this round's numbers */}
          <Card className="overflow-hidden">
            {prev && prev.testers > 0 && (
              <div className="grid gap-2 border-b border-line px-4 py-3.5 sm:px-5 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-8">
                <p
                  className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1 tabular"
                  aria-label={t.compareLabel(prev, m)}
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted" aria-hidden>
                    {t.round(prev.roundNumber)}
                  </span>
                  <span className="text-2xl font-semibold tracking-tight text-ink-soft" aria-hidden>
                    {prev.finished}/{prev.testers}
                  </span>
                  <ArrowRight className="size-4 self-center text-muted" aria-hidden />
                  <span className="font-mono text-[10px] uppercase tracking-wider text-muted" aria-hidden>
                    {t.round(m.roundNumber)}
                  </span>
                  <span className="text-2xl font-semibold tracking-tight" aria-hidden>
                    {m.finished}/{m.testers}
                  </span>
                  <span className="text-sm text-muted" aria-hidden>
                    {t.finishedWord}
                  </span>
                </p>
                {round?.changeNote && (
                  <p className="min-w-0 text-[15px] leading-relaxed">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-muted">{t.whatChanged}</span>
                    <span className="mark">{round.changeNote}</span>
                  </p>
                )}
              </div>
            )}
            <MetricsRow m={m} prev={prev && prev.testers > 0 ? prev : undefined} />
          </Card>

          <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
            <div className="stagger grid min-w-0 content-start gap-6">
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-semibold">{t.stuckTitle}</h2>
                <p className="text-sm text-muted">{t.stuckSub}</p>
                <div className="mt-3">
                  <StuckPointList points={points} testers={m.testers} />
                </div>
              </Card>
              <Card className="p-5 sm:p-6">
                <div className="flex flex-wrap items-end justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold">{t.sessions}</h2>
                    <p className="text-sm text-muted">{t.sessionsSub}</p>
                  </div>
                  <TimelineLegend />
                </div>
                <div className="mt-4">
                  <TimelineAxis scale={scale} />
                  <ul className="ruled">
                    {roundSessions.map((s) => {
                      const a = byId.get(s.id);
                      return a ? <SessionRow key={s.id} session={s} analysis={a} scale={scale} /> : null;
                    })}
                  </ul>
                </div>
              </Card>
              {data.visitors && <VisitorSessions visitors={data.visitors} />}
            </div>
            <div className="stagger grid content-start gap-6">
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-semibold">{t.fixesTitle}</h2>
                <p className="mb-4 text-sm text-muted">{t.fixesSub(selected)}</p>
                <FixList fixes={fixes} />
              </Card>
              <Card className="p-5 sm:p-6">
                <h2 className="text-lg font-semibold">{t.logTitle}</h2>
                <p className="mt-1 text-sm text-ink-soft">
                  {t.logBody}
                </p>
                <Link
                  href={`/d/${test.id}/log?key=${encodeURIComponent(ownerKey)}`}
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium underline decoration-line-strong underline-offset-4 hover:decoration-ink"
                >
                  {t.openLog} <ArrowRight className="size-3.5" aria-hidden />
                </Link>
              </Card>
              <Card className="p-5 sm:p-6">
                <h2 className="flex items-center gap-2 text-lg font-semibold">
                  <Link2 className="size-4" aria-hidden /> {t.testerLink}
                </h2>
                <p className="mt-1 mb-3 text-sm text-ink-soft">{t.sameLink}</p>
                <CopyField label={t.link} value={testerLink} />
              </Card>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/** Public sample only: sessions from people trying StudyNook, kept apart from the fixture story. */
function VisitorSessions({ visitors }: { visitors: NonNullable<TestDetail["visitors"]> }) {
  const t = COPY[useLang()];
  const { sessions, analyses, total, you } = visitors;
  const byId = new Map(analyses.map((a) => [a.sessionId, a]));
  const scale = Math.max(30000, ...analyses.map((a) => a.durationMs)) * 1.04;
  return (
    <Card className="p-5 sm:p-6">
      <h2 className="text-lg font-semibold">{t.visitorsTitle}</h2>
      <p className="text-sm text-muted">
        {t.visitorsBody}
      </p>
      {sessions.length ? (
        <div className="mt-4">
          <TimelineAxis scale={scale} />
          <ul className="ruled">
            {sessions.map((s) => {
              const a = byId.get(s.id);
              return a ? <SessionRow key={s.id} session={s} analysis={a} scale={scale} you={s.id === you} /> : null;
            })}
          </ul>
          {total - (you ? 1 : 0) > sessions.length - (you ? 1 : 0) && (
            <p className="mt-3 text-sm text-muted">
              {t.showingLatest(sessions.length - (you ? 1 : 0), total - (you ? 1 : 0))}
            </p>
          )}
        </div>
      ) : (
        <p className="mt-4 text-sm text-ink-soft">
          {t.noVisitors}{" "}
          <Link href="/go/demo" className="underline underline-offset-2">
            {t.tryAsTester}
          </Link>{" "}
          {t.showsUpHere}
        </p>
      )}
    </Card>
  );
}

export function Dashboard({
  id,
  ownerKey,
  you,
  created,
}: {
  id: string;
  ownerKey: string;
  you?: string;
  created?: boolean;
}) {
  const t = COPY[useLang()];
  const { state, reload } = useTestDetail(id, ownerKey, you);

  if (state.status === "loading")
    return (
      <div className="grid gap-6" aria-busy="true" aria-label={t.loading}>
        <Skeleton className="h-4 w-24" />
        <Skeleton className="h-9 w-2/3" />
        <Skeleton className="h-28 w-full" />
        <div className="grid gap-6 lg:grid-cols-[1fr_22rem]">
          <Skeleton className="h-80 w-full" />
          <Skeleton className="h-80 w-full" />
        </div>
      </div>
    );

  if (state.status === "error")
    return (
      <Card className="mx-auto max-w-lg p-6">
        <CircleAlert className="size-5 text-fail" aria-hidden />
        <h1 className="mt-3 text-xl font-semibold">
          {state.code === 403 ? t.incomplete : state.code === 404 ? t.notFound : t.loadFailed}
        </h1>
        <p className="mt-2 text-ink-soft">
          {state.code === 403
            ? t.incompleteBody
            : state.code === 404
              ? t.notFoundBody
              : state.message}
        </p>
        <div className="mt-5 flex gap-2">
          {state.code === 0 && (
            <Button variant="secondary" onClick={reload}>
              <RotateCw className="size-4" aria-hidden /> {t.tryAgain}
            </Button>
          )}
          <ButtonLink href="/new" variant="secondary">
            {t.createTest}
          </ButtonLink>
        </div>
      </Card>
    );

  return <Results data={state.data} ownerKey={ownerKey} reload={reload} created={created} />;
}
