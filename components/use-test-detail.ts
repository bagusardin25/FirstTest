"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useLang } from "@/components/lang";
import { ApiError, getTest } from "@/lib/api";
import type { Lang } from "@/lib/i18n";
import type { TestDetail } from "@/lib/types";
import { localizeSample } from "@/mocks/sample-i18n";

export type LoadState =
  | { status: "loading" }
  | { status: "error"; code: number; message: string }
  | { status: "ready"; data: TestDetail };

/** message null = no readable error; the fallback text is picked at render time, in the reader's language */
type Loaded = Exclude<LoadState, { status: "error" }> | { status: "error"; code: number; message: string | null };

const FALLBACK: Record<Lang, string> = {
  en: "Could not load this test.",
  id: "Tes ini tidak bisa dimuat.",
};

export function useTestDetail(id: string, key: string, you?: string) {
  const lang = useLang();
  const [loaded, setState] = useState<Loaded>({ status: "loading" });
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    let alive = true;
    // Keep showing current data while reloading; the initial state already is "loading".
    getTest(id, key, you)
      .then((data) => alive && setState({ status: "ready", data }))
      .catch(
        (e) =>
          alive &&
          setState({
            status: "error",
            code: e instanceof ApiError ? e.status : 0,
            message: e instanceof Error ? e.message : null,
          }),
      );
    return () => {
      alive = false;
    };
  }, [id, key, you, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  const state: LoadState = useMemo(
    () =>
      loaded.status === "error"
        ? { ...loaded, message: loaded.message ?? FALLBACK[lang] }
        : // the sample is our own fixture, so it can follow the reader's language
          loaded.status === "ready" && loaded.data.test.isSample
          ? { status: "ready", data: localizeSample(loaded.data, lang) }
          : loaded,
    [loaded, lang],
  );
  return { state, reload };
}
