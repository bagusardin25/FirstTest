"use client";

import { cn } from "@/lib/format";
import { withScheme } from "@/lib/url";
import { ArrowRight, CircleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useLang } from "@/components/lang";
import { SiteFooter, SiteHeader } from "@/components/site";
import { TaskBarPreview } from "@/components/task-bar-preview";
import { Button, ButtonLink, Card, CopyField, Field, Input, Textarea } from "@/components/ui/primitives";
import { createTest, USE_MOCK } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import type { CreateTestResult } from "@/lib/types";
import { Tape } from "@/components/ui/tape";

const en = {
  created: "Test created — one step left",
  taskQuote: (task: string) => `Task: “${task}”`,
  previewMode: "Preview mode: this test is stored in your browser only until the backend is connected.",
  snippetLabel: "1 · Paste before </body> in your prototype",
  snippetHint: "It does nothing for normal visitors — only for people who arrive through your tester link.",
  snippetSample: "StudyNook already has this line, so you can skip this step and send the link.",
  nextStep: "Next: open your dashboard. Testers’ results show up there.",
  cantEdit:
    "Can’t edit that site (for example Wikipedia)? Then testers see no task bar and nothing is recorded. Use a site you built, or try StudyNook.",
  snippetWhat: "What is this, and where does it go?",
  snippetWhy:
    "This one line shows the task bar and records clicks on your prototype. Without it, testers see no task bar and nothing is recorded.",
  snippetWhere: [
    "Plain HTML site: open index.html, paste it on the line just above </body>, then publish again.",
    "Next.js, React or Vite: put it at the end of <body> in your root layout or index.html.",
    "Built with a no-code tool? Look for a “custom code” or “footer code” setting.",
  ],
  linkLabel: "2 · Send this link to five people",
  dashboardLabel: "3 · Your private dashboard",
  dashboardHint: "Bookmark it. Anyone with this link can see your results; there is no login.",
  openDashboard: "Open dashboard",
  tryLink: "Try the tester link yourself",
  title: "Create a test",
  intro: "One prototype, one task. You will get a script tag, a tester link and a private dashboard.",
  noPrototype:
    "No prototype yet (the website or app you’re building)? Try the flow on StudyNook, our sample app that already has the FirstTest script.",
  fillExample: "Fill in an example",
  exampleFilled: "Example filled in: StudyNook.",
  example: { name: "StudyNook", task: "Book a study room for tomorrow at 3 pm.", builder: "StudyNook team" },
  name: "Prototype name",
  link: "Prototype link",
  linkHint: "Where testers start: the site or app you’re building. Next you get one line to add to it.",
  linkWarn:
    "Can’t edit this site (for example Wikipedia)? Then testers see no task bar and nothing is recorded. Use a site you built, or “Fill in an example” above.",
  linkPlaceholder: "https://yourapp.vercel.app",
  task: "The task",
  taskHint: "One action in plain words. Don’t name the button — see if they find it.",
  taskPlaceholder: "Book a study room for tomorrow at 3 pm.",
  success: "Success page (optional)",
  successHint:
    "Text from the URL of your “done” page, e.g. /thanks for yoursite.com/thanks. Reaching it ends the task. Not sure? Leave it empty: testers press “I’m done” themselves.",
  builder: "Your name (shown to testers)",
  builderHint: "Testers help friends, not strangers.",
  creating: "Creating…",
  create: "Create test",
  previewLabel: "Live preview",
  testersSee: "What testers will see",
  yourPrototype: "your prototype",
  previewNote: "Example only. Testers see the real bar at the bottom of your prototype.",
  err: {
    name: "Give your prototype a short name.",
    url: "Enter a link like yourapp.vercel.app. No prototype yet? Use “Fill in an example” above.",
    taskShort: "Describe one thing testers should try, e.g. “Sign up for the waitlist.”",
    taskLong: "Keep the task under 160 characters — one action, one sentence.",
    fallback: "Something went wrong. Try again.",
  },
  /** API messages the form can show, by their English text */
  server: {} as Record<string, string>,
};
const COPY: Record<Lang, typeof en> = {
  en,
  id: {
    created: "Tes dibuat — tinggal satu langkah",
    taskQuote: (task) => `Tugas: “${task}”`,
    previewMode: "Mode pratinjau: tes ini hanya tersimpan di browsermu sampai backend tersambung.",
    snippetLabel: "1 · Tempel sebelum </body> di prototipemu",
    snippetHint: "Tidak berpengaruh untuk pengunjung biasa — hanya untuk orang yang datang lewat link pengujimu.",
    snippetSample: "StudyNook sudah memasang baris ini, jadi langkah ini bisa dilewati. Langsung kirim linknya.",
    nextStep: "Berikutnya: buka dashboard-mu. Hasil penguji muncul di sana.",
    cantEdit:
      "Tidak bisa mengubah situs itu (misalnya Wikipedia)? Penguji tidak akan melihat bar tugas dan tidak ada yang terekam. Pakai situs buatanmu sendiri, atau coba StudyNook.",
    snippetWhat: "Ini apa, dan ditempel di mana?",
    snippetWhy:
      "Satu baris ini yang memunculkan bar tugas dan merekam klik penguji di prototipemu. Tanpa ini, penguji tidak melihat bar tugas dan tidak ada yang terekam.",
    snippetWhere: [
      "Website HTML biasa: buka index.html, tempel di baris tepat di atas </body>, lalu publish ulang.",
      "Next.js, React, atau Vite: taruh di akhir <body> di root layout atau index.html.",
      "Pakai tool no-code? Cari pengaturan “custom code” atau “footer code”.",
    ],
    linkLabel: "2 · Kirim link ini ke lima orang",
    dashboardLabel: "3 · Dashboard privatmu",
    dashboardHint: "Simpan sebagai bookmark. Siapa pun yang punya link ini bisa melihat hasilmu; tidak ada login.",
    openDashboard: "Buka dashboard",
    tryLink: "Coba link penguji sendiri",
    title: "Buat tes",
    intro: "Satu prototipe, satu tugas. Kamu akan mendapat tag script, link penguji, dan dashboard privat.",
    noPrototype:
      "Belum punya prototipe (web atau aplikasi yang sedang kamu buat)? Coba alurnya di StudyNook, aplikasi contoh kami yang sudah terpasang script FirstTest.",
    fillExample: "Isi dengan contoh",
    exampleFilled: "Contoh sudah diisi: StudyNook.",
    example: { name: "StudyNook", task: "Pesan ruang belajar untuk besok jam 3 sore.", builder: "Tim StudyNook" },
    name: "Nama prototipe",
    link: "Link prototipe",
    linkHint: "Tempat penguji mulai: web atau aplikasi yang sedang kamu buat. Setelah ini kamu dapat satu baris untuk ditambahkan ke situs itu.",
    linkWarn:
      "Tidak bisa mengubah situs ini (misalnya Wikipedia)? Penguji tidak akan melihat bar tugas dan tidak ada yang terekam. Pakai situs buatanmu sendiri, atau “Isi dengan contoh” di atas.",
    linkPlaceholder: "https://aplikasimu.vercel.app",
    task: "Tugasnya",
    taskHint: "Satu tindakan dengan kata-kata sederhana. Jangan sebut tombolnya — lihat apakah mereka menemukannya.",
    taskPlaceholder: "Pesan ruang belajar untuk besok jam 3 sore.",
    success: "Halaman sukses (opsional)",
    successHint:
      "Potongan URL halaman “selesai”-mu, misalnya /thanks untuk situsmu.com/thanks. Sampai di sana = tugas selesai. Tidak yakin? Kosongkan saja: penguji menekan “Selesai” sendiri.",
    builder: "Namamu (ditampilkan ke penguji)",
    builderHint: "Penguji membantu teman, bukan orang asing.",
    creating: "Membuat…",
    create: "Buat tes",
    previewLabel: "Pratinjau langsung",
    testersSee: "Yang akan dilihat penguji",
    yourPrototype: "prototipemu",
    previewNote: "Hanya contoh. Penguji melihat bar aslinya di bagian bawah prototipemu.",
    err: {
      name: "Beri prototipemu nama singkat.",
      url: "Masukkan link seperti aplikasimu.vercel.app. Belum punya prototipe? Pakai “Isi dengan contoh” di atas.",
      taskShort: "Tulis satu hal yang perlu dicoba penguji, misalnya “Gabung daftar tunggu.”",
      taskLong: "Buat tugasnya di bawah 160 karakter — satu tindakan, satu kalimat.",
      fallback: "Ada yang salah. Coba lagi.",
    },
    server: {
      "Give your prototype a short name.": "Beri prototipemu nama singkat.",
      "Enter the full prototype link, starting with https://": "Masukkan link prototipe lengkap, diawali https://",
      "The task should be one sentence, 8–160 characters.": "Tugasnya cukup satu kalimat, 8–160 karakter.",
      "Something went wrong on our side.": "Ada masalah di sisi kami.",
    },
  },
};

type ErrKey = Exclude<keyof typeof en.err, "fallback">;
/** field errors are COPY keys, so they follow the language switch */
type Errors = Partial<Record<"name" | "prototypeUrl" | "task", ErrKey>> & {
  /** a message from the API, or null for our own fallback text */
  form?: string | null;
};

/** StudyNook, the sample prototype on this site: it already loads the FirstTest script for any test */
const SAMPLE_APP_PATH = "/demo-app";
function isSampleApp(url: string) {
  try {
    const u = new URL(url);
    return u.origin === window.location.origin && u.pathname.startsWith(SAMPLE_APP_PATH);
  } catch {
    return false;
  }
}

/** a valid link to a site other than StudyNook: it only works once the builder adds the script there */
function linkNeedsScript(link: string) {
  const v = link.trim();
  if (!v || validate({ name: "xx", task: "12345678", prototypeUrl: v }).prototypeUrl) return false;
  return !isSampleApp(withScheme(v));
}

function validate(v: { name: string; prototypeUrl: string; task: string }): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "name";
  try {
    const u = new URL(withScheme(v.prototypeUrl));
    if (!/^https?:$/.test(u.protocol) || /\s/.test(v.prototypeUrl.trim())) throw new Error();
    // a bare word ("kampusku") is almost always a typo, not a site
    if (!u.hostname.includes(".") && u.hostname !== "localhost") throw new Error();
  } catch {
    e.prototypeUrl = "url";
  }
  if (v.task.trim().length < 8) e.task = "taskShort";
  else if (v.task.length > 160) e.task = "taskLong";
  return e;
}

export default function NewTestPage() {
  const t = COPY[useLang()];
  const [values, setValues] = useState({
    name: "",
    builderName: "",
    prototypeUrl: "",
    task: "",
    successUrlContains: "",
  });
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<CreateTestResult | null>(null);
  const [exampleFilled, setExampleFilled] = useState(false);
  /** the link field was left once, so the "can't edit this site?" note may show before the test is created */
  const [linkLeft, setLinkLeft] = useState(false);
  /** fields the example just filled, and which of two identical animations to play (so a second press replays it) */
  const [flash, setFlash] = useState<{ fields: string[]; n: number }>({ fields: [], n: 0 });
  const flashed = (field: string) =>
    flash.fields.includes(field) ? (flash.n % 2 ? "fill-flash-a" : "fill-flash-b") : undefined;

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    // clear a field's error as soon as the user edits it
    setErrors((er) => (er[k as keyof Errors] ? { ...er, [k]: undefined } : er));
  };

  // A first-time builder often has no prototype yet: fill in StudyNook, which already
  // has the script, so testers really get the task bar. Keeps a typed builder name.
  function fillExample() {
    const fields = ["name", "prototypeUrl", "task", "successUrlContains"];
    if (!values.builderName.trim()) fields.push("builderName");
    setValues((v) => ({
      ...v,
      name: t.example.name,
      prototypeUrl: `${window.location.origin}${SAMPLE_APP_PATH}`,
      task: t.example.task,
      successUrlContains: `${SAMPLE_APP_PATH}/booked`,
      // a name the builder already typed stays
      builderName: v.builderName.trim() ? v.builderName : t.example.builder,
    }));
    // a short yellow flash shows which fields changed
    setFlash((f) => ({ fields, n: f.n + 1 }));
    setErrors({});
    setExampleFilled(true);
  }

  async function onSubmit(ev: FormEvent) {
    ev.preventDefault();
    const e = validate(values);
    setErrors(e);
    if (Object.keys(e).length) {
      document.getElementById(Object.keys(e)[0])?.focus();
      return;
    }
    setLoading(true);
    try {
      const r = await createTest({
        name: values.name.trim(),
        builderName: values.builderName.trim() || "A builder",
        prototypeUrl: withScheme(values.prototypeUrl),
        task: values.task.trim(),
        successUrlContains: values.successUrlContains.trim() || undefined,
      });
      setResult(r);
      window.scrollTo({ top: 0 });
    } catch (err) {
      const msg = err instanceof Error ? err.message : null;
      if (msg === "Enter the full prototype link, starting with https://") {
        setErrors({ prototypeUrl: "url" });
        document.getElementById("prototypeUrl")?.focus();
      } else setErrors({ form: msg });
    } finally {
      setLoading(false);
    }
  }

  const formError = errors.form === null ? t.err.fallback : errors.form && (t.server[errors.form] ?? errors.form);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        {result ? (
          <section className="stagger mx-auto grid max-w-2xl gap-8">
            <div>
              <Tape as="p">{t.created}</Tape>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight">{result.test.name}</h1>
              <p className="mt-2 text-ink-soft">{t.taskQuote(result.test.task)}</p>
              {USE_MOCK && <p className="mt-3 text-sm text-muted">{t.previewMode}</p>}
              {/* the real end of the flow, above the fold: on phones the buttons below sat under the task bar */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
                <ButtonLink href={`${result.dashboardLink.replace(window.location.origin, "")}&created=1`} size="lg">
                  {t.openDashboard} <ArrowRight className="size-4" aria-hidden />
                </ButtonLink>
                <p className="text-sm text-ink-soft">{t.nextStep}</p>
              </div>
            </div>
            <Card className="grid gap-6 p-5 sm:p-6">
              <div className="grid gap-2">
                <CopyField
                  label={t.snippetLabel}
                  value={result.snippet}
                  hint={isSampleApp(result.test.prototypeUrl) ? t.snippetSample : t.snippetHint}
                />
                {!isSampleApp(result.test.prototypeUrl) && (
                  <p className="flex gap-2 rounded-lg bg-pause-soft px-3 py-2 text-sm text-ink-soft">
                    <CircleAlert className="mt-0.5 size-4 shrink-0 text-pause" aria-hidden />
                    <span>{t.cantEdit}</span>
                  </p>
                )}
                <details className="text-sm text-ink-soft">
                  <summary className="w-fit cursor-pointer font-medium text-ink underline decoration-line-strong underline-offset-4 hover:decoration-ink">
                    {t.snippetWhat}
                  </summary>
                  <p className="mt-2">{t.snippetWhy}</p>
                  <ul className="mt-1.5 grid list-disc gap-1 pl-5">
                    {t.snippetWhere.map((line) => (
                      <li key={line}>{line}</li>
                    ))}
                  </ul>
                </details>
              </div>
              <CopyField label={t.linkLabel} value={result.testerLink} />
              <CopyField
                label={t.dashboardLabel}
                value={result.dashboardLink}
                openHref={`${result.dashboardLink.replace(window.location.origin, "")}&created=1`}
                hint={t.dashboardHint}
              />
            </Card>
            {/* the dashboard opens from the button at the top or from its link above; a third button here was one too many (Round 8) */}
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={result.testerLink.replace(window.location.origin, "")} size="lg" variant="secondary">
                {t.tryLink}
              </ButtonLink>
            </div>
          </section>
        ) : (
          <div className="stagger grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
            <section>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{t.title}</h1>
              <p className="mt-2 max-w-lg text-ink-soft">{t.intro}</p>
              <div className="mt-3 flex max-w-lg flex-wrap items-center gap-x-3 gap-y-2">
                <p className="text-sm text-muted">{t.noPrototype}</p>
                <Button type="button" variant="secondary" size="sm" onClick={fillExample}>
                  {t.fillExample}
                </Button>
                <span className="sr-only" aria-live="polite">
                  {exampleFilled ? t.exampleFilled : ""}
                </span>
              </div>
              <form onSubmit={onSubmit} noValidate className="mt-8 grid max-w-xl gap-5">
                <Field label={t.name} htmlFor="name" error={errors.name && t.err[errors.name]}>
                  <Input
                    id="name"
                    className={flashed("name")}
                    value={values.name}
                    onChange={set("name")}
                    placeholder="StudyNook"
                    invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    autoComplete="off"
                  />
                </Field>
                <Field
                  label={t.link}
                  htmlFor="prototypeUrl"
                  error={errors.prototypeUrl && t.err[errors.prototypeUrl]}
                  hint={t.linkHint}
                >
                  <Input
                    id="prototypeUrl"
                    className={flashed("prototypeUrl")}
                    type="url"
                    inputMode="url"
                    value={values.prototypeUrl}
                    onChange={set("prototypeUrl")}
                    onBlur={() => {
                      setLinkLeft(true);
                      const v = values.prototypeUrl.trim();
                      if (v && !validate({ name: "xx", task: "12345678", prototypeUrl: v }).prototypeUrl)
                        setValues((x) => ({ ...x, prototypeUrl: withScheme(v) }));
                    }}
                    placeholder={t.linkPlaceholder}
                    invalid={!!errors.prototypeUrl}
                    aria-describedby={errors.prototypeUrl ? "prototypeUrl-error" : "prototypeUrl-hint"}
                  />
                  {/* a Round 8 tester only met this warning after the test existed: show it while it can still change the link */}
                  {linkLeft && !errors.prototypeUrl && linkNeedsScript(values.prototypeUrl) && (
                    <p className="flex gap-2 rounded-lg bg-pause-soft px-3 py-2 text-sm text-ink-soft">
                      <CircleAlert className="mt-0.5 size-4 shrink-0 text-pause" aria-hidden />
                      <span>{t.linkWarn}</span>
                    </p>
                  )}
                </Field>
                <Field label={t.task} htmlFor="task" error={errors.task && t.err[errors.task]} hint={t.taskHint}>
                  <Textarea
                    id="task"
                    className={flashed("task")}
                    value={values.task}
                    onChange={set("task")}
                    placeholder={t.taskPlaceholder}
                    invalid={!!errors.task}
                    maxLength={200}
                    aria-describedby={errors.task ? "task-error" : "task-hint"}
                  />
                </Field>
                <Field label={t.success} htmlFor="successUrlContains" hint={t.successHint}>
                  <Input
                    id="successUrlContains"
                    value={values.successUrlContains}
                    onChange={set("successUrlContains")}
                    placeholder="/booked"
                    className={cn("font-mono text-sm", flashed("successUrlContains"))}
                    aria-describedby="successUrlContains-hint"
                  />
                </Field>
                <Field label={t.builder} htmlFor="builderName" hint={t.builderHint}>
                  <Input
                    id="builderName"
                    className={flashed("builderName")}
                    value={values.builderName}
                    onChange={set("builderName")}
                    placeholder="Bagus"
                    autoComplete="given-name"
                    aria-describedby="builderName-hint"
                  />
                </Field>
                {formError && (
                  <p className="flex items-center gap-2 rounded-lg bg-fail-soft px-3 py-2 text-sm text-fail" role="alert">
                    <CircleAlert className="size-4" aria-hidden /> {formError}
                  </p>
                )}
                <div>
                  <Button type="submit" size="lg" loading={loading}>
                    {loading ? t.creating : t.create}
                  </Button>
                </div>
              </form>
            </section>
            <aside className="lg:pt-24" aria-label={t.previewLabel}>
              <Tape as="p" className="mb-3">{t.testersSee}</Tape>
              <div className="overflow-hidden rounded-xl border border-dashed border-line-strong/60 bg-surface">
                {/* a small browser window, so the bar reads as "on your prototype", not as part of this page */}
                <div className="flex items-center gap-2 border-b border-line bg-canvas px-3 py-2" aria-hidden>
                  <span className="flex gap-1">
                    <span className="size-2 rounded-full bg-line-strong/50" />
                    <span className="size-2 rounded-full bg-line-strong/50" />
                    <span className="size-2 rounded-full bg-line-strong/50" />
                  </span>
                  <span className="min-w-0 flex-1 truncate rounded bg-surface px-2 py-0.5 font-mono text-[11px] text-muted">
                    {values.prototypeUrl ? values.prototypeUrl.replace(/^https?:\/\//, "") : t.yourPrototype}
                  </span>
                </div>
                <div className="p-4">
                  <div className="mb-4 grid gap-2" aria-hidden>
                    <div className="h-3 w-1/3 rounded bg-line" />
                    <div className="h-24 rounded-lg bg-canvas" />
                    <div className="grid grid-cols-3 gap-2">
                      <div className="h-14 rounded-lg bg-canvas" />
                      <div className="h-14 rounded-lg bg-canvas" />
                      <div className="h-14 rounded-lg bg-canvas" />
                    </div>
                  </div>
                  <TaskBarPreview task={values.task} className="pointer-events-none select-none" />
                </div>
              </div>
              <p className="mt-2 text-sm text-muted">{t.previewNote}</p>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
