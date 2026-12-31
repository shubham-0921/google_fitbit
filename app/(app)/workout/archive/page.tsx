import Link from "next/link";
import { connection } from "next/server";
import { GymSession } from "@/components/GymSession";
import { gymView } from "@/lib/aggregate";

export const metadata = { title: "Archive — Trace" };

export default async function Archive() {
  await connection(); // session dates depend on today
  return (
    <section className="section">
      <div className="head">
        <div>
          <h6>ARCHIVE</h6>
          <h1>Gym plan</h1>
        </div>
        <Link href="/workout" className="pill">Back to workout</Link>
      </div>
      <hr className="hr" />
      <p style={{ margin: 0 }}>Paused while you focus on running and biking. Your saved checkmarks and weights are still here.</p>
      <GymSession gym={gymView()} />
    </section>
  );
}
