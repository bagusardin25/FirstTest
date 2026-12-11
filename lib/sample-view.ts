// The public sample test (StudyNook) is shared by every judge who tries it.
// - Its Round 1 → Round 2 story is computed from the labelled fixture sessions only,
//   so the dashboard always matches the landing page.
// - Sessions recorded from visitors are listed apart and not counted.
// - Visitors see their own name and comment; everyone else's are hidden.
import { analyzeSession, buildDetail } from "./metrics";
import type { Round, Session, Test, TestDetail } from "./types";

export const VISITOR_LIMIT = 12;
const STALE_IN_PROGRESS_MS = 60 * 60 * 1000;

export function sampleDetail(
  test: Test,
  rounds: Round[],
  all: Session[],
  you?: string,
  now = Date.now(),
): TestDetail {
  const fixtures = all.filter((s) => s.isSample);
  const visitors = all
    .filter(
      (s) =>
        !s.isSample &&
        (s.outcome !== "in_progress" || s.id === you || now - Date.parse(s.startedAt) < STALE_IN_PROGRESS_MS),
    )
    .sort((a, b) => Date.parse(b.startedAt) - Date.parse(a.startedAt));
  const mine = visitors.filter((s) => s.id === you);
  const shown = [
    ...mine,
    ...visitors
      .filter((s) => s.id !== you)
      .slice(0, VISITOR_LIMIT)
      // a throwaway id: the real one would let anyone read that visitor's name via ?you=
      .map((s, i) => ({ ...s, id: `visitor-${i + 1}`, testerName: undefined, comment: undefined })),
  ];
  return {
    test,
    rounds,
    sessions: fixtures,
    ...buildDetail(fixtures, rounds),
    visitors: {
      sessions: shown,
      analyses: shown.map(analyzeSession),
      total: visitors.length,
      you: mine.length ? you : undefined,
    },
  };
}
