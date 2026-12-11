// StudyNook — the sample prototype testers try from /go/demo. Fake data, no backend.

export type Day = "today" | "tomorrow";

export interface Room {
  id: string;
  name: string;
  seats: number;
  features: string[];
}

export const ROOMS: Room[] = [
  { id: "a1", name: "Room A1", seats: 2, features: ["Whiteboard"] },
  { id: "b2", name: "Room B2", seats: 4, features: ["Whiteboard", "TV screen", "Window"] },
  { id: "c3", name: "Room C3", seats: 8, features: ["Projector", "Whiteboard"] },
];

/** two-hour slots, by start hour */
export const SLOTS = [9, 11, 13, 15, 17];

const TAKEN: Record<Day, Record<number, string[]>> = {
  today: { 9: ["a1", "b2", "c3"], 11: ["a1"], 15: ["b2", "c3"] },
  tomorrow: { 9: ["c3"], 13: ["a1"] },
};

export const dayLabel = (d: Day) => (d === "tomorrow" ? "Tomorrow" : "Today");

export function hourLabel(h: number) {
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:00 ${h < 12 ? "AM" : "PM"}`;
}

export const freeRooms = (day: Day, hour: number) => ROOMS.filter((r) => !TAKEN[day][hour]?.includes(r.id));

export const parseDay = (v: string | string[] | undefined): Day => (v === "tomorrow" ? "tomorrow" : "today");

export function parseHour(v: string | string[] | undefined): number | null {
  const n = Number(Array.isArray(v) ? v[0] : v);
  return SLOTS.includes(n) ? n : null;
}

export const roomHref = (id: string, day: Day, hour: number) => `/demo-app/room/${id}?date=${day}&time=${hour}`;
export const listHref = (day: Day) => (day === "tomorrow" ? "/demo-app?date=tomorrow" : "/demo-app");
