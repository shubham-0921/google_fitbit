// ARCHIVED for now: the first month is running and riding only (see lib/plan.ts).
// Still viewable at /workout/archive. To bring it back: copy GYM_WEEK's gym days into WEEK in lib/plan.ts,
// set GYM_START to the Monday you restart, and render <GymSession> on the workout page.
// Source: "Beginner gym plan: Monday and Wednesday" (https://claude.ai/artifact/MAMZ9X6Fzwe3XhoA33d5yi).
import type { PlanDay } from "./plan";

export type GymDay = "mon" | "wed";

/** Monday of gym week 1, which drives the beginner ramp-up and the lighter 6th weeks. Null while archived: stays on week 1. */
export const GYM_START: string | null = null;

/** The original week with gym days, Monday first. */
export const GYM_WEEK: PlanDay[] = [
  { day: "Mon", kind: "gym", title: "Gym", detail: "Upper body and core", tip: "About 50 minutes. Legs stay light after Sunday’s ride." },
  { day: "Tue", kind: "run", title: "Run", detail: "Harder effort", tip: "This is the week’s harder run. Tomorrow is heavy legs, so finish strong, not empty." },
  { day: "Wed", kind: "gym", title: "Gym", detail: "Heavy legs and core", tip: "About 50 minutes. Volume stays moderate so Friday’s ride stays strong." },
  { day: "Thu", kind: "run", title: "Run", detail: "Easy and short", tip: "Keep it truly easy. Your legs are still recovering from yesterday." },
  { day: "Fri", kind: "ride", title: "Ride", detail: "Long morning", tip: "If your legs feel heavy, cut next Wednesday to 2 sets per leg exercise." },
  { day: "Sat", kind: "rest", title: "Rest", detail: "Recover", tip: "Nothing planned. Recover for tomorrow’s long ride." },
  { day: "Sun", kind: "ride", title: "Ride", detail: "Long morning", tip: "Tomorrow’s gym session goes light on legs, so enjoy this one." },
];

export type Exercise = {
  id: string;
  name: string;
  sets: number;
  reps: string;
  rest: string;
  /** Rough first guess; omitted for bodyweight moves and those the plan gives no number for. */
  startWeight?: string;
  /** Whether logging a weight makes sense. */
  weighted: boolean;
  note?: string;
  steps: string[];
  avoid: string;
  swap: string;
  video: string;
};

const yt = (id: string) => `https://www.youtube.com/watch?v=${id}`;

export const SESSIONS: Record<GymDay, { title: string; intro: string; exercises: Exercise[] }> = {
  mon: {
    title: "Upper body, core, light legs",
    intro: "Legs stay light because you’re coming off Sunday’s ride.",
    exercises: [
      {
        id: "db-bench", name: "Dumbbell bench press", sets: 3, reps: "8–10", rest: "90 s", startWeight: "10–12 kg per hand", weighted: true, video: yt("sTYWWaunX8o"),
        steps: ["Lie on a flat bench with a dumbbell in each hand at chest level, feet flat on the floor.", "Press up until your arms are straight and the dumbbells sit over your chest.", "Lower slowly, over 2 seconds, until your elbows are just below the bench."],
        avoid: "elbows flared straight out to the sides. Keep them at about 45° from your body.", swap: "machine chest press, or push-ups.",
      },
      {
        id: "cable-row", name: "Seated cable row", sets: 3, reps: "10–12", rest: "90 s", startWeight: "25–35 kg on the stack", weighted: true, video: yt("OeLb503NZHk"),
        steps: ["Sit with feet on the platform, knees slightly bent, chest up, holding the handle.", "Pull the handle to your lower ribs and squeeze your shoulder blades together.", "Let your arms straighten slowly without rounding your back."],
        avoid: "leaning far back and swinging the weight.", swap: "one-arm dumbbell row with one hand and knee on a bench.",
      },
      {
        id: "lat-pulldown", name: "Lat pulldown", sets: 3, reps: "10–12", rest: "90 s", startWeight: "30–40 kg on the stack", weighted: true, video: yt("AOpi-p0cJkc"),
        steps: ["Sit with your thighs under the pad, hands a little wider than your shoulders.", "Pull the bar to your upper chest by driving your elbows down.", "Let it rise slowly until your arms are straight."],
        avoid: "pulling the bar behind your neck or leaning way back.", swap: "assisted pull-up machine.",
      },
      {
        id: "shoulder-press", name: "Seated dumbbell shoulder press", sets: 3, reps: "8–10", rest: "90 s", startWeight: "6–8 kg per hand", weighted: true, video: yt("WKEl69bIGus"),
        steps: ["Sit on an upright bench, dumbbells at shoulder height, palms facing forward.", "Press overhead until your arms are straight.", "Lower slowly back to shoulder height."],
        avoid: "arching your lower back to push the weight up.", swap: "machine shoulder press.",
      },
      {
        id: "glute-bridge", name: "Single-leg glute bridge", sets: 2, reps: "10 each leg", rest: "60 s", weighted: false, video: yt("Zb3ILLdI6fk"),
        steps: ["Lie on your back with one foot flat near your hips and the other leg straight.", "Push through the heel to lift your hips until your body is straight from knee to shoulder.", "Pause 1 second at the top, then lower slowly."],
        avoid: "pushing through your toes or arching your lower back.", swap: "two-leg glute bridge.",
      },
      {
        id: "standing-calf", name: "Standing calf raise", sets: 2, reps: "15", rest: "60 s", weighted: true, video: yt("wxwY7GXxL4k"),
        steps: ["Stand with the balls of your feet on a step or plate, heels hanging off.", "Rise as high as you can onto your toes and pause 1 second.", "Lower slowly until your heels dip below the step."],
        avoid: "quick, bouncy, half reps.", swap: "calf raise machine, or flat floor holding a dumbbell.",
      },
      {
        id: "dead-bug", name: "Dead bug", sets: 3, reps: "8 each side", rest: "45 s", weighted: false, video: yt("bxn9FBrt4-A"),
        steps: ["Lie on your back, arms pointing at the ceiling, knees bent at 90° above your hips.", "Press your lower back into the floor, then slowly lower one arm and the opposite leg toward the floor.", "Bring them back and switch sides."],
        avoid: "your lower back lifting off the floor. If it does, make the movement smaller.", swap: "none needed, just a mat.",
      },
      {
        id: "side-plank", name: "Side plank", sets: 2, reps: "20–30 s each side", rest: "45 s", weighted: false, video: yt("44ND4bOB-T0"),
        steps: ["Lie on your side with your elbow under your shoulder and feet stacked.", "Lift your hips so your body forms a straight line.", "Hold and breathe steadily."],
        avoid: "hips sagging toward the floor.", swap: "side plank with your bottom knee on the floor.",
      },
    ],
  },
  wed: {
    title: "Heavy legs and core",
    intro: "Do the lifts in this order so your freshest effort goes to the heaviest one.",
    exercises: [
      {
        id: "goblet-squat", name: "Goblet squat", sets: 3, reps: "6–8", rest: "2 min", startWeight: "12–16 kg", weighted: true, video: yt("vu0ZfLsHi0E"),
        steps: ["Hold one dumbbell upright against your chest, feet a bit wider than your hips, toes slightly out.", "Sit down between your heels until your thighs are at least parallel to the floor.", "Stand up by pushing the floor away, keeping your chest up."],
        avoid: "knees caving inward or heels lifting.", swap: "leg press. Once your goblet squat passes about 30 kg, you can move to a barbell back squat.",
      },
      {
        id: "db-rdl", name: "Dumbbell Romanian deadlift", sets: 3, reps: "8", rest: "2 min", startWeight: "12–16 kg per hand", weighted: true, video: yt("hQgFixeXdZo"),
        steps: ["Stand holding dumbbells in front of your thighs, knees softly bent.", "Push your hips back and slide the dumbbells down your legs until you feel a strong hamstring stretch, usually just below the knee.", "Squeeze your glutes to stand back up."],
        avoid: "rounding your back. The movement comes from your hips moving back, not from bending at the waist.", swap: "45° back extension, or cable pull-through.",
      },
      {
        id: "split-squat", name: "Bulgarian split squat", sets: 3, reps: "8 each leg", rest: "90 s", weighted: true, video: yt("YFLHDXeekVc"),
        note: "Bodyweight only for your first two weeks.",
        steps: ["Stand about two steps in front of a bench and rest the top of your back foot on it.", "Lower straight down until your front thigh is about parallel to the floor.", "Push through your front heel to stand up. Finish all reps on one leg, then switch."],
        avoid: "your front knee caving in, or standing so close that your front heel lifts.", swap: "reverse lunge, or step-up onto a knee-high box.",
      },
      {
        id: "seated-calf", name: "Seated calf raise", sets: 3, reps: "12", rest: "60 s", weighted: true, video: yt("pz66Bw6HJ4s"),
        note: "The bent knee works the deeper calf muscle (soleus), which takes a lot of load when you run.",
        steps: ["Sit with the balls of your feet on the platform and the pad on your thighs.", "Raise your heels as high as you can and pause 1 second.", "Lower slowly into a full stretch."],
        avoid: "rushing through short reps.", swap: "sit on a bench with a dumbbell on your knees and the balls of your feet on a plate.",
      },
      {
        id: "pallof", name: "Pallof press", sets: 2, reps: "10 each side", rest: "45 s", weighted: true, video: yt("HXrLaqNIkTs"),
        note: "Trains your core to resist twisting, which keeps you stable on the bike and on the run.",
        steps: ["Set a cable handle at chest height, stand side-on to the machine and hold the handle at your chest.", "Press the handle straight out and hold 2 seconds without letting it pull you round.", "Bring it back to your chest. Finish one side, then turn around."],
        avoid: "twisting toward the machine.", swap: "a resistance band tied to a post.",
      },
      {
        id: "farmer-carry", name: "Farmer carry", sets: 3, reps: "30 m", rest: "60 s", startWeight: "16–20 kg per hand", weighted: true, video: yt("z7E_YU9P1jU"),
        steps: ["Pick up a heavy dumbbell in each hand.", "Walk tall for about 30 m with shoulders down and short, quick steps.", "Set them down with a flat back."],
        avoid: "leaning to one side or shrugging your shoulders.", swap: "suitcase carry with one dumbbell, switching hands halfway.",
      },
    ],
  },
};

export const WARMUP = [
  "5 minutes easy on the bike or rower. Skip this if you biked to the gym.",
  "10 leg swings each leg, front to back, then side to side.",
  "10 bodyweight squats and 10 glute bridges.",
  "15 arm circles each way, or 15 band pull-aparts.",
  "Before your first lift, 1 light set of 8 at about half your working weight.",
];

export const PROGRESSION = [
  "Starting out, pick a weight you could lift about 4 more times than the reps asked. When unsure, go lighter.",
  "Keep the same weight until you hit the top of the rep range on every set with 2 reps still in the tank.",
  "Then add the smallest jump: 1–2 kg per dumbbell for upper body, 2–4 kg for squats and deadlifts, one plate on a machine.",
  "Your reps will drop back to the bottom of the range. Build them back up and repeat.",
  "Every 6th week, keep the same weights but do 2 sets instead of 3.",
];

const isLight = (week: number) => week % 6 === 0;

export function setsFor(ex: Exercise, week: number) {
  if (week === 1 || isLight(week)) return String(Math.min(ex.sets, 2));
  if (week === 2 && ex.sets > 2) return "2–3";
  return String(ex.sets);
}

export function effortFor(week: number) {
  if (week === 1) return "Light week: focus on form and stop with 3 to 4 reps left in the tank.";
  if (week === 2) return "Moderate: stop with about 3 reps left. Do a 3rd set only if week 1 felt easy.";
  if (isLight(week)) return "Recovery week: same weights, 2 sets instead of 3.";
  return "End every set with 2 to 3 clean reps still in the tank. Never grind out a rep.";
}
