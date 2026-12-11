// SAMPLE DATA — fixture for the frontend phase (P5). Shown with a "Sample data"
// label everywhere. Replaced by real sessions in P7. Names are placeholders.
import type { EventTarget, Round, Session, Test, TestEvent } from "@/lib/types";

export const SAMPLE_TEST_ID = "demo";
export const SAMPLE_OWNER_KEY = "demo";

export const sampleTest: Test = {
  id: SAMPLE_TEST_ID,
  name: "StudyNook — study room booking",
  builderName: "Sample builder",
  prototypeUrl: "/demo-app",
  task: "Book a study room for tomorrow at 3 pm.",
  successUrlContains: "/demo-app/booked",
  createdAt: "2026-12-09T06:10:00.000Z",
  currentRound: 2,
  isSample: true,
};

export const sampleRounds: Round[] = [
  { number: 1, startedAt: "2026-12-09T07:00:00.000Z" },
  {
    number: 2,
    startedAt: "2026-12-10T08:30:00.000Z",
    changeNote:
      "Turned the “Today” label into real Today / Tomorrow tabs and moved “Book this room” above the fold on phones.",
  },
];

const el = {
  todayChip: { tag: "span", text: "Today", selector: "header .date-chip", interactive: false },
  changeDate: { tag: "a", text: "Change date", selector: "main a.change-date", interactive: true },
  tomorrowTab: { tag: "button", text: "Tomorrow", selector: "header [role=tab]:nth-child(2)", interactive: true },
  slot3pm: { tag: "button", text: "3:00 PM", selector: "main .slots button:nth-child(4)", interactive: true },
  roomB2: { tag: "a", text: "Room B2 · 4 seats", selector: "main .rooms a:nth-child(2)", interactive: true },
  roomPhoto: { tag: "img", text: "Room B2 layout", selector: "main > img", interactive: false },
  book: { tag: "button", text: "Book this room", selector: "main button.book", interactive: true },
} satisfies Record<string, EventTarget>;

type Pos = [number, number];
const pos: Record<keyof typeof el, Pos> = {
  todayChip: [182, 132],
  changeDate: [120, 694],
  tomorrowTab: [244, 132],
  slot3pm: [318, 288],
  roomB2: [260, 420],
  roomPhoto: [300, 210],
  book: [300, 742],
};

const click = (
  t: number,
  key: keyof typeof el,
  url: string,
  changed: boolean,
  jitter: Pos = [0, 0],
): TestEvent => ({
  t,
  type: "click",
  url,
  x: pos[key][0] + jitter[0],
  y: pos[key][1] + jitter[1],
  target: el[key],
  changed,
});
const nav = (t: number, url: string): TestEvent => ({ t, type: "nav", url });
const start = (url = "/demo-app"): TestEvent => ({ t: 0, type: "start", url });
const done = (t: number, url: string): TestEvent => ({ t, type: "done", url });
const giveup = (t: number, url: string): TestEvent => ({ t, type: "giveup", url });

const L = "/demo-app";
const LT = "/demo-app?date=tomorrow";
const R = "/demo-app/room/b2?date=tomorrow&time=15";
const B = "/demo-app/booked";

function session(
  id: string,
  roundNumber: number,
  testerName: string,
  device: Session["device"],
  startedAt: string,
  outcome: Session["outcome"],
  events: TestEvent[],
  easeScore?: Session["easeScore"],
  comment?: string,
): Session {
  const last = events.reduce((m, e) => Math.max(m, e.t), 0);
  return {
    id,
    testId: SAMPLE_TEST_ID,
    roundNumber,
    testerName,
    device,
    startedAt,
    endedAt: new Date(new Date(startedAt).getTime() + last).toISOString(),
    outcome,
    events,
    easeScore,
    comment,
    isSample: true,
  };
}

export const sampleSessions: Session[] = [
  // ── Round 1 ──────────────────────────────────────────────
  session(
    "s1-rina",
    1,
    "Rina",
    "mobile",
    "2026-12-09T07:12:04.000Z",
    "gave_up",
    [
      start(),
      click(4200, "todayChip", L, false),
      click(4510, "todayChip", L, false, [2, 1]),
      click(4790, "todayChip", L, false, [-3, -1]),
      click(19300, "roomB2", L, true),
      nav(19500, "/demo-app/room/b2"),
      click(27800, "roomPhoto", "/demo-app/room/b2", false),
      nav(41000, L),
      giveup(71200, L),
    ],
    2,
    "I couldn’t find where to change the day.",
  ),
  session(
    "s1-dimas",
    1,
    "Dimas",
    "mobile",
    "2026-12-09T07:20:40.000Z",
    "gave_up",
    [
      start(),
      click(3100, "todayChip", L, false),
      click(3380, "todayChip", L, false, [1, 2]),
      click(3650, "todayChip", L, false, [-2, 0]),
      click(3920, "todayChip", L, false, [0, -2]),
      click(16400, "todayChip", L, false),
      giveup(48900, L),
    ],
    1,
    "Tapped “Today” a bunch, nothing happened.",
  ),
  session(
    "s1-aulia",
    1,
    "Aulia",
    "desktop",
    "2026-12-09T07:41:15.000Z",
    "success",
    [
      start(),
      click(5600, "todayChip", L, false),
      click(31800, "changeDate", L, true),
      nav(32000, LT),
      click(44100, "slot3pm", LT, true),
      click(57300, "roomB2", LT, true),
      nav(57500, R),
      click(98200, "book", R, true),
      nav(98400, B),
      done(99900, B),
    ],
    3,
    "Took a while to find the date link at the bottom.",
  ),
  session(
    "s1-fajar",
    1,
    "Fajar",
    "mobile",
    "2026-12-09T08:02:51.000Z",
    "gave_up",
    [
      start(),
      click(2900, "todayChip", L, false),
      click(3180, "todayChip", L, false, [2, 2]),
      click(3420, "todayChip", L, false, [-1, 1]),
      click(14600, "slot3pm", L, true),
      click(21900, "roomB2", L, true),
      nav(22100, "/demo-app/room/b2?time=15"),
      giveup(54700, "/demo-app/room/b2?time=15"),
    ],
    2,
    "Gave up — I thought tomorrow wasn’t available.",
  ),
  session(
    "s1-sekar",
    1,
    "Sekar",
    "desktop",
    "2026-12-09T08:15:09.000Z",
    "success",
    [
      start(),
      click(9800, "todayChip", L, false),
      click(24300, "changeDate", L, true),
      nav(24500, LT),
      click(33800, "slot3pm", LT, true),
      click(41200, "roomB2", LT, true),
      nav(41400, R),
      click(52600, "roomPhoto", R, false),
      click(91700, "book", R, true),
      nav(91900, B),
      done(93400, B),
    ],
    3,
  ),

  // ── Round 2 (after the change) ───────────────────────────
  session(
    "s2-bayu",
    2,
    "Bayu",
    "mobile",
    "2026-12-10T09:01:22.000Z",
    "success",
    [
      start(),
      click(6200, "tomorrowTab", L, true),
      nav(6400, LT),
      click(13600, "slot3pm", LT, true),
      click(20900, "roomB2", LT, true),
      nav(21100, R),
      click(27800, "book", R, true),
      nav(28000, B),
      done(29500, B),
    ],
    4,
  ),
  session(
    "s2-nadia",
    2,
    "Nadia",
    "desktop",
    "2026-12-10T09:14:47.000Z",
    "success",
    [
      start(),
      click(3900, "tomorrowTab", L, true),
      nav(4100, LT),
      click(9800, "slot3pm", LT, true),
      click(16100, "roomB2", LT, true),
      nav(16300, R),
      click(22700, "book", R, true),
      nav(22900, B),
      done(24400, B),
    ],
    5,
    "Easy.",
  ),
  session(
    "s2-putri",
    2,
    "Putri",
    "mobile",
    "2026-12-10T09:30:10.000Z",
    "success",
    [
      start(),
      click(5100, "tomorrowTab", L, true),
      nav(5300, LT),
      click(18900, "slot3pm", LT, true),
      click(25400, "roomB2", LT, true),
      nav(25600, R),
      click(32800, "book", R, true),
      nav(33000, B),
      done(34500, B),
    ],
    4,
    "Took a second to spot the 3 pm slot.",
  ),
  session(
    "s2-raka",
    2,
    "Raka",
    "mobile",
    "2026-12-10T09:47:33.000Z",
    "success",
    [
      start(),
      click(4600, "tomorrowTab", L, true),
      nav(4800, LT),
      click(11900, "slot3pm", LT, true),
      click(18200, "roomB2", LT, true),
      nav(18400, R),
      click(25300, "book", R, true),
      nav(25500, B),
      done(27000, B),
    ],
    5,
    "Book button right there, nice.",
  ),
  session(
    "s2-wulan",
    2,
    "Wulan",
    "desktop",
    "2026-12-10T10:05:58.000Z",
    "success",
    [
      start(),
      click(3900, "todayChip", L, true),
      click(6200, "tomorrowTab", L, true),
      nav(6400, LT),
      click(12800, "slot3pm", LT, true),
      click(19600, "roomB2", LT, true),
      nav(19800, R),
      click(23400, "roomPhoto", R, false),
      click(30100, "book", R, true),
      nav(30300, B),
      done(31800, B),
    ],
    4,
  ),
];
