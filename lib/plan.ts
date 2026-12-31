// The training plan the Workout page tracks against. Edit this file when the plan changes.
// Month 1 is running and riding only; the gym plan is archived in lib/gym-plan.ts.

export type Kind = "gym" | "run" | "ride" | "other";

/** Monday of week 1; drives the plan week number. */
export const PLAN_START = "2026-12-28";

export type PlanDay = { day: string; kind: Kind | "rest"; title: string; detail: string; tip: string };

/** Monday first. */
export const WEEK: PlanDay[] = [
  { day: "Mon", kind: "run", title: "Run", detail: "First of three in a row", tip: "You run again tomorrow and Wednesday, so start the week easy." },
  { day: "Tue", kind: "run", title: "Run", detail: "Second in a row", tip: "The middle of three runs. Leave something in your legs for tomorrow." },
  { day: "Wed", kind: "run", title: "Run", detail: "Third in a row", tip: "Your third run in three days. Keep it easy; tomorrow is a rest day." },
  { day: "Thu", kind: "rest", title: "Rest", detail: "Recover", tip: "Nothing planned. Rest up for tomorrow’s ride." },
  { day: "Fri", kind: "ride", title: "Ride", detail: "First of the week", tip: "Tomorrow is a rest day, so you have time to recover." },
  { day: "Sat", kind: "rest", title: "Rest", detail: "Recover", tip: "Nothing planned. Rest up for tomorrow’s ride." },
  { day: "Sun", kind: "ride", title: "Ride", detail: "Last of the week", tip: "This one closes out the week. You run tomorrow, so don’t empty the tank." },
];
