import type { Night, Workout } from "./health";
import { dateLabel } from "./health";
import { GYM_START, SESSIONS, effortFor, setsFor, type GymDay } from "./gym-plan";
import { PLAN_START, WEEK, type Kind } from "./plan";

export type Range = "week" | "month";
export type Units = "mi" | "km";

export const KM_PER_MI = 1.60934;
const DAY = 86400_000;
const DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export const fmtClock = (sec: number) => {
  sec = Math.round(sec);
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, "0")}`;
};
/** m:ss, or h:mm:ss from an hour up. */
export const fmtDur = (sec: number) => {
  sec = Math.round(sec);
  if (sec < 3600) return fmtClock(sec);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${Math.floor(sec / 3600)}:${pad(Math.floor((sec % 3600) / 60))}:${pad(sec % 60)}`;
};
export const fmtHM = (min: number) => `${Math.floor(min / 60)}h ${Math.round(min % 60)}m`;
export const dist = (mi: number, u: Units) => (u === "km" ? mi * KM_PER_MI : mi);
export const pace = (secPerMi: number, u: Units) => (u === "km" ? secPerMi / KM_PER_MI : secPerMi);

const daysToKey = (d: number) => new Date(d * DAY).toISOString().slice(0, 10);
const keyToDays = (key: string) => Math.floor(Date.parse(`${key}T00:00:00Z`) / DAY);
const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : 0);

/** "Today" in the user's own local calendar, taken from the offset of their newest record. */
export function localToday(offsetSec: number | undefined) {
  return Math.floor((Date.now() + (offsetSec ?? 0) * 1000) / DAY);
}

type Bar = { label: string; val: number };

/** Week → Mon..Sun of the current week. Month → 4 consecutive blocks over the last 28 days. */
function bars<T extends { day: string }>(
  items: T[],
  today: number,
  range: Range,
  value: (xs: T[]) => number,
): Bar[] {
  if (range === "week") {
    const dow = (today + 3) % 7; // 1970-01-01 was a Thursday → Mon=0
    const monday = today - dow;
    return DOW.map((label, i) => ({
      label,
      val: value(items.filter((x) => keyToDays(x.day) === monday + i)),
    }));
  }
  return [0, 1, 2, 3].map((i) => {
    const from = today - 27 + i * 7;
    return {
      label: `Wk ${i + 1}`,
      val: value(items.filter((x) => { const d = keyToDays(x.day); return d >= from && d < from + 7; })),
    };
  });
}

function inRange<T extends { day: string }>(items: T[], today: number, range: Range) {
  const from = range === "week" ? today - ((today + 3) % 7) : today - 29;
  return items.filter((x) => keyToDays(x.day) >= from && keyToDays(x.day) <= today);
}

const sum = <T,>(xs: T[], f: (x: T) => number) => xs.reduce((a, x) => a + f(x), 0);
const dowOf = (day: number) => (day + 3) % 7; // Mon=0
const agoLabel = (n: number) => (n === 0 ? "today" : n === 1 ? "yesterday" : `${n} days ago`);

export const KIND_LABEL: Record<Kind, string> = { gym: "Gym", run: "Run", ride: "Ride", other: "Other" };
const KINDS: Kind[] = ["gym", "run", "ride", "other"];
/** Kinds in the current plan. Others still show up in totals, the chart and the table when recorded. */
const PLANNED = KINDS.filter((k) => WEEK.some((d) => d.kind === k));

/** Pace for runs, speed for rides, nothing for the rest. */
function effort(w: Workout, u: Units) {
  if (w.distMi <= 0) return "—";
  if (w.kind === "run") return `${fmtClock(pace(w.durSec / w.distMi, u))} /${u}`;
  if (w.kind === "ride") return `${(dist(w.distMi, u) / (w.durSec / 3600)).toFixed(1)} ${u === "km" ? "km/h" : "mph"}`;
  return "—";
}
const distText = (w: Workout, u: Units) => (w.distMi > 0 ? `${dist(w.distMi, u).toFixed(1)} ${u}` : "—");
const summary = (w: Workout, u: Units) =>
  w.distMi > 0 && w.kind !== "gym" ? `${distText(w, u)} · ${fmtDur(w.durSec)}` : fmtDur(w.durSec);

export function workoutView(workouts: Workout[], range: Range, u: Units) {
  const today = localToday(workouts[0]?.offsetSec);
  const inR = inRange(workouts, today, range);
  const cal = sum(inR, (w) => w.cal ?? 0);
  const distOf = (kind: Kind) => dist(sum(inR.filter((w) => w.kind === kind), (w) => w.distMi), u).toFixed(1);

  // One bar series per kind, then zipped into stacked columns.
  const series = KINDS.map((kind) => ({
    kind,
    bars: bars(inR.filter((w) => w.kind === kind), today, range, (xs) => sum(xs, (w) => w.durSec) / 60),
  }));
  const chart = series[0].bars.map((b, i) => {
    const parts = series.map((s) => ({ kind: s.kind, min: s.bars[i].val })).filter((p) => p.min > 0);
    return { label: b.label, parts, total: sum(parts, (p) => p.min) };
  });

  return {
    latest: PLANNED.map((kind) => {
      const w = workouts.find((x) => x.kind === kind);
      return {
        kind,
        last: w && {
          ago: agoLabel(today - keyToDays(w.day)),
          headline: kind !== "gym" && w.distMi > 0 ? distText(w, u) : fmtDur(w.durSec),
          facts: [
            ...(kind !== "gym" && w.distMi > 0 ? [fmtDur(w.durSec), effort(w, u)] : []),
            ...(w.hr ? [`${Math.round(w.hr)} bpm`] : []),
            ...(w.cal ? [`${Math.round(w.cal)} cal`] : []),
          ],
        },
      };
    }),
    stats: [
      { label: "Workouts", value: String(inR.length), unit: "" },
      { label: "Active time", value: inR.length ? fmtHM(Math.round(sum(inR, (w) => w.durSec) / 60)) : "—", unit: "" },
      { label: "Run distance", value: distOf("run"), unit: u },
      { label: "Ride distance", value: distOf("ride"), unit: u },
      { label: "Calories burned", value: cal ? Math.round(cal).toLocaleString("en-US") : "—", unit: cal ? "cal" : "" },
    ],
    chart,
    chartMax: Math.max(...chart.map((c) => c.total), 1),
    chartKinds: KINDS.filter((k) => PLANNED.includes(k) || chart.some((c) => c.parts.some((p) => p.kind === k))),
    chartTitle: range === "week" ? "Active minutes this week" : "Active minutes by week",
    tableTitle: range === "week" ? "This week’s workouts" : `Last 30 days (${Math.min(inR.length, 12)} most recent of ${inR.length})`,
    entries: (range === "week" ? inR : inR.slice(0, 12)).map((w) => ({
      id: w.id,
      kind: w.kind,
      name: w.name,
      date: dateLabel(w.day),
      dist: distText(w, u),
      dur: fmtDur(w.durSec),
      effort: effort(w, u),
      hr: w.hr ? `${Math.round(w.hr)} bpm` : "—",
      cal: w.cal ? `${Math.round(w.cal)} cal` : "—",
    })),
  };
}

export function sleepView(nights: Night[], range: Range) {
  const today = localToday(nights[0]?.offsetSec);
  const inR = inRange(nights, today, range);
  const last = nights[0];
  const chart = bars(inR, today, range, (xs) => Math.round(avg(xs.map((n) => n.score))));
  const rhr = inR.flatMap((n) => (n.restingHr ? [n.restingHr] : []));
  const bedMins = inR.map((n) => {
    const [t, ap] = n.bedtime.split(" ");
    const [h, m] = t.split(":").map(Number);
    let mins = ((h % 12) + (ap === "PM" ? 12 : 0)) * 60 + m;
    if (mins < 12 * 60) mins += 24 * 60; // after-midnight bedtimes sort after evening ones
    return mins;
  });
  const avgBed = bedMins.length ? Math.round(avg(bedMins)) % (24 * 60) : null;
  const total = last ? last.lightMin + last.deepMin + last.remMin || 1 : 1;
  return {
    last: last && {
      score: last.score,
      scoreDeg: Math.round((last.score / 100) * 360),
      duration: fmtHM(last.asleepMin),
      bedtime: last.bedtime,
      wake: last.wake,
      restingHr: last.restingHr ? String(last.restingHr) : "—",
      light: last.lightMin,
      deep: last.deepMin,
      rem: last.remMin,
      lightPct: (last.lightMin / total) * 100,
      deepPct: (last.deepMin / total) * 100,
      remPct: (last.remMin / total) * 100,
    },
    stats: [
      { label: "Avg score", value: inR.length ? String(Math.round(avg(inR.map((n) => n.score)))) : "—", unit: "" },
      { label: "Avg duration", value: inR.length ? fmtHM(avg(inR.map((n) => n.asleepMin))) : "—", unit: "" },
      { label: "Resting HR", value: rhr.length ? String(Math.round(avg(rhr))) : "—", unit: rhr.length ? "bpm" : "" },
      {
        label: "Avg bedtime",
        value: avgBed === null ? "—" : `${Math.floor(avgBed / 60) % 12 || 12}:${String(avgBed % 60).padStart(2, "0")}`,
        unit: avgBed === null ? "" : Math.floor(avgBed / 60) % 24 >= 12 ? "PM" : "AM",
      },
    ],
    chart: chart.map((c) => ({
      label: c.label,
      valLabel: c.val > 0 ? String(c.val) : "",
      heightPx: Math.max(Math.round((c.val / 100) * 140), c.val > 0 ? 6 : 3),
      active: c.val > 0,
    })),
    chartTitle: range === "week" ? "Sleep score this week" : "Avg sleep score by week",
    tableTitle: range === "week" ? "This week’s nights" : `Last 30 days (${Math.min(inR.length, 8)} most recent)`,
    entries: (range === "week" ? inR : inR.slice(0, 8)).map((n) => ({
      id: n.id,
      date: dateLabel(n.day),
      bedtime: n.bedtime,
      wake: n.wake,
      duration: fmtHM(n.asleepMin),
      score: n.score,
      restingHr: n.restingHr ?? null,
    })),
  };
}

// ---------- plan vs. actual ----------
export type DayStatus = "done" | "today" | "missed" | "upcoming" | "rest";

const weekSince = (start: string, monday: number) => Math.max(1, Math.floor((monday - keyToDays(start)) / 7) + 1);

/** This week's plan matched against recorded workouts. A day is done when its planned kind was recorded that day. */
export function planView(workouts: Workout[], u: Units) {
  const today = localToday(workouts[0]?.offsetSec);
  const dow = dowOf(today);
  const monday = today - dow;
  const on = (day: number) => workouts.filter((w) => keyToDays(w.day) === day);

  const days = WEEK.map((p, i) => {
    const actual = on(monday + i);
    const match = actual.find((w) => w.kind === p.kind);
    const status: DayStatus =
      p.kind === "rest" ? "rest" : match ? "done" : i === dow ? "today" : i < dow ? "missed" : "upcoming";
    const extra = match ?? actual.find((w) => w.kind !== "other");
    return {
      ...p,
      status,
      isToday: i === dow,
      actual: extra ? `${match ? "" : `${KIND_LABEL[extra.kind]} `}${summary(extra, u)}` : null,
    };
  });

  const t = days[dow];
  const nextIdx = Array.from({ length: 7 }, (_, i) => i + 1).find((i) => WEEK[(dow + i) % 7].kind !== "rest")!;
  const next = WEEK[(dow + nextIdx) % 7];

  return {
    week: weekSince(PLAN_START, monday),
    days,
    done: days.filter((d) => d.status === "done").length,
    planned: days.filter((d) => d.kind !== "rest").length,
    today: {
      title: t.kind === "rest" ? "Rest day" : `${t.title} day`,
      status: t.status,
      headline: t.status === "done" ? `${t.title} done` : `${t.title}: ${t.detail.toLowerCase()}`,
      result: t.status === "done" ? t.actual : null,
      tip: t.tip,
    },
    next: { when: nextIdx === 1 ? "Tomorrow" : next.day, what: next.title },
  };
}

/** The archived gym sessions, dated to the current week so checkmarks and weights still log. */
export function gymView(offsetSec?: number) {
  const today = localToday(offsetSec);
  const dow = dowOf(today);
  const monday = today - dow;
  // From Friday on, both gym sessions are behind us, so show next week's.
  const gymMonday = dow >= 4 ? monday + 7 : monday;
  const gymWeek = GYM_START ? weekSince(GYM_START, gymMonday) : 1;
  const sessions = (["mon", "wed"] as GymDay[]).map((id) => {
    const day = gymMonday + (id === "mon" ? 0 : 2);
    return {
      id,
      date: daysToKey(day),
      label: dateLabel(daysToKey(day)),
      title: SESSIONS[id].title,
      intro: SESSIONS[id].intro,
      exercises: SESSIONS[id].exercises.map((ex) => ({ ...ex, setsNow: setsFor(ex, gymWeek) })),
    };
  });

  return {
    week: gymWeek,
    effort: effortFor(gymWeek),
    sessions,
    initial: (dow === 0 || dow >= 4 ? "mon" : "wed") as GymDay,
  };
}
