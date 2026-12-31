import Link from "next/link";
import { KindDot, Notice, StackedChart, StatCards, TodayBanner, Toggle, WeekStrip } from "@/components/Bits";
import { KIND_LABEL, planView, workoutView, type Range, type Units } from "@/lib/aggregate";
import { loadWorkouts } from "@/lib/health";
import { loadForUser } from "@/lib/load";

export const metadata = { title: "Workout — Trace" };

export default async function Workout({ searchParams }: PageProps<"/workout">) {
  const sp = await searchParams;
  const range: Range = sp.range === "month" ? "month" : "week";
  const units: Units = sp.units === "mi" ? "mi" : "km";
  const href = (r: Range, u: Units) => `/workout?range=${r}&units=${u}`;

  const res = await loadForUser(loadWorkouts);
  const failed = "error" in res;
  const workouts = failed ? [] : res.data;
  const plan = planView(workouts, units);
  const v = workoutView(workouts, range, units);

  return (
    <section className="section">
      <div className="head">
        <div>
          <h6>WORKOUT</h6>
          <h1>{plan.today.title}</h1>
        </div>
        <Toggle options={[
          { label: "MI", href: href(range, "mi"), on: units === "mi" },
          { label: "KM", href: href(range, "km"), on: units === "km" },
        ]} />
      </div>
      <hr className="hr" />

      {/* Without data every past day would read as missed, so the plan is hidden on errors. */}
      {failed ? <Notice err>{res.error}</Notice> : (
        <>
          <TodayBanner plan={plan} />
          <WeekStrip days={plan.days} />
        </>
      )}

      {!failed && !workouts.length && <Notice>No workouts found in the last 30 days of your Google Health data.</Notice>}
      {workouts.length > 0 && (
        <>
          <div className="latest">
            {v.latest.map(({ kind, last }) => (
              <div className="card" key={kind}>
                <div className="latest-kind"><KindDot kind={kind} />Last {KIND_LABEL[kind].toLowerCase()}<span className="text-muted">{last?.ago}</span></div>
                <div className="big">{last?.headline ?? "—"}</div>
                <div className="latest-facts">
                  {last ? last.facts.map((f) => <span key={f}>{f}</span>) : <span className="text-muted">None in the last 30 days</span>}
                </div>
              </div>
            ))}
          </div>

          <div className="head">
            <h4>Your training</h4>
            <Toggle options={[
              { label: "This week", href: href("week", units), on: range === "week" },
              { label: "Last 30 days", href: href("month", units), on: range === "month" },
            ]} />
          </div>
          <StatCards stats={v.stats} />
          <StackedChart title={v.chartTitle} cols={v.chart} max={v.chartMax} kinds={v.chartKinds} />

          <div>
            <h4 style={{ marginBottom: 12 }}>{v.tableTitle}</h4>
            <div className="table-wrap">
              <table className="table">
                <thead><tr><th>Date</th><th>Workout</th><th>Distance</th><th>Duration</th><th>Pace / speed</th><th>Avg HR</th><th>Calories</th></tr></thead>
                <tbody>
                  {v.entries.map((w) => (
                    <tr key={w.id}>
                      <td>{w.date}</td><td><KindDot kind={w.kind} />{w.name}</td><td>{w.dist}</td><td>{w.dur}</td>
                      <td>{w.effort}</td><td>{w.hr}</td><td>{w.cal}</td>
                    </tr>
                  ))}
                  {!v.entries.length && <tr><td colSpan={7} className="text-muted">No workouts in this range.</td></tr>}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <Link className="archive-link" href="/workout/archive">Archived: gym plan</Link>
    </section>
  );
}
