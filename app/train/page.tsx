"use client";

import { useEffect, useMemo, useState } from "react";
import "./train.css";

type Activity = "Gym" | "Home" | "Yoga" | "Running" | "Calisthenics";
type Movement = {
  id: string;
  name: string;
  detail: string;
  sets: number;
  reps: number;
  weighted?: boolean;
  timed?: boolean;
};
type Routine = {
  id: string;
  title: string;
  focus: string;
  time: string;
  level: string;
  note: string;
  movements: Movement[];
};
type SetEntry = { kg: number; reps: number; done: boolean };
type Drafts = Record<string, Record<string, SetEntry[]>>;
type SavedSession = {
  id: string;
  date: string;
  title: string;
  activity: Activity;
  sets: number;
  movements: number;
  entries: Record<string, SetEntry[]>;
};
type PlanPreference = {
  goal?: string;
  days?: number | string;
  place?: string;
  activity?: string;
};

const activities: Activity[] = [
  "Gym",
  "Home",
  "Yoga",
  "Running",
  "Calisthenics",
];
const routines: Record<Activity, Routine[]> = {
  Gym: [
    {
      id: "gym-push",
      title: "Push day",
      focus: "Chest, shoulders & triceps",
      time: "35–45 min",
      level: "Strength",
      note: "An example push session. Adjust the exercise, load and volume to your experience.",
      movements: [
        {
          id: "press",
          name: "Dumbbell bench press",
          detail: "Dumbbells · 3 sets · 8–12 reps",
          sets: 3,
          reps: 10,
          weighted: true,
        },
        {
          id: "shoulder",
          name: "Seated shoulder press",
          detail: "Dumbbells · 3 sets · 8–12 reps",
          sets: 3,
          reps: 10,
          weighted: true,
        },
        {
          id: "triceps",
          name: "Cable triceps pushdown",
          detail: "Cable · 3 sets · 10–15 reps",
          sets: 3,
          reps: 12,
          weighted: true,
        },
      ],
    },
    {
      id: "gym-pull",
      title: "Pull day",
      focus: "Back & biceps",
      time: "35–45 min",
      level: "Strength",
      note: "An example pull session. Start with a load you can control and adapt the plan to your experience.",
      movements: [
        {
          id: "pulldown",
          name: "Lat pulldown",
          detail: "Cable · 3 sets · 8–12 reps",
          sets: 3,
          reps: 10,
          weighted: true,
        },
        {
          id: "row",
          name: "Seated cable row",
          detail: "Cable · 3 sets · 8–12 reps",
          sets: 3,
          reps: 10,
          weighted: true,
        },
        {
          id: "curl",
          name: "Hammer curl",
          detail: "Dumbbells · 3 sets · 10–15 reps",
          sets: 3,
          reps: 12,
          weighted: true,
        },
      ],
    },
    {
      id: "gym-legs",
      title: "Leg day",
      focus: "Quads, glutes & hamstrings",
      time: "35–45 min",
      level: "Strength",
      note: "An example lower-body session. Your completed sets are saved only when you choose Save session.",
      movements: [
        {
          id: "goblet",
          name: "Goblet squat",
          detail: "Dumbbell · 3 sets · 8–12 reps",
          sets: 3,
          reps: 10,
          weighted: true,
        },
        {
          id: "rdl",
          name: "Dumbbell Romanian deadlift",
          detail: "Dumbbells · 3 sets · 8–12 reps",
          sets: 3,
          reps: 10,
          weighted: true,
        },
        {
          id: "calf",
          name: "Standing calf raise",
          detail: "Bodyweight · 3 sets · 12–15 reps",
          sets: 3,
          reps: 12,
        },
      ],
    },
  ],
  Home: [
    {
      id: "home-full",
      title: "Living-room strength",
      focus: "Full body · No equipment",
      time: "20–25 min",
      level: "Bodyweight",
      note: "A simple example for days you train at home. Choose a stable surface for incline movements.",
      movements: [
        {
          id: "squat",
          name: "Bodyweight squat",
          detail: "No equipment · 3 sets · 10 reps",
          sets: 3,
          reps: 10,
        },
        {
          id: "incline",
          name: "Incline push-up",
          detail: "Stable elevated surface · 3 sets · 8 reps",
          sets: 3,
          reps: 8,
        },
        {
          id: "bridge",
          name: "Glute bridge",
          detail: "Mat optional · 3 sets · 12 reps",
          sets: 3,
          reps: 12,
        },
      ],
    },
    {
      id: "home-short",
      title: "The short session",
      focus: "Full body · Small-space friendly",
      time: "10–15 min",
      level: "Bodyweight",
      note: "A shorter example you can adapt to the time you have. No completed work is assumed.",
      movements: [
        {
          id: "chair",
          name: "Chair sit-to-stand",
          detail: "Stable chair · 2 sets · 10 reps",
          sets: 2,
          reps: 10,
        },
        {
          id: "wall",
          name: "Wall push-up",
          detail: "Clear wall · 2 sets · 10 reps",
          sets: 2,
          reps: 10,
        },
        {
          id: "raise",
          name: "Standing calf raise",
          detail: "Bodyweight · 2 sets · 12 reps",
          sets: 2,
          reps: 12,
        },
      ],
    },
  ],
  Yoga: [
    {
      id: "yoga-slow",
      title: "Slow down. Open up.",
      focus: "Gentle movement & breath",
      time: "12–15 min",
      level: "Yoga",
      note: "An example session structure. The minutes are editable; use variations that feel comfortable for you.",
      movements: [
        {
          id: "breathe",
          name: "Settle into your breath",
          detail: "Comfortable seated position · 3 minutes",
          sets: 1,
          reps: 3,
          timed: true,
        },
        {
          id: "catcow",
          name: "Cat–cow practice",
          detail: "Mat · Easy movement · 3 minutes",
          sets: 1,
          reps: 3,
          timed: true,
        },
        {
          id: "flow",
          name: "Gentle standing flow",
          detail: "Mat · At your own pace · 5 minutes",
          sets: 1,
          reps: 5,
          timed: true,
        },
        {
          id: "rest",
          name: "Rest & reset",
          detail: "Comfortable resting position · 3 minutes",
          sets: 1,
          reps: 3,
          timed: true,
        },
      ],
    },
  ],
  Running: [
    {
      id: "run-easy",
      title: "An easy way out",
      focus: "Easy run or run–walk",
      time: "20 min",
      level: "Running",
      note: "An illustrative run–walk structure. Adjust the pace and duration to your current ability.",
      movements: [
        {
          id: "warmup",
          name: "Warm-up walk",
          detail: "Comfortable pace · 4 minutes",
          sets: 1,
          reps: 4,
          timed: true,
        },
        {
          id: "easy",
          name: "Easy run or run–walk",
          detail: "Conversational effort · 12 minutes",
          sets: 1,
          reps: 12,
          timed: true,
        },
        {
          id: "cooldown",
          name: "Cool-down walk",
          detail: "Comfortable pace · 4 minutes",
          sets: 1,
          reps: 4,
          timed: true,
        },
      ],
    },
  ],
  Calisthenics: [
    {
      id: "cali-base",
      title: "Build your foundation",
      focus: "Bodyweight control",
      time: "20–30 min",
      level: "Calisthenics",
      note: "An example foundation session. Choose an incline that lets you complete controlled repetitions.",
      movements: [
        {
          id: "incline",
          name: "Incline push-up",
          detail: "Stable elevated surface · 3 sets · 8 reps",
          sets: 3,
          reps: 8,
        },
        {
          id: "split",
          name: "Bodyweight split squat",
          detail: "Bodyweight · 3 sets · 8 reps per side",
          sets: 3,
          reps: 8,
        },
        {
          id: "bridge",
          name: "Glute bridge",
          detail: "Mat optional · 3 sets · 12 reps",
          sets: 3,
          reps: 12,
        },
      ],
    },
  ],
};

const HISTORY_KEY = "gymbuzz-sessions-v2";

function newEntries(routine: Routine): Record<string, SetEntry[]> {
  return Object.fromEntries(
    routine.movements.map((move) => [
      move.id,
      Array.from({ length: move.sets }, () => ({
        kg: 0,
        reps: move.reps,
        done: false,
      })),
    ]),
  );
}

function CheckIcon({ size = 18 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m5 12 4 4L19 6"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.6" />
      <path
        d="M12 7v5l3 2"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function Chevron({ open }: { open?: boolean }) {
  return (
    <svg
      className={open ? "train-chevron train-chevron-open" : "train-chevron"}
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="m7 10 5 5 5-5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function TrainPage() {
  const [activity, setActivity] = useState<Activity>("Gym");
  const [routineId, setRoutineId] = useState("gym-push");
  const [drafts, setDrafts] = useState<Drafts>({});
  const [expanded, setExpanded] = useState("press");
  const [history, setHistory] = useState<SavedSession[]>([]);
  const [view, setView] = useState<"session" | "history">("session");
  const [preference, setPreference] = useState<PlanPreference | null>(null);
  const [storageReady, setStorageReady] = useState(false);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [notice, setNotice] = useState("");
  const [timerSeconds, setTimerSeconds] = useState(60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const [referenceOpen, setReferenceOpen] = useState(false);
  const [referenceMode, setReferenceMode] = useState<"3d" | "real">("3d");

  const routine =
    routines[activity].find((item) => item.id === routineId) ??
    routines[activity][0];
  const entries = useMemo(
    () => drafts[routine.id] ?? newEntries(routine),
    [drafts, routine],
  );
  const totalSets = routine.movements.reduce((sum, move) => sum + move.sets, 0);
  const completedSets = Object.values(entries)
    .flat()
    .filter((entry) => entry.done).length;
  const allTimed = routine.movements.every((move) => move.timed);

  useEffect(() => {
    try {
      const saved: unknown = JSON.parse(
        localStorage.getItem(HISTORY_KEY) ?? "[]",
      );
      if (Array.isArray(saved))
        setHistory(
          saved
            .filter(
              (item) =>
                item &&
                typeof item.id === "string" &&
                typeof item.date === "string" &&
                typeof item.title === "string" &&
                typeof item.sets === "number" &&
                typeof item.movements === "number" &&
                activities.includes(item.activity),
            )
            .slice(0, 100),
        );
      const plan: unknown = JSON.parse(
        localStorage.getItem("gymbuzz-plan-v2") ?? "null",
      );
      if (plan && typeof plan === "object") {
        const parsed = plan as PlanPreference;
        setPreference(parsed);
        const preferredActivity = activities.find(
          (item) =>
            item.toLowerCase() ===
            String(parsed.activity ?? parsed.place ?? "").toLowerCase(),
        );
        if (preferredActivity) {
          setActivity(preferredActivity);
          setRoutineId(routines[preferredActivity][0].id);
          setExpanded(routines[preferredActivity][0].movements[0].id);
        }
      }
    } catch {
      setStorageAvailable(false);
    }
    const requestedActivity = new URLSearchParams(window.location.search).get(
      "activity",
    );
    const queryActivity = activities.find(
      (item) =>
        item.toLowerCase() === String(requestedActivity ?? "").toLowerCase(),
    );
    if (queryActivity) {
      setActivity(queryActivity);
      setRoutineId(routines[queryActivity][0].id);
      setExpanded(routines[queryActivity][0].movements[0].id);
    }
    setStorageReady(true);
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      setTimerSeconds((value) => {
        if (value <= 1) {
          setTimerRunning(false);
          setTimerFinished(true);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  function selectRoutine(next: Routine, nextActivity: Activity = activity) {
    setActivity(nextActivity);
    setRoutineId(next.id);
    setExpanded(next.movements[0].id);
    setView("session");
    setNotice("");
    setReferenceOpen(false);
  }

  function updateEntry(
    moveId: string,
    index: number,
    values: Partial<SetEntry>,
  ) {
    setDrafts((current) => {
      const currentEntries = current[routine.id] ?? newEntries(routine);
      return {
        ...current,
        [routine.id]: {
          ...currentEntries,
          [moveId]: currentEntries[moveId].map((item, itemIndex) =>
            itemIndex === index ? { ...item, ...values } : item,
          ),
        },
      };
    });
    setNotice("");
  }

  function saveSession() {
    if (!completedSets) return;
    const completedEntries = Object.fromEntries(
      Object.entries(entries)
        .map(([id, values]) => [id, values.filter((entry) => entry.done)])
        .filter(([, values]) => (values as SetEntry[]).length > 0),
    );
    const session: SavedSession = {
      id: `session-${Date.now()}`,
      date: new Date().toISOString(),
      title: routine.title,
      activity,
      sets: completedSets,
      movements: Object.keys(completedEntries).length,
      entries: completedEntries as Record<string, SetEntry[]>,
    };
    const updated = [session, ...history].slice(0, 100);
    setHistory(updated);
    let persisted = false;
    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
      setStorageAvailable(true);
      persisted = true;
    } catch {
      setStorageAvailable(false);
    }
    setDrafts((current) => ({ ...current, [routine.id]: newEntries(routine) }));
    setTimerRunning(false);
    setNotice(
      persisted
        ? `${routine.title} saved. ${completedSets} completed ${allTimed ? "blocks" : "sets"} are in your history.`
        : "Session recorded for this visit. Browser storage is unavailable, so it will not survive a refresh.",
    );
    setView("history");
  }

  return (
    <div className="train-page">
      <a className="train-skip" href="#training-content">
        Skip to training
      </a>
      <header className="train-header">
        <a className="train-brand" href="/" aria-label="GymBuzz home">
          gymbuzz
          <span className="train-brand-square" aria-hidden="true" />
        </a>
        <nav className="train-nav" aria-label="Product navigation">
          <a href="/train/" aria-current="page">
            Train
          </a>
          <a href="/nutrition/">Eat well</a>
          <a href="/">Explore</a>
        </nav>
        <span className="train-preview-label">YOUR TRAINING SPACE</span>
      </header>

      <main className="train-main" id="training-content">
        <section className="train-intro">
          <div>
            <p className="train-kicker">A LITTLE MORE, EVERY DAY</p>
            <h1>
              Your kind of <em>strong.</em>
            </h1>
            <p className="train-intro-copy">
              Make a plan. Put in the work. Keep what you learn.
            </p>
          </div>
          <div className="train-intro-summary">
            <span className="train-summary-number">
              {history.length.toString().padStart(2, "0")}
            </span>
            <span>
              sessions saved
              <br />
              <small>on this browser</small>
            </span>
          </div>
        </section>

        <div
          className="train-activity-tabs"
          role="group"
          aria-label="Choose an activity"
        >
          {activities.map((item, index) => (
            <button
              key={item}
              className={
                activity === item
                  ? "train-activity train-activity-active"
                  : "train-activity"
              }
              aria-pressed={activity === item}
              onClick={() => selectRoutine(routines[item][0], item)}
            >
              <span className="train-activity-index">0{index + 1}</span>
              {item}
            </button>
          ))}
        </div>

        {preference && (
          <div className="train-preference">
            <span>Your starting point</span>
            <strong>
              {[
                preference.goal,
                preference.days ? `${preference.days} days / week` : "",
                preference.place,
              ]
                .filter(Boolean)
                .join(" · ") || "Your preferences are saved"}
            </strong>
            <a href="/#build-your-plan">Adjust plan</a>
          </div>
        )}

        <div className="train-workspace">
          <aside
            className="train-routine-sidebar"
            aria-label="Routine selection"
          >
            <div className="train-sidebar-heading">
              <p className="train-kicker">
                THE{" "}
                {activity === "Gym"
                  ? "PUSH / PULL / LEGS"
                  : activity.toUpperCase()}{" "}
                COLLECTION
              </p>
              <h2>Find your rhythm.</h2>
            </div>
            <div className="train-routine-list">
              {routines[activity].map((item, index) => (
                <button
                  key={item.id}
                  className={
                    routine.id === item.id
                      ? "train-routine train-routine-selected"
                      : "train-routine"
                  }
                  aria-pressed={routine.id === item.id}
                  onClick={() => selectRoutine(item)}
                >
                  <span className="train-routine-number">0{index + 1}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.focus}</small>
                    <span className="train-routine-time">{item.time}</span>
                  </span>
                  <span className="train-routine-selected-mark">
                    {routine.id === item.id && <CheckIcon size={17} />}
                  </span>
                </button>
              ))}
            </div>
            <div className="train-sidebar-note">
              <span className="train-note-line" />
              <p>
                Consistency has
                <br />
                your name on it.
              </p>
              <small>
                These are example routines. Make room for rest and adapt each
                session to your experience.
              </small>
            </div>
          </aside>

          <section className="train-session-section" aria-label="Your session">
            <div
              className="train-view-switch"
              role="group"
              aria-label="Training view"
            >
              <button
                className={view === "session" ? "train-view-active" : ""}
                aria-pressed={view === "session"}
                onClick={() => setView("session")}
              >
                Your session
              </button>
              <button
                className={view === "history" ? "train-view-active" : ""}
                aria-pressed={view === "history"}
                onClick={() => setView("history")}
              >
                History <span>{history.length}</span>
              </button>
              <span className="train-local-note">Saved on this device</span>
            </div>
            {notice && (
              <div className="train-notice" role="status">
                <CheckIcon />
                <span>{notice}</span>
                <button
                  onClick={() => setNotice("")}
                  aria-label="Dismiss message"
                >
                  ×
                </button>
              </div>
            )}

            {view === "session" ? (
              <>
                <div className="train-session-heading">
                  <div>
                    <p className="train-kicker">
                      {routine.level.toUpperCase()} / EXAMPLE ROUTINE
                    </p>
                    <h2>{routine.title}</h2>
                    <p>{routine.focus}</p>
                  </div>
                  <div className="train-session-meta">
                    <span>
                      <ClockIcon />
                      {routine.time}
                    </span>
                    <span>{routine.movements.length} movements</span>
                  </div>
                </div>
                <div className="train-progress-line">
                  <span>
                    {completedSets} of {totalSets}{" "}
                    {allTimed ? "blocks" : "sets"} complete
                  </span>
                  <div
                    role="progressbar"
                    aria-label="Session completion"
                    aria-valuenow={completedSets}
                    aria-valuemin={0}
                    aria-valuemax={totalSets}
                  >
                    <i
                      style={{ width: `${(completedSets / totalSets) * 100}%` }}
                    />
                  </div>
                  <strong>
                    {Math.round((completedSets / totalSets) * 100)}%
                  </strong>
                </div>

                <div className="train-movement-list">
                  {routine.movements.map((movement, index) => {
                    const movementEntries = entries[movement.id];
                    const done = movementEntries.filter(
                      (entry) => entry.done,
                    ).length;
                    return (
                      <article
                        className={
                          expanded === movement.id
                            ? "train-movement train-movement-open"
                            : "train-movement"
                        }
                        key={`${routine.id}-${movement.id}`}
                      >
                        <button
                          className="train-movement-heading"
                          onClick={() =>
                            setExpanded(
                              expanded === movement.id ? "" : movement.id,
                            )
                          }
                          aria-expanded={expanded === movement.id}
                          aria-controls={`sets-${routine.id}-${movement.id}`}
                        >
                          <span
                            className={
                              done === movement.sets
                                ? "train-movement-index train-movement-index-done"
                                : "train-movement-index"
                            }
                          >
                            {done === movement.sets ? (
                              <CheckIcon />
                            ) : (
                              `0${index + 1}`
                            )}
                          </span>
                          <span className="train-movement-title">
                            <strong>{movement.name}</strong>
                            <small>{movement.detail}</small>
                          </span>
                          <span className="train-movement-count">
                            {done}/{movement.sets}
                          </span>
                          <Chevron open={expanded === movement.id} />
                        </button>
                        {expanded === movement.id && (
                          <div
                            className="train-set-editor"
                            id={`sets-${routine.id}-${movement.id}`}
                          >
                            <div className="train-set-table-head">
                              <span>{movement.timed ? "BLOCK" : "SET"}</span>
                              <span>
                                {movement.weighted ? "WEIGHT (KG)" : "LOAD"}
                              </span>
                              <span>{movement.timed ? "MINUTES" : "REPS"}</span>
                              <span>DONE</span>
                            </div>
                            {movementEntries.map((entry, setIndex) => (
                              <div
                                className={
                                  entry.done
                                    ? "train-set-row train-set-row-done"
                                    : "train-set-row"
                                }
                                key={setIndex}
                              >
                                <span className="train-set-number">
                                  {String(setIndex + 1).padStart(2, "0")}
                                </span>
                                {movement.weighted ? (
                                  <label className="train-input-wrap">
                                    <span className="train-sr-only">
                                      {movement.name}, set {setIndex + 1},
                                      weight in kilograms
                                    </span>
                                    <input
                                      type="number"
                                      min="0"
                                      max="500"
                                      step="0.5"
                                      inputMode="decimal"
                                      value={entry.kg || ""}
                                      placeholder="—"
                                      onChange={(event) =>
                                        updateEntry(movement.id, setIndex, {
                                          kg: Math.min(
                                            500,
                                            Math.max(
                                              0,
                                              Number(event.target.value) || 0,
                                            ),
                                          ),
                                        })
                                      }
                                    />
                                  </label>
                                ) : (
                                  <span className="train-bodyweight">
                                    {movement.timed ? "—" : "Bodyweight"}
                                  </span>
                                )}
                                <label className="train-input-wrap">
                                  <span className="train-sr-only">
                                    {movement.name},{" "}
                                    {movement.timed
                                      ? "minutes"
                                      : `set ${setIndex + 1}, reps`}
                                  </span>
                                  <input
                                    type="number"
                                    min="1"
                                    max={movement.timed ? "180" : "100"}
                                    step="1"
                                    inputMode="numeric"
                                    value={entry.reps}
                                    onChange={(event) =>
                                      updateEntry(movement.id, setIndex, {
                                        reps: Math.min(
                                          movement.timed ? 180 : 100,
                                          Math.max(
                                            1,
                                            Math.round(
                                              Number(event.target.value) || 1,
                                            ),
                                          ),
                                        ),
                                      })
                                    }
                                  />
                                </label>
                                <button
                                  className={
                                    entry.done
                                      ? "train-complete-set train-complete-set-done"
                                      : "train-complete-set"
                                  }
                                  aria-label={`${entry.done ? "Unmark" : "Complete"} ${movement.name}, ${movement.timed ? "block" : "set"} ${setIndex + 1}`}
                                  aria-pressed={entry.done}
                                  onClick={() =>
                                    updateEntry(movement.id, setIndex, {
                                      done: !entry.done,
                                    })
                                  }
                                >
                                  <CheckIcon />
                                </button>
                              </div>
                            ))}
                            {movement.weighted && (
                              <p className="train-weight-note">
                                Log the weight you use. For dumbbells, use the
                                weight of one dumbbell.
                              </p>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}
                </div>

                <div className="train-session-tools">
                  <div className="train-rest-timer">
                    <div>
                      <span className="train-kicker">
                        {allTimed ? "SESSION TIMER" : "REST TIMER"}
                      </span>
                      <strong
                        role="timer"
                        aria-label={`${timerSeconds} seconds remaining`}
                      >
                        {String(Math.floor(timerSeconds / 60)).padStart(2, "0")}
                        <span>:</span>
                        {String(timerSeconds % 60).padStart(2, "0")}
                      </strong>
                    </div>
                    <div className="train-timer-controls">
                      <button
                        className="train-timer-primary"
                        onClick={() => {
                          if (!timerSeconds) setTimerSeconds(60);
                          setTimerRunning(!timerRunning);
                          setTimerFinished(false);
                        }}
                      >
                        {timerRunning ? "Pause" : "Start"}
                      </button>
                      <button
                        onClick={() => {
                          setTimerRunning(false);
                          setTimerSeconds(60);
                          setTimerFinished(false);
                        }}
                        aria-label="Reset timer to 60 seconds"
                      >
                        Reset
                      </button>
                      <button
                        onClick={() => {
                          setTimerSeconds((value) =>
                            Math.min(value + 30, 10800),
                          );
                          setTimerFinished(false);
                        }}
                        aria-label="Add 30 seconds to timer"
                      >
                        +30s
                      </button>
                    </div>
                    {timerFinished && (
                      <span className="train-timer-finished" role="status">
                        Timer complete
                      </span>
                    )}
                  </div>
                  <div className="train-reference">
                    <button
                      className="train-reference-trigger"
                      aria-expanded={referenceOpen}
                      aria-controls="train-reference-panel"
                      onClick={() => setReferenceOpen(!referenceOpen)}
                    >
                      <span>
                        <span className="train-kicker">A CLOSER LOOK</span>
                        <strong>Exercise reference</strong>
                        <small>3D + real-person direction</small>
                      </span>
                      <Chevron open={referenceOpen} />
                    </button>
                  </div>
                </div>
                {referenceOpen && (
                  <div
                    className="train-reference-panel"
                    id="train-reference-panel"
                  >
                    <div
                      className="train-reference-switch"
                      role="group"
                      aria-label="Exercise reference style"
                    >
                      <button
                        className={
                          referenceMode === "3d" ? "train-reference-active" : ""
                        }
                        aria-pressed={referenceMode === "3d"}
                        onClick={() => setReferenceMode("3d")}
                      >
                        3D model
                      </button>
                      <button
                        className={
                          referenceMode === "real"
                            ? "train-reference-active"
                            : ""
                        }
                        aria-pressed={referenceMode === "real"}
                        onClick={() => setReferenceMode("real")}
                      >
                        Real-person style
                      </button>
                    </div>
                    <div className="train-reference-content">
                      <img
                        src={
                          referenceMode === "3d"
                            ? "/assets/model-3d.webp"
                            : "/assets/strength-hero.webp"
                        }
                        alt={
                          referenceMode === "3d"
                            ? "Concept still of a 3D human model holding dumbbells"
                            : "Generated visual reference of an adult athlete seated with dumbbells"
                        }
                      />
                      <div>
                        <p className="train-kicker">VISUAL DIRECTION</p>
                        <h3>
                          See the movement.
                          <br />
                          Understand the detail.
                        </h3>
                        <p>
                          Preview still · the motion library is coming later.
                        </p>
                        <small>
                          This image shows the intended presentation style. It
                          is not an animated exercise demonstration or a form
                          guide for the selected movement.
                        </small>
                      </div>
                    </div>
                  </div>
                )}

                <div className="train-save-bar">
                  <div>
                    <strong>
                      {completedSets
                        ? `${completedSets} ${allTimed ? "blocks" : "sets"} ready to save`
                        : "Make the first set count."}
                    </strong>
                    <span>
                      {completedSets
                        ? "Only completed work goes into your history."
                        : "Check off a completed set to save your session."}
                    </span>
                  </div>
                  <button
                    className="train-save-button"
                    disabled={!completedSets || !storageReady}
                    onClick={saveSession}
                  >
                    Save session
                  </button>
                </div>
                <p className="train-session-note">{routine.note}</p>
              </>
            ) : (
              <div className="train-history">
                <div className="train-history-heading">
                  <p className="train-kicker">THE WORK ADDS UP</p>
                  <h2>Your training history.</h2>
                  <p>A record of the sessions you saved in this browser.</p>
                </div>
                {history.length === 0 ? (
                  <div className="train-empty-history">
                    <span>01</span>
                    <h3>Start with one session.</h3>
                    <p>
                      Your session history starts here. Complete a set and save
                      your session.
                    </p>
                    <button onClick={() => setView("session")}>
                      Go to your session
                    </button>
                  </div>
                ) : (
                  <div className="train-history-list">
                    {history.map((session) => (
                      <article className="train-history-item" key={session.id}>
                        <div className="train-history-date">
                          <strong>
                            {new Date(session.date).toLocaleDateString(
                              "en-IN",
                              { day: "2-digit", timeZone: "Asia/Kolkata" },
                            )}
                          </strong>
                          <small>
                            {new Date(session.date).toLocaleDateString(
                              "en-IN",
                              { month: "short", timeZone: "Asia/Kolkata" },
                            )}
                          </small>
                        </div>
                        <div>
                          <span className="train-kicker">
                            {session.activity.toUpperCase()}
                          </span>
                          <h3>{session.title}</h3>
                          <p>
                            {session.movements} movements · {session.sets}{" "}
                            completed{" "}
                            {session.activity === "Yoga" ||
                            session.activity === "Running"
                              ? "blocks"
                              : "sets"}
                          </p>
                        </div>
                        <span className="train-history-saved">
                          <CheckIcon size={16} />
                          Saved
                        </span>
                      </article>
                    ))}
                  </div>
                )}
                <div className="train-history-foot">
                  <p>
                    History stays on this browser. Account sync is not connected
                    in this preview.
                  </p>
                  <button
                    className="train-text-button"
                    onClick={() => setView("session")}
                  >
                    Back to training
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
        {!storageAvailable && (
          <p className="train-storage-warning" role="status">
            Browser storage is unavailable. Your changes are kept for this visit
            only.
          </p>
        )}
        <footer className="train-footer">
          <span>gymbuzz</span>
          <p>Train a little. Feel a lot.</p>
          <a href="/nutrition/">Make room for good food</a>
        </footer>
      </main>
    </div>
  );
}
