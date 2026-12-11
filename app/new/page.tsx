"use client";

import { withScheme } from "@/lib/url";
import { ArrowRight, CircleAlert } from "lucide-react";
import { useState, type FormEvent } from "react";
import { SiteFooter, SiteHeader } from "@/components/site";
import { TaskBarPreview } from "@/components/task-bar-preview";
import { Button, ButtonLink, Card, CopyField, Field, Input, Textarea } from "@/components/ui/primitives";
import { createTest, USE_MOCK } from "@/lib/api";
import type { CreateTestResult } from "@/lib/types";
import { Tape } from "@/components/ui/tape";

type Errors = Partial<Record<"name" | "prototypeUrl" | "task" | "form", string>>;

function validate(v: { name: string; prototypeUrl: string; task: string }): Errors {
  const e: Errors = {};
  if (v.name.trim().length < 2) e.name = "Give your prototype a short name.";
  try {
    const u = new URL(withScheme(v.prototypeUrl));
    if (!/^https?:$/.test(u.protocol)) throw new Error();
  } catch {
    e.prototypeUrl = "Enter a link like brewlist.vercel.app";
  }
  if (v.task.trim().length < 8) e.task = "Describe one thing testers should try, e.g. “Sign up for the waitlist.”";
  else if (v.task.length > 160) e.task = "Keep the task under 160 characters — one action, one sentence.";
  return e;
}

export default function NewTestPage() {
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

  const set = (k: keyof typeof values) => (e: { target: { value: string } }) => {
    setValues((v) => ({ ...v, [k]: e.target.value }));
    // clear a field's error as soon as the user edits it
    setErrors((er) => (er[k as keyof Errors] ? { ...er, [k]: undefined } : er));
  };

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
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong. Try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6 lg:py-14">
        {result ? (
          <section className="stagger mx-auto grid max-w-2xl gap-8">
            <div>
              <Tape as="p">Test created</Tape>
              <h1 className="mt-3 text-3xl font-semibold tracking-tight">{result.test.name}</h1>
              <p className="mt-2 text-ink-soft">Task: “{result.test.task}”</p>
              {USE_MOCK && (
                <p className="mt-3 text-sm text-muted">
                  Preview mode: this test is stored in your browser only until the backend is connected.
                </p>
              )}
            </div>
            <Card className="grid gap-6 p-5 sm:p-6">
              <CopyField
                label="1 · Paste before </body> in your prototype"
                value={result.snippet}
                hint="It does nothing for normal visitors — only for people who arrive through your tester link."
              />
              <CopyField label="2 · Send this link to five people" value={result.testerLink} />
              <CopyField
                label="3 · Your private dashboard"
                value={result.dashboardLink}
                openHref={result.dashboardLink.replace(window.location.origin, "")}
                hint="Bookmark it. Anyone with this link can see your results; there is no login."
              />
            </Card>
            <div className="flex flex-col gap-3 sm:flex-row">
              <ButtonLink href={result.dashboardLink.replace(window.location.origin, "")} size="lg">
                Open dashboard <ArrowRight className="size-4" aria-hidden />
              </ButtonLink>
              <ButtonLink href={result.testerLink.replace(window.location.origin, "")} size="lg" variant="secondary">
                Try the tester link yourself
              </ButtonLink>
            </div>
          </section>
        ) : (
          <div className="stagger grid gap-10 lg:grid-cols-[1fr_0.9fr] lg:gap-14">
            <section>
              <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Create a test</h1>
              <p className="mt-2 max-w-lg text-ink-soft">
                One prototype, one task. You will get a script tag, a tester link and a private dashboard.
              </p>
              <form onSubmit={onSubmit} noValidate className="mt-8 grid max-w-xl gap-5">
                <Field label="Prototype name" htmlFor="name" error={errors.name}>
                  <Input
                    id="name"
                    value={values.name}
                    onChange={set("name")}
                    placeholder="StudyNook"
                    invalid={!!errors.name}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    autoComplete="off"
                  />
                </Field>
                <Field
                  label="Prototype link"
                  htmlFor="prototypeUrl"
                  error={errors.prototypeUrl}
                  hint="Where testers start. Any site where you can add a script tag."
                >
                  <Input
                    id="prototypeUrl"
                    type="url"
                    inputMode="url"
                    value={values.prototypeUrl}
                    onChange={set("prototypeUrl")}
                    placeholder="https://studynook.vercel.app"
                    invalid={!!errors.prototypeUrl}
                    aria-describedby={errors.prototypeUrl ? "prototypeUrl-error" : "prototypeUrl-hint"}
                  />
                </Field>
                <Field
                  label="The task"
                  htmlFor="task"
                  error={errors.task}
                  hint="One action in plain words. Don’t name the button — see if they find it."
                >
                  <Textarea
                    id="task"
                    value={values.task}
                    onChange={set("task")}
                    placeholder="Book a study room for tomorrow at 3 pm."
                    invalid={!!errors.task}
                    maxLength={200}
                    aria-describedby={errors.task ? "task-error" : "task-hint"}
                  />
                </Field>
                <Field
                  label="Success page (optional)"
                  htmlFor="successUrlContains"
                  hint="If the URL contains this, the tester finished. Otherwise testers press “I’m done”."
                >
                  <Input
                    id="successUrlContains"
                    value={values.successUrlContains}
                    onChange={set("successUrlContains")}
                    placeholder="/booked"
                    className="font-mono text-sm"
                    aria-describedby="successUrlContains-hint"
                  />
                </Field>
                <Field label="Your name (shown to testers)" htmlFor="builderName" hint="Testers help friends, not strangers.">
                  <Input
                    id="builderName"
                    value={values.builderName}
                    onChange={set("builderName")}
                    placeholder="Bagus"
                    autoComplete="given-name"
                    aria-describedby="builderName-hint"
                  />
                </Field>
                {errors.form && (
                  <p className="flex items-center gap-2 rounded-lg bg-fail-soft px-3 py-2 text-sm text-fail" role="alert">
                    <CircleAlert className="size-4" aria-hidden /> {errors.form}
                  </p>
                )}
                <div>
                  <Button type="submit" size="lg" loading={loading}>
                    {loading ? "Creating…" : "Create test"}
                  </Button>
                </div>
              </form>
            </section>
            <aside className="lg:pt-24" aria-label="Live preview">
              <Tape as="p" className="mb-3">What testers will see</Tape>
              <div className="rounded-xl border border-dashed border-line-strong/60 bg-surface p-4">
                <div className="mb-4 grid gap-2" aria-hidden>
                  <div className="h-3 w-1/3 rounded bg-line" />
                  <div className="h-24 rounded-lg bg-canvas" />
                  <div className="grid grid-cols-3 gap-2">
                    <div className="h-14 rounded-lg bg-canvas" />
                    <div className="h-14 rounded-lg bg-canvas" />
                    <div className="h-14 rounded-lg bg-canvas" />
                  </div>
                  <p className="pt-1 text-center font-mono text-[11px] text-muted">
                    {values.prototypeUrl ? values.prototypeUrl.replace(/^https?:\/\//, "") : "your prototype"}
                  </p>
                </div>
                <TaskBarPreview task={values.task} />
              </div>
            </aside>
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
