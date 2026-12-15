import Link from "next/link";
import type { ReactNode } from "react";
import { KIND_LABEL, type planView, type workoutView } from "@/lib/aggregate";
import type { Kind } from "@/lib/plan";

export function Toggle({ options }: { options: { label: string; href: string; on: boolean }[] }) {
  return (
    <div className="toggle">
      {options.map((o) => (
        <Link key={o.label} href={o.href} className={`pill${o.on ? " on" : ""}`} replace>
          {o.label}
        </Link>
      ))}
    </div>
  );
}

export function StatCards({ stats }: { stats: { label: string; value: string; unit: string }[] }) {
  return (
    <div className="stats">
      {stats.map((s) => (
        <div className="card" key={s.label}>
          <div className="card-kicker">{s.label}</div>
          <div className="stat-val">
            {s.value} <span className="stat-unit">{s.unit}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function BarChart({
  title,
  bars,
}: {
  title: string;
  bars: { label: string; valLabel: string; heightPx: number; active: boolean }[];
}) {
  return (
    <div className="card pad">
      <h4 style={{ marginBottom: 16 }}>{title}</h4>
      <div className="bars">
        {bars.map((b) => (
          <div className="bar-col" key={b.label}>
            <div className="bar-val">{b.valLabel}</div>
            <div
              className="bar"
              style={{
                height: b.heightPx,
                background: b.active ? "var(--color-accent)" : "var(--color-neutral-200)",
              }}
            />
            <div className="bar-label">{b.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function Notice({ children, err }: { children: ReactNode; err?: boolean }) {
  return <div className={`notice${err ? " err" : ""}`}>{children}</div>;
}

type Plan = ReturnType<typeof planView>;

export function KindDot({ kind }: { kind: string }) {
  return <span className={`kind-dot k-${kind}`} aria-hidden />;
}

export function TodayBanner({ plan }: { plan: Plan }) {
  const { today, next } = plan;
  const tone = today.status === "done" ? "done" : today.status === "rest" ? "rest" : "due";
  return (
    <div className={`card elev-sm goal goal-${tone}`}>
      <div>
        <div className="card-kicker goal-kicker">Today’s plan</div>
        <h4 className="goal-headline">{today.headline}</h4>
        {today.result && <div className="goal-last mono">{today.result}</div>}
        <p className="goal-msg">{today.tip}</p>
      </div>
      <div className="goal-chips">
        <div><div className="goal-chip-val mono">{plan.done}<small>/{plan.planned}</small></div><div className="goal-chip-label">Done this week</div></div>
        <div><div className="goal-chip-val mono">{plan.week}</div><div className="goal-chip-label">Plan week</div></div>
        <div><div className="goal-chip-val mono">{next.what}</div><div className="goal-chip-label">Next: {next.when}</div></div>
      </div>
    </div>
  );
}

const STATUS_LABEL = { done: "✓ Done", today: "Today", missed: "Missed", upcoming: "Planned", rest: "Rest" } as const;

export function WeekStrip({ days }: { days: Plan["days"] }) {
  return (
    <ol className="week">
      {days.map((d) => (
        <li key={d.day} className={`week-day k-${d.kind} s-${d.status}${d.isToday ? " is-today" : ""}`} aria-current={d.isToday ? "date" : undefined}>
          <div className="week-dow">{d.day}</div>
          <div className="week-what">
            <div className="week-title"><KindDot kind={d.kind} />{d.title}</div>
            <div className="week-detail">{d.detail}</div>
          </div>
          <div className="week-foot">
            <div className="week-status">{STATUS_LABEL[d.status]}</div>
            {d.actual && <div className="week-actual mono">{d.actual}</div>}
          </div>
        </li>
      ))}
    </ol>
  );
}

export function StackedChart({ title, cols, max, kinds }: {
  title: string;
  cols: ReturnType<typeof workoutView>["chart"];
  max: number;
  kinds: Kind[];
}) {
  return (
    <div className="card pad">
      <div className="chart-head">
        <h4>{title}</h4>
        <div className="legend">
          {kinds.map((k) => <span key={k}><KindDot kind={k} />{KIND_LABEL[k]}</span>)}
        </div>
      </div>
      <div className="bars">
        {cols.map((c) => {
          const text = c.parts.map((p) => `${KIND_LABEL[p.kind]} ${Math.round(p.min)} min`);
          return (
            <div className="bar-col stack-col" key={c.label} tabIndex={c.parts.length ? 0 : undefined} role="img" aria-label={`${c.label}: ${text.join(", ") || "no workouts"}`}>
              {c.parts.length > 0 && <div className="tip" aria-hidden>{text.map((t) => <div key={t}>{t}</div>)}</div>}
              <div className="bar-val">{c.total > 0 ? Math.round(c.total) : ""}</div>
              <div className="stack">
                {c.parts.map((p) => (
                  <div key={p.kind} className={`seg k-${p.kind}`} style={{ height: Math.max(Math.round((p.min / max) * 116), 3) }} />
                ))}
              </div>
              <div className="bar-label">{c.label}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
