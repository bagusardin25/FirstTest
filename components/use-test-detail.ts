"use client";

import { useCallback, useEffect, useState } from "react";
import { ApiError, getTest } from "@/lib/api";
import type { TestDetail } from "@/lib/types";

export type LoadState =
  | { status: "loading" }
  | { status: "error"; code: number; message: string }
  | { status: "ready"; data: TestDetail };

export function useTestDetail(id: string, key: string, you?: string) {
  const [state, setState] = useState<LoadState>({ status: "loading" });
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
            message: e instanceof Error ? e.message : "Could not load this test.",
          }),
      );
    return () => {
      alive = false;
    };
  }, [id, key, you, nonce]);

  const reload = useCallback(() => setNonce((n) => n + 1), []);
  return { state, reload };
}
