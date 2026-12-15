"use client";
import { useMemo, useState, useSyncExternalStore } from "react";
import type { planView } from "@/lib/aggregate";
import { PROGRESSION, WARMUP } from "@/lib/plan";

// Google Health has no per-exercise data, so ticks and weights live in this browser:
// { "<session date>": { "<exercise id>": { done, kg } } }
type Entry = { done?: boolean; kg?: string };
type Log = Record<string, Record<string, Entry>>;

const KEY = "trace.gym.v1";
const EVENT = "trace-gym-log";
let memory = "{}"; // fallback when storage is blocked (private mode, some iframes)

const read = () => {
  try { return localStorage.getItem(KEY) ?? memory; } catch { return memory; }
};
const write = (log: Log) => {
  memory = JSON.stringify(log);
  try { localStorage.setItem(KEY, memory); } catch { /* keep the in-memory copy */ }
  window.dispatchEvent(new Event(EVENT));
};
const parse = (raw: string): Log => {
  try { return JSON.parse(raw) ?? {}; } catch { return {}; }
};
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
};

export function GymSession({ gym }: { gym: ReturnType<typeof planView>["gym"] }) {
  const [tab, setTab] = useState(gym.initial);
  const raw = useSyncExternalStore(subscribe, read, () => "{}");
  const log = useMemo(() => parse(raw), [raw]);

  const s = gym.sessions.find((x) => x.id === tab)!;
  const entries = log[s.date] ?? {};
  const done = s.exercises.filter((e) => entries[e.id]?.done).length;

  const update = (id: string, patch: Entry) => {
    const latest = parse(read());
    const session = latest[s.date] ?? {};
    write({ ...latest, [s.date]: { ...session, [id]: { ...session[id], ...patch } } });
  };
  const lastKg = (id: string) => {
    const date = Object.keys(log).filter((d) => d < s.date && log[d][id]?.kg).sort().pop();
    return date && log[date][id].kg;
  };

  return (
    <div className="card pad">
      <div className="gym-head">
        <div>
          <h4>{s.title}</h4>
          <p>{s.label} · Week {gym.week} · <span className="mono">{done}/{s.exercises.length}</span> done</p>
        </div>
        <div className="toggle" role="group" aria-label="Gym session">
          {gym.sessions.map((x) => (
            <button key={x.id} type="button" className={`pill${x.id === tab ? " on" : ""}`} aria-pressed={x.id === tab} onClick={() => setTab(x.id)}>
              {x.id === "mon" ? "Monday" : "Wednesday"}
            </button>
          ))}
        </div>
      </div>
      <p className="gym-effort">{gym.effort} {s.intro}</p>

      <ol className="gym-list">
        {s.exercises.map((e) => {
          const entry = entries[e.id] ?? {};
          const prev = lastKg(e.id);
          const inputId = `${s.id}-${e.id}`;
          const bodyweight = e.id === "split-squat" && gym.week <= 2;
          const hint = prev ? `Last time: ${prev} kg` : e.startWeight && `Start around ${e.startWeight}`;
          return (
            <li key={inputId} className={`ex${entry.done ? " done" : ""}`}>
              <input id={inputId} type="checkbox" className="ex-check" checked={!!entry.done} onChange={(ev) => update(e.id, { done: ev.target.checked })} />
              <div>
                <label htmlFor={inputId} className="ex-name">{e.name}</label>
                <div className="ex-dose"><span className="mono">{e.setsNow} × {e.reps}</span>, rest {e.rest}</div>
                {hint && <div className="ex-hint text-muted">{hint}</div>}
                {e.note && <div className="ex-hint text-muted">{e.note}</div>}
              </div>
              {e.weighted && !bodyweight && (
                <label className="ex-kg">
                  <input type="number" inputMode="decimal" min="0" step="0.5" aria-label={`${e.name} weight in kg`} value={entry.kg ?? ""} placeholder={prev} onChange={(ev) => update(e.id, { kg: ev.target.value })} />
                  kg
                </label>
              )}
              <details className="ex-more">
                <summary>How to do it</summary>
                <ol>{e.steps.map((t) => <li key={t}>{t}</li>)}</ol>
                <p><b>Avoid:</b> {e.avoid}</p>
                <p><b>Swap:</b> {e.swap}</p>
                <p><a href={e.video} target="_blank" rel="noreferrer">Watch a demo video</a></p>
              </details>
            </li>
          );
        })}
      </ol>

      <div className="gym-foot">
        <details className="gym-more">
          <summary>Warm-up (8 minutes)</summary>
          <ol>{WARMUP.map((t) => <li key={t}>{t}</li>)}</ol>
        </details>
        <details className="gym-more">
          <summary>When to add weight</summary>
          <ol>{PROGRESSION.map((t) => <li key={t}>{t}</li>)}</ol>
        </details>
      </div>
    </div>
  );
}
