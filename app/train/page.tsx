"use client";

import dynamic from "next/dynamic";
import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { LanguageSwitcher, useLanguage } from "../../components/LanguageProvider";
import { WorkoutPlanner } from "../../components/WorkoutPlanner";
import {
  ACTIVITIES, ACTIVITY_LABELS, EQUIPMENT, EXERCISES, EXERCISE_BY_ID, GYM_EQUIPMENT,
  MUSCLE_GROUPS, SPLITS, getAlternatives, getRoutineTemplates, hasEquipment, text,
  type Activity, type EquipmentId, type Exercise, type ExerciseUnit, type LocalText,
  type MuscleGroupId, type RoutineTemplate, type SplitId,
} from "../../lib/training-data";
import { generatePlan, type ExercisePrescription, type GeneratedPlan, type PlannerAnswers, type PlanSession } from "../../lib/workout-planner";
import "./train.css";

const ExerciseDemo3D = dynamic(() => import("../../components/ExerciseDemo3D"), {
  ssr: false, loading: () => <div className="gb-loading" role="status">3D…</div>,
});
const HISTORY_KEY = "gymbuzz-sessions-v3";
const DRAFT_KEY = "gymbuzz-drafts-v3";
const PLAN_KEY = "gymbuzz-workout-plan-v3";
const PREF_KEY = "gymbuzz-training-preferences-v3";
type SetEntry = { kg: number | null; reps: number | null; done: boolean };
type DraftSlot = ExercisePrescription & { slotId: string; entries: SetEntry[] };
type Drafts = Record<string, DraftSlot[]>;
type SavedSession = {
  id: string; date: string; title: string; titleText?: LocalText; activity: Activity;
  sets: number; movements: number; entries: Record<string, SetEntry[]>;
  exerciseNames?: Record<string, LocalText>; units?: Record<string, ExerciseUnit>;
};
type Notice = { text: LocalText; kind: "success" | "warning" } | null;
type Tab = "workout" | "library" | "history";
const isRecord = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === "object" && !Array.isArray(value);
const isNumber = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);
const isText = (value: unknown): value is LocalText => isRecord(value) && ["en", "hi", "hinglish"].every(key => typeof value[key] === "string");
const bounded = (value: unknown, min: number, max: number): number | null => isNumber(value) && value >= min && value <= max ? value : null;

function unitMaximum(unit: ExerciseUnit) { return unit === "seconds" ? 3600 : unit === "minutes" ? 180 : 999; }
function validAmount(value: unknown, unit: ExerciseUnit): value is number {
  return isNumber(value) && Number.isInteger(value) && value >= 1 && value <= unitMaximum(unit);
}
function validEntry(entry: SetEntry, unit: ExerciseUnit) {
  return validAmount(entry.reps, unit) && (entry.kg === null || bounded(entry.kg, 0, 1000) !== null);
}
function safeEntries(value: unknown, unit: ExerciseUnit = "reps"): SetEntry[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, 12).filter(isRecord).map(item => ({
    kg: bounded(item.kg, 0, 1000), reps: validAmount(item.reps, unit) ? item.reps : null, done: item.done === true && validAmount(item.reps, unit),
  }));
}
function safeHistory(value: unknown): SavedSession[] {
  if (!Array.isArray(value)) return [];
  return value.filter(isRecord).filter(item =>
    typeof item.id === "string" && typeof item.date === "string" && !Number.isNaN(Date.parse(item.date)) &&
    typeof item.title === "string" && ACTIVITIES.includes(item.activity as Activity) &&
    bounded(item.sets, 0, 1000) !== null && bounded(item.movements, 0, 100) !== null,
  ).slice(0, 100).map(item => {
    const entries: Record<string, SetEntry[]> = {};
    if (isRecord(item.entries)) Object.entries(item.entries).slice(0, 30).forEach(([key, list]) => { const unit = isRecord(item.units) && ["reps", "seconds", "minutes"].includes(String(item.units[key])) ? item.units[key] as ExerciseUnit : "reps"; entries[key.slice(0, 120)] = safeEntries(list, unit); });
    const names: Record<string, LocalText> = {};
    if (isRecord(item.exerciseNames)) Object.entries(item.exerciseNames).forEach(([key, name]) => { if (isText(name)) names[key] = name; });
    const units: Record<string, ExerciseUnit> = {};
    if (isRecord(item.units)) Object.entries(item.units).forEach(([key, unit]) => { if (["reps", "seconds", "minutes"].includes(String(unit))) units[key] = unit as ExerciseUnit; });
    return { id: String(item.id).slice(0, 150), date: String(item.date), title: String(item.title).slice(0, 200),
      ...(isText(item.titleText) ? { titleText: item.titleText } : {}), activity: item.activity as Activity,
      sets: Number(item.sets), movements: Number(item.movements), entries, exerciseNames: names, units };
  });
}
function safeDrafts(value: unknown): Drafts {
  if (!isRecord(value)) return {};
  const result: Drafts = {};
  Object.entries(value).slice(0, 100).forEach(([key, list]) => {
    if (!Array.isArray(list)) return;
    const slots = list.filter(isRecord).filter(slot => typeof slot.exerciseId === "string" && Boolean(EXERCISE_BY_ID[slot.exerciseId])).slice(0, 8).map((slot, index) => {
      const exercise = EXERCISE_BY_ID[String(slot.exerciseId)];
      const sets = Math.round(bounded(slot.sets, 1, 6) ?? exercise.sets);
      const reps = validAmount(slot.reps, exercise.unit) ? slot.reps : exercise.reps;
      const saved = safeEntries(slot.entries, exercise.unit);
      return { slotId: typeof slot.slotId === "string" ? slot.slotId.slice(0, 120) : `${exercise.id}-${index}`, exerciseId: exercise.id,
        sets, reps, unit: exercise.unit, restSeconds: bounded(slot.restSeconds, 15, 600) ?? 90,
        entries: Array.from({ length: sets }, (_, n) => saved[n] ?? { kg: null, reps, done: false }) };
    });
    if (slots.length) result[key.slice(0, 150)] = slots;
  });
  return result;
}
function safeAnswers(value: unknown): PlannerAnswers {
  if (!isRecord(value)) return {};
  const result: PlannerAnswers = {};
  if (ACTIVITIES.includes(value.activity as Activity)) result.activity = value.activity as Activity;
  if (SPLITS.some(item => item.id === value.split)) result.split = value.split as SplitId;
  if (["build-muscle", "lose-fat", "general-fitness"].includes(String(value.goal))) result.goal = value.goal as PlannerAnswers["goal"];
  if (["beginner", "some-experience"].includes(String(value.experience))) result.experience = value.experience as PlannerAnswers["experience"];
  for (const key of ["days", "minutes", "weightKg", "age"] as const) if (isNumber(value[key])) result[key] = value[key];
  if (Array.isArray(value.equipment)) result.equipment = value.equipment.filter(id => EQUIPMENT.some(item => item.id === id)) as EquipmentId[];
  if (Array.isArray(value.singleMuscles)) result.singleMuscles = value.singleMuscles.filter(id => MUSCLE_GROUPS.some(item => item.id === id)) as MuscleGroupId[];
  if (typeof value.needsAdaptation === "boolean") result.needsAdaptation = value.needsAdaptation;
  return result;
}
function newSlots(routine: RoutineTemplate | PlanSession): DraftSlot[] {
  const prescriptions: ExercisePrescription[] = "exercises" in routine ? routine.exercises : routine.exerciseIds.map(id => {
    const exercise = EXERCISE_BY_ID[id];
    return { exerciseId: id, sets: exercise.sets, reps: exercise.reps, unit: exercise.unit, restSeconds: exercise.unit === "reps" ? 90 : 30 };
  });
  return prescriptions.filter(item => EXERCISE_BY_ID[item.exerciseId]).map((item, index) => ({ ...item,
    slotId: `${item.exerciseId}-${index}`, entries: Array.from({ length: item.sets }, () => ({ kg: null, reps: item.reps, done: false })),
  }));
}
function Dialog({ title, children, onClose, wide = false }: { title: string; children: ReactNode; onClose: () => void; wide?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { c } = useLanguage();
  useEffect(() => { const element = ref.current; element?.showModal(); return () => { element?.close(); }; }, []);
  return <dialog ref={ref} className={`gb-dialog ${wide ? "gb-demo-dialog" : "gb-guide-dialog"}`} onCancel={event => { event.preventDefault(); onClose(); }} aria-label={title}>
    <div className="gb-dialog-head"><h2>{title}</h2><button type="button" className="gb-icon-button" onClick={onClose} aria-label={c("Close", "बंद करें", "Band karo")}>×</button></div>{children}
  </dialog>;
}
function Tick() { return <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m5 12 4 4L19 6"/></svg>; }

function ExerciseGuide({ exercise, onDemo }: { exercise: Exercise; onDemo: (exercise: Exercise) => void }) {
    const { c, t } = useLanguage();
    return <div className="gb-exercise-guide">
      <div className="gb-muscle-lines"><p><span className="gb-dot gb-dot-primary"/><strong>{c("Main", "मुख्य", "Main")}</strong> {exercise.primary.map(t).join(" · ")}</p>{exercise.secondary.length > 0 && <p><span className="gb-dot gb-dot-secondary"/><strong>{c("Also helps", "सहायक", "Help bhi karte hain")}</strong> {exercise.secondary.map(t).join(" · ")}</p>}</div>
      <p className="gb-target-note">{t(exercise.targetNote)}</p>
      <h4>{c("Three steps to start", "शुरू करने के तीन चरण", "Start karne ke 3 steps")}</h4>
      <ol className="gb-instructions">{exercise.instructions.map((step, index) => <li key={index}><span>{index + 1}</span><p>{t(step)}</p></li>)}</ol>
      <details className="gb-mistakes"><summary>{c("Common mistakes to avoid", "इन गलतियों से बचें", "In mistakes se bacho")}</summary><ul>{exercise.mistakes.map((mistake, index) => <li key={index}>{t(mistake)}</li>)}</ul></details>
      {exercise.demo ? <button type="button" className="gb-button gb-demo-button" onClick={() => onDemo(exercise)}><span aria-hidden="true">◈</span>{c("Watch the movement in 3D", "व्यायाम 3D में देखें", "Movement 3D mein dekho")}<span aria-hidden="true">↗</span></button>
        : <p className="gb-media-note">{c("Follow the written steps. A reviewed video for this exercise has not been added yet.", "लिखे चरण देखें। इस व्यायाम का जाँचा हुआ वीडियो अभी नहीं जोड़ा गया है।", "Written steps follow karo. Is exercise ka reviewed video abhi add nahi hua.")}</p>}
    </div>;
  }

export default function TrainPage() {
  const { c, t, language } = useLanguage();
  const [activity, setActivity] = useState<Activity>("Gym");
  const [split, setSplit] = useState<SplitId>("paired");
  const [routineId, setRoutineId] = useState("paired-chest-triceps");
  const [equipment, setEquipment] = useState<EquipmentId[]>([...GYM_EQUIPMENT]);
  const [drafts, setDrafts] = useState<Drafts>({});
  const [history, setHistory] = useState<SavedSession[]>([]);
  const [tab, setTab] = useState<Tab>("workout");
  const [expanded, setExpanded] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [storageIssue, setStorageIssue] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [removedSlot, setRemovedSlot] = useState<{ routineId: string; slot: DraftSlot; index: number } | null>(null);
  const [plannerOpen, setPlannerOpen] = useState(false);
  const [rawAnswers, setRawAnswers] = useState<PlannerAnswers | undefined>();
  const [plan, setPlan] = useState<GeneratedPlan | null>(null);
  const [usingPlan, setUsingPlan] = useState(false);
  const [selectedDay, setSelectedDay] = useState(1);
  const [libraryGroup, setLibraryGroup] = useState<MuscleGroupId | "all">("all");
  const [search, setSearch] = useState("");
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [guideId, setGuideId] = useState<string | null>(null);
  const [demoId, setDemoId] = useState<string | null>(null);
  const [swap, setSwap] = useState<{ exerciseId: string; slotId?: string } | null>(null);
  const [timerSeconds, setTimerSeconds] = useState(90);
  const [timerRunning, setTimerRunning] = useState(false);
  const [timerFinished, setTimerFinished] = useState(false);
  const deadline = useRef(0);

  const templates = useMemo(() => getRoutineTemplates(activity, split), [activity, split]);
  const routine = usingPlan && plan
    ? plan.sessions.find(item => item.day === selectedDay) ?? null
    : templates.find(item => item.id === routineId) ?? templates[0];
  const slots = useMemo(() => routine ? drafts[routine.id] ?? newSlots(routine) : [], [drafts, routine]);
  const totalSets = slots.reduce((sum, slot) => sum + slot.entries.length, 0);
  const completedSets = slots.reduce((sum, slot) => sum + slot.entries.filter(entry => entry.done && validEntry(entry, slot.unit)).length, 0);
  const isRestDay = usingPlan && plan && plan.sessions.length > 0 && !routine;
  const baseRoutine = routine ? templates.find(item => item.id === routine.id.replace(/^generated-/, "").replace(/-\d+$/, "")) ?? routine : null;
  const scopeGroups = useMemo(() => activity !== "Gym" || split === "full-body"
    ? MUSCLE_GROUPS.map(item => item.id)
    : [...new Set((baseRoutine?.exerciseIds ?? []).flatMap(id => EXERCISE_BY_ID[id]?.groups ?? []))], [activity, split, baseRoutine]);
  const library = EXERCISES.filter(exercise => exercise.activities.includes(activity) &&
    (activity !== "Gym" || !scopeGroups.length || exercise.groups.some(group => scopeGroups.includes(group))) &&
    (libraryGroup === "all" || exercise.groups.includes(libraryGroup)) &&
    (!onlyAvailable || hasEquipment(exercise, equipment)) &&
    (!search.trim() || [...Object.values(exercise.name), ...exercise.primary.flatMap(Object.values)].join(" ").toLowerCase().includes(search.trim().toLowerCase())));
  const dayNames = [c("Mon", "सोम", "Mon"), c("Tue", "मंगल", "Tue"), c("Wed", "बुध", "Wed"), c("Thu", "गुरु", "Thu"), c("Fri", "शुक्र", "Fri"), c("Sat", "शनि", "Sat"), c("Sun", "रवि", "Sun")];

  useEffect(() => {
    let storedPlan: GeneratedPlan | null = null;
    let nextActivity: Activity = "Gym";
    let nextSplit: SplitId = "paired";
    try {
      const read = (key: string): unknown => { const value = localStorage.getItem(key); if (!value) return null; try { return JSON.parse(value); } catch { return null; } };
      const current = safeHistory(read(HISTORY_KEY));
      const legacy = safeHistory(read("gymbuzz-sessions-v2"));
      setHistory([...current, ...legacy.filter(item => !current.some(saved => saved.id === item.id))].slice(0, 100));
      setDrafts(safeDrafts(read(DRAFT_KEY)));
      const answers = read(PLAN_KEY);
      if (isRecord(answers)) {
        const clean = safeAnswers(answers); storedPlan = generatePlan(clean);
        setRawAnswers(clean); setPlan(storedPlan);
      }
      const preferences = read(PREF_KEY);
      if (isRecord(preferences)) {
        if (ACTIVITIES.includes(preferences.activity as Activity)) nextActivity = preferences.activity as Activity;
        if (SPLITS.some(item => item.id === preferences.split)) nextSplit = preferences.split as SplitId;
        if (typeof preferences.routineId === "string") setRoutineId(preferences.routineId);
        if (Array.isArray(preferences.equipment)) setEquipment(preferences.equipment.filter(id => EQUIPMENT.some(item => item.id === id)) as EquipmentId[]);
        if (preferences.usingPlan === true && storedPlan) { setUsingPlan(true); nextActivity = storedPlan.answers.activity; nextSplit = storedPlan.answers.split; }
        if (bounded(preferences.selectedDay, 1, 7) !== null) setSelectedDay(Number(preferences.selectedDay));
      } else {
        const legacyPreference = read("gymbuzz-plan-v2");
        if (isRecord(legacyPreference)) nextActivity = ACTIVITIES.find(item => item.toLowerCase() === String(legacyPreference.activity ?? legacyPreference.place ?? "").toLowerCase()) ?? "Gym";
        setEquipment(nextActivity === "Gym" ? [...GYM_EQUIPMENT] : []);
      }
    } catch { setStorageIssue(true); }
    const params = new URLSearchParams(window.location.search);
    const requested = ACTIVITIES.find(item => item.toLowerCase() === (params.get("activity") ?? "").toLowerCase());
    if (requested && requested !== nextActivity) {
      setEquipment(requested === "Gym" ? [...GYM_EQUIPMENT] : []);
      nextActivity = requested; setUsingPlan(false); setRoutineId(getRoutineTemplates(requested, nextSplit)[0].id);
    }
    if (params.get("planner") === "1") setPlannerOpen(true);
    setActivity(nextActivity); setSplit(nextSplit); setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(drafts)); } catch { setStorageIssue(true); }
  }, [drafts, ready]);
  useEffect(() => {
    if (!ready) return;
    try { localStorage.setItem(PREF_KEY, JSON.stringify({ activity, split, routineId, equipment, usingPlan, selectedDay })); } catch { setStorageIssue(true); }
  }, [activity, split, routineId, equipment, usingPlan, selectedDay, ready]);
  useEffect(() => {
    if (!timerRunning) return;
    const interval = window.setInterval(() => {
      const seconds = Math.max(0, Math.ceil((deadline.current - Date.now()) / 1000));
      setTimerSeconds(seconds);
      if (!seconds) { setTimerRunning(false); setTimerFinished(true); }
    }, 250);
    return () => window.clearInterval(interval);
  }, [timerRunning]);

  function chooseActivity(next: Activity) {
    setActivity(next); setUsingPlan(false); if (next !== activity) setEquipment(next === "Gym" ? [...GYM_EQUIPMENT] : []);
    setRoutineId(getRoutineTemplates(next, split)[0].id); setTab("workout"); setExpanded(null); setLibraryGroup("all"); setNotice(null);
  }
  function chooseSplit(next: SplitId) {
    setSplit(next); setUsingPlan(false); setRoutineId(getRoutineTemplates(activity, next)[0].id);
    setExpanded(null); setLibraryGroup("all"); setTab("workout"); setNotice(null);
  }
  function chooseRoutine(id: string) { setRoutineId(id); setUsingPlan(false); setExpanded(null); setLibraryGroup("all"); setTab("workout"); setNotice(null); }
  function startTimer(seconds = timerSeconds) {
    const duration = seconds > 0 ? seconds : 90;
    setTimerSeconds(duration); deadline.current = Date.now() + duration * 1000; setTimerRunning(true); setTimerFinished(false);
  }
  function changeEntry(slotId: string, index: number, update: Partial<SetEntry>) {
    if (!routine) return;
    setDrafts(previous => ({ ...previous, [routine.id]: (previous[routine.id] ?? slots).map(slot => slot.slotId !== slotId ? slot : {
      ...slot, entries: slot.entries.map((entry, n) => n === index ? { ...entry, ...update } : entry),
    }) })); setNotice(null);
  }
  function toggleDone(slot: DraftSlot, index: number) {
    const entry = slot.entries[index];
    if (!entry.done && !validEntry(entry, slot.unit)) {
      setNotice({ kind: "warning", text: text(`Enter a whole number from 1 to ${unitMaximum(slot.unit)} for the reps or time completed.`, `दोहराव या समय के लिए 1 से ${unitMaximum(slot.unit)} तक पूरी संख्या भरें।`, `Completed reps ya time ke liye 1 se ${unitMaximum(slot.unit)} tak whole number bharo.`) }); return;
    }
    changeEntry(slot.slotId, index, { done: !entry.done });
    if (!entry.done) startTimer(slot.restSeconds);
  }
  function swapExercise(slotId: string, exercise: Exercise) {
    if (!routine) return;
    setDrafts(previous => ({ ...previous, [routine.id]: (previous[routine.id] ?? slots).map(slot => {
      if (slot.slotId !== slotId) return slot;
      const sets = slot.unit === exercise.unit ? slot.sets : exercise.sets;
      return { ...slot, exerciseId: exercise.id, sets, reps: exercise.reps, unit: exercise.unit,
        restSeconds: exercise.unit === "reps" ? 90 : 30,
        entries: Array.from({ length: sets }, () => ({ kg: null, reps: exercise.reps, done: false })),
      };
    }) }));
    setSwap(null); setExpanded(slotId);
    setNotice({ kind: "success", text: text("Exercise changed. Only this exercise’s weight and completed sets were reset.", "व्यायाम बदला। केवल इसी व्यायाम का वजन और पूरे सेट साफ़ किए गए।", "Exercise change ho gayi. Sirf is exercise ka weight aur completed sets reset hue.") });
  }
  function addExercise(exercise: Exercise) {
    if (!routine || slots.length >= 8 || slots.some(slot => slot.exerciseId === exercise.id) || !hasEquipment(exercise, equipment)) return;
    const slotId = `${exercise.id}-${Date.now()}`;
    const slot: DraftSlot = { slotId, exerciseId: exercise.id, sets: exercise.sets, reps: exercise.reps, unit: exercise.unit,
      restSeconds: exercise.unit === "reps" ? 90 : 30, entries: Array.from({ length: exercise.sets }, () => ({ kg: null, reps: exercise.reps, done: false })) };
    setDrafts(previous => ({ ...previous, [routine.id]: [...(previous[routine.id] ?? slots), slot] }));
    setGuideId(null); setTab("workout"); setExpanded(slotId);
    setNotice({ kind: "success", text: text("Added to this session. More is not always better—keep the session manageable.", "सत्र में जोड़ा गया। ज़्यादा हमेशा बेहतर नहीं; सत्र सहज रखें।", "Session mein add ho gayi. Zyada hamesha better nahi—workout manageable rakho.") });
  }
  function changeAmount(slot: DraftSlot, index: number, raw: string) {
    const parsed = raw === "" ? null : Number(raw);
    const amount = validAmount(parsed, slot.unit) ? parsed : null;
    changeEntry(slot.slotId, index, { reps: amount, done: false });
    if (raw !== "" && amount === null) setNotice({ kind: "warning", text: text(`Use a whole number from 1 to ${unitMaximum(slot.unit)}. You can leave it blank until you finish.`, `1 से ${unitMaximum(slot.unit)} तक पूरी संख्या भरें। पूरा होने तक खाली छोड़ सकते हैं।`, `1 se ${unitMaximum(slot.unit)} tak whole number use karo. Complete hone tak blank chhod sakte ho.`) });
  }
  function removeExercise(slotId: string) {
    if (!routine || slots.length <= 1) return;
    const index = slots.findIndex(slot => slot.slotId === slotId);
    if (index < 0) return;
    setRemovedSlot({ routineId: routine.id, slot: slots[index], index });
    setDrafts(previous => ({ ...previous, [routine.id]: (previous[routine.id] ?? slots).filter(slot => slot.slotId !== slotId) }));
    setExpanded(null);
    setNotice({ kind: "success", text: text("Exercise removed. Your other logged sets are unchanged.", "व्यायाम हटाया गया। बाकी लिखे हुए सेट वैसे ही हैं।", "Exercise remove ho gayi. Baaki logged sets same hain.") });
  }
  function undoRemove() {
    if (!routine || !removedSlot || removedSlot.routineId !== routine.id || slots.length >= 8 || slots.some(slot => slot.exerciseId === removedSlot.slot.exerciseId)) return;
    const restored = [...slots]; restored.splice(Math.min(removedSlot.index, restored.length), 0, removedSlot.slot);
    setDrafts(previous => ({ ...previous, [routine.id]: restored })); setExpanded(removedSlot.slot.slotId); setRemovedSlot(null);
    setNotice({ kind: "success", text: text("Exercise restored with its logged sets.", "व्यायाम अपने लिखे सेटों के साथ वापस आया।", "Exercise apne logged sets ke saath restore ho gayi.") });
  }
  function editEquipment() {
    if (usingPlan && !slots.length) { setPlannerOpen(true); return; }
    const panel = document.querySelector<HTMLDetailsElement>(".gb-equipment-panel");
    if (panel) { panel.open = true; panel.scrollIntoView({ block: "center" }); panel.querySelector<HTMLElement>("summary")?.focus(); }
  }
  function saveSession() {
    if (!routine || !completedSets) return;
    if (slots.some(slot => slot.entries.some(entry => entry.done && !validEntry(entry, slot.unit)))) {
      setNotice({ kind: "warning", text: text("Check the completed sets: reps and time must be whole numbers within the field limits.", "पूरे सेट जाँचें: दोहराव और समय तय सीमा में पूरी संख्या होने चाहिए।", "Completed sets check karo: reps aur time field limits mein whole numbers hone chahiye.") }); return;
    }
    const entries: Record<string, SetEntry[]> = {};
    const names: Record<string, LocalText> = {};
    const units: Record<string, ExerciseUnit> = {};
    slots.forEach(slot => {
      const completed = slot.entries.filter(entry => entry.done);
      if (completed.length) { entries[slot.exerciseId] = completed; names[slot.exerciseId] = EXERCISE_BY_ID[slot.exerciseId].name; units[slot.exerciseId] = slot.unit; }
    });
    const session: SavedSession = { id: `session-${Date.now()}`, date: new Date().toISOString(), title: routine.title.en, titleText: routine.title,
      activity, sets: completedSets, movements: Object.keys(entries).length, entries, exerciseNames: names, units };
    const updated = [session, ...history].slice(0, 100);
    let persisted = false;
    try { localStorage.setItem(HISTORY_KEY, JSON.stringify(updated)); persisted = true; } catch { setStorageIssue(true); }
    setHistory(updated); setRemovedSlot(null);
    setDrafts(previous => ({ ...previous, [routine.id]: slots.map(slot => ({ ...slot, entries: slot.entries.map(entry => ({ ...entry, done: false })) })) }));
    setTimerRunning(false); setTimerFinished(false); setTab("history");
    setNotice({ kind: persisted ? "success" : "warning", text: persisted
      ? text("Completed work saved on this device. Your next session starts unchecked.", "पूरा काम इस डिवाइस पर सहेजा गया। अगला सत्र बिना चेक किए शुरू होगा।", "Completed workout is device par save ho gaya. Next session unchecked start hoga.")
      : text("Recorded for this visit only. Browser storage failed; this session may disappear after refresh.", "केवल इस विज़िट के लिए रखा गया। ब्राउज़र में सेव नहीं हुआ; रीफ़्रेश पर मिट सकता है।", "Sirf is visit ke liye record hua. Browser save fail hua; refresh par session jaa sakta hai.") });
  }
  function receivePlan(next: GeneratedPlan, answers: PlannerAnswers) {
    setRemovedSlot(null); setPlan(next); setRawAnswers(answers); setUsingPlan(true); setActivity(next.answers.activity); setSplit(next.answers.split);
    setEquipment([...next.answers.equipment]); setSelectedDay(next.sessions.find(session => session.exercises.length)?.day ?? 1);
    setDrafts(previous => Object.fromEntries(Object.entries(previous).filter(([key]) => !key.startsWith("generated-"))));
    setExpanded(null); setLibraryGroup("all"); setTab(next.blocked ? "library" : "workout"); setNotice(null);
    try { localStorage.setItem(PLAN_KEY, JSON.stringify(answers)); } catch { setStorageIssue(true); }
  }
  function equipmentNames(exercise: Exercise) { return exercise.equipment.length ? exercise.equipment.map(id => t(EQUIPMENT.find(item => item.id === id)!.label)).join(" · ") : c("No equipment", "बिना उपकरण", "No equipment"); }
  function unitLabel(unit: ExerciseUnit) { return unit === "seconds" ? c("seconds", "सेकंड", "seconds") : unit === "minutes" ? c("minutes", "मिनट", "minutes") : c("reps", "दोहराव", "reps"); }
  function openDemo(exercise: Exercise) { if (exercise.demo) { setGuideId(null); setDemoId(exercise.id); } }


  return <div className="gb-training">
    <a className="gb-skip" href="#training-workspace">{c("Skip to workout", "कसरत पर जाएँ", "Workout par jao")}</a>
    <header className="gb-train-header">
      <a href="/" className="gb-brand" aria-label="GymBuzz home">gymbuzz<span aria-hidden="true">.</span></a>
      <nav aria-label={c("Main navigation", "मुख्य नेविगेशन", "Main navigation")}><a href="/">{c("Discover", "जानें", "Discover")}</a><a href="/train/" aria-current="page">{c("Train", "कसरत", "Train")}</a><a href="/nutrition/">{c("Eat", "पोषण", "Eat")}</a></nav>
      <LanguageSwitcher compact/>
    </header>
    <main className="gb-train-main">
      <section className="gb-train-intro">
        <div><p className="gb-eyebrow">{c("YOUR EVERYDAY TRAINING SPACE", "आपकी रोज़ की कसरत", "TUMHARI EVERYDAY TRAINING SPACE")}</p><h1>{c("A good place to ", "शुरुआत का ", "Yahin se ")}<em>{c("start.", "सही रास्ता।", "start karo.")}</em></h1><p className="gb-intro-copy">{c("Pick a workout. Learn each movement. Go at your pace.", "कसरत चुनें। हर व्यायाम सीखें। अपनी गति से आगे बढ़ें।", "Workout chuno. Har movement samjho. Apni pace par karo.")}</p></div>
        <div className="gb-intro-action"><button type="button" className="gb-button gb-button-primary" onClick={() => setPlannerOpen(true)}>{c("Build my workout", "मेरी कसरत बनाएँ", "Mera workout banao")} <span aria-hidden="true">↗</span></button><span>{c("A few optional questions. No sign-up.", "कुछ वैकल्पिक सवाल। साइन-अप नहीं।", "Kuch optional sawaal. Sign-up nahi.")}</span></div>
      </section>
      <details className="gb-starter-help"><summary><span className="gb-help-symbol" aria-hidden="true">?</span><strong>{c("New to working out? Start here.", "कसरत में नए हैं? यहाँ से शुरू करें।", "Workout mein naye ho? Yahan dekho.")}</strong><span className="gb-help-chevron" aria-hidden="true">+</span></summary><div className="gb-terms"><p><strong>{c("1 rep", "1 दोहराव", "1 rep")}</strong>{c("One complete movement. Up and down is one rep.", "व्यायाम की एक पूरी गति। ऊपर और नीचे आना एक दोहराव।", "Movement ek baar complete karna. Up aur down = 1 rep.")}</p><p><strong>{c("1 set", "1 सेट", "1 set")}</strong>{c("A group of reps before a break. 2 × 10 means two sets of ten.", "आराम से पहले कुछ दोहराव। 2 × 10 यानी दस-दस के दो सेट।", "Break se pehle reps ka group. 2 × 10 = 10 reps ke 2 sets.")}</p><p><strong>{c("Rest", "आराम", "Rest")}</strong>{c("Recover between sets. Start light and keep a few comfortable reps in reserve.", "सेटों के बीच आराम करें। हल्के से शुरू करें और कुछ दोहराव की ताकत बाकी रखें।", "Sets ke beech recover karo. Light start, kuch comfortable reps baaki rakho.")}</p></div></details>

      <div className="gb-activity-tabs" role="group" aria-label={c("Choose activity", "गतिविधि चुनें", "Activity chuno")}>{ACTIVITIES.map((item, index) => <button type="button" key={item} aria-pressed={activity === item} className={activity === item ? "is-active" : ""} onClick={() => chooseActivity(item)}><span aria-hidden="true">0{index + 1}</span>{t(ACTIVITY_LABELS[item])}</button>)}</div>

      {activity === "Gym" && <section className="gb-split-section" aria-labelledby="split-heading"><div className="gb-section-label"><h2 id="split-heading">{c("How do you like to train?", "आप कैसे कसरत करना चाहेंगे?", "Kaise train karna pasand hai?")}</h2><p>{c("A split is simply how you organise your workout days.", "स्प्लिट यानी अलग दिनों में कसरत बाँटने का तरीका।", "Split matlab workout days ko baantne ka tareeka.")}</p></div><div className="gb-split-grid">{SPLITS.map((item, index) => <button type="button" key={item.id} aria-pressed={split === item.id} className={`gb-split-card ${split === item.id ? "is-selected" : ""}`} onClick={() => chooseSplit(item.id)}><span className="gb-split-number">0{index + 1}</span><strong>{t(item.title)}</strong><small>{t(item.description)}</small><span className="gb-split-check" aria-hidden="true">{split === item.id ? "✓" : "↗"}</span></button>)}</div></section>}

      {plan && <section className={`gb-week-plan ${plan.blocked ? "is-blocked" : ""}`} aria-labelledby="week-heading"><div className="gb-week-heading"><div><span className="gb-eyebrow">{c("YOUR STARTER PLAN", "आपकी शुरुआती योजना", "TUMHARA STARTER PLAN")}</span><h2 id="week-heading">{plan.blocked ? c("Let’s choose the right support.", "सही मार्गदर्शन चुनें।", "Sahi guidance se start karte hain.") : c("Your week, made simple.", "आपका हफ़्ता, आसान।", "Tumhara week, simple.")}</h2></div><button type="button" className="gb-text-button" onClick={() => setPlannerOpen(true)}>{c("Edit answers", "जवाब बदलें", "Answers badlo")} ↗</button></div>
        {plan.sessions.length > 0 && <div className="gb-week-grid">{dayNames.map((day, index) => { const session = plan.sessions.find(item => item.day === index + 1); return <button type="button" key={day} className={`gb-day ${usingPlan && selectedDay === index + 1 ? "is-selected" : ""} ${!session ? "is-rest" : !session.exercises.length ? "is-unavailable" : ""}`} aria-pressed={usingPlan && selectedDay === index + 1} onClick={() => { setUsingPlan(true); setSelectedDay(index + 1); setActivity(plan.answers.activity); setSplit(plan.answers.split); if (activity !== plan.answers.activity) setEquipment([...plan.answers.equipment]); setTab("workout"); setExpanded(null); setLibraryGroup("all"); }}><span>{day}</span><strong>{session ? t(session.title) : c("Rest / easy walk", "आराम / हल्की चाल", "Rest / easy walk")}</strong>{session && <small>{session.exercises.length ? `${session.durationMin} ${c("min", "मिनट", "min")}` : c("Equipment needed", "उपकरण चाहिए", "Equipment chahiye")}</small>}</button>; })}</div>}
        <details className="gb-plan-notes" open={plan.blocked}><summary>{c("How this plan was made", "यह योजना कैसे बनी", "Yeh plan kaise bana")} <span>({plan.assumptions.length + plan.notes.length})</span></summary><ul>{[...plan.assumptions, ...plan.notes].map((item, index) => <li key={index}>{t(item)}</li>)}</ul></details>
      </section>}

      {storageIssue && <p className="gb-storage-warning" role="status">{c("Browser storage is unavailable or full. Changes work for this visit, but may not survive a refresh.", "ब्राउज़र स्टोरेज उपलब्ध नहीं या भर गया है। बदलाव इस विज़िट में काम करेंगे, पर रीफ़्रेश पर मिट सकते हैं।", "Browser storage unavailable ya full hai. Changes is visit mein kaam karenge, refresh par jaa sakte hain.")}</p>}
      <div className="gb-training-workspace" id="training-workspace">
        <aside className="gb-routine-sidebar">
          <div className="gb-sidebar-title"><span className="gb-eyebrow">{c("CHOOSE TODAY’S SESSION", "आज का सत्र चुनें", "AAJ KA SESSION CHUNO")}</span><h2>{c("One day at a time.", "एक दिन, एक कदम।", "Ek din, ek step.")}</h2></div>
          <div className="gb-routine-list">{templates.map((item, index) => <button type="button" key={item.id} className={`gb-routine-card ${!usingPlan && routine?.id === item.id ? "is-selected" : ""}`} aria-pressed={!usingPlan && routine?.id === item.id} onClick={() => chooseRoutine(item.id)}><span className="gb-routine-index">{String(index + 1).padStart(2, "0")}</span><div><strong>{t(item.title)}</strong><small>{t(item.focus)}</small><span>{item.durationMin} {c("min · starter session", "मिनट · शुरुआती सत्र", "min · starter session")}</span></div><span className="gb-routine-arrow" aria-hidden="true">{!usingPlan && routine?.id === item.id ? "✓" : "↗"}</span></button>)}</div>
          <details className="gb-equipment-panel"><summary><span><strong>{c("Your equipment", "आपके उपकरण", "Tumhara equipment")}</strong><small>{equipment.length} {c("selected", "चुने गए", "selected")}</small></span><span aria-hidden="true">＋</span></summary><p>{c("Missing a machine? Untick it, then choose an alternative on the exercise card.", "मशीन नहीं है? उसे हटाएँ, फिर व्यायाम का विकल्प चुनें।", "Machine nahi hai? Untick karo, phir exercise par alternative chuno.")}</p><div className="gb-equipment-actions"><button type="button" className="gb-text-button" onClick={() => setEquipment([])}>{c("No equipment", "बिना उपकरण", "No equipment")}</button><button type="button" className="gb-text-button" onClick={() => setEquipment([...GYM_EQUIPMENT])}>{c("Typical gym", "सामान्य जिम", "Typical gym")}</button></div><div className="gb-equipment-checks">{EQUIPMENT.map(item => <label className="gb-checkbox" key={item.id}><input type="checkbox" checked={equipment.includes(item.id)} onChange={event => setEquipment(previous => event.target.checked ? [...previous, item.id] : previous.filter(id => id !== item.id))}/><span>{t(item.label)}</span></label>)}</div></details>
          <p className="gb-sidebar-note">{c("Start with a few movements. The library gives you options—not a checklist to finish in one day.", "कुछ व्यायामों से शुरू करें। लाइब्रेरी विकल्प देती है; सब एक दिन में नहीं करने हैं।", "Kuch movements se start karo. Library choices deti hai—sab ek din mein nahi karne.")}</p>
        </aside>

        <section className="gb-session-panel" aria-label={c("Workout workspace", "कसरत की जगह", "Workout workspace")}>
          <div className="gb-workspace-tabs" role="group" aria-label={c("Workout views", "कसरत के दृश्य", "Workout views")}>{([
            ["workout", c("Today’s workout", "आज की कसरत", "Aaj ka workout")], ["library", c("All exercises", "सभी व्यायाम", "Saari exercises")], ["history", c("History", "पिछले सत्र", "History")],
          ] as [Tab, string][]).map(([value, label]) => <button type="button" key={value} className={tab === value ? "is-active" : ""} aria-pressed={tab === value} onClick={() => setTab(value)}>{label}{value === "history" && <span>{history.length}</span>}</button>)}</div>
          {notice && <div className={`gb-notice ${notice.kind === "warning" ? "is-warning" : ""}`} role="status"><p>{t(notice.text)}</p>{removedSlot && routine?.id === removedSlot.routineId && <button type="button" className="gb-text-button" disabled={slots.length >= 8 || slots.some(slot => slot.exerciseId === removedSlot.slot.exerciseId)} onClick={undoRemove}>{c("Undo removal", "वापस लाएँ", "Remove undo karo")} ↶</button>}</div>}

          {tab === "workout" && <>
            {isRestDay ? <div className="gb-empty-state"><span className="gb-empty-symbol" aria-hidden="true">☀</span><h2>{c("Recovery is part of the plan.", "आराम भी योजना का हिस्सा है।", "Recovery bhi plan ka part hai.")}</h2><p>{c("Take an easy day. A comfortable walk or rest is enough. Choose another day above to see that workout.", "आज हल्का दिन रखें। आराम या सहज चाल काफ़ी है। ऊपर दूसरा दिन चुनकर कसरत देखें।", "Aaj easy day rakho. Comfortable walk ya rest enough hai. Workout dekhne ke liye upar doosra din chuno.")}</p></div>
              : !routine || (usingPlan && plan?.blocked && !plan.sessions.length) ? <div className="gb-empty-state"><h2>{c("Let’s find a suitable starting point.", "सही शुरुआत ढूँढें।", "Suitable start dhoondhte hain.")}</h2><p>{c("Review your plan notes or explore the exercise library. You can change your answers at any time.", "योजना के नोट पढ़ें या व्यायाम लाइब्रेरी देखें। जवाब कभी भी बदल सकते हैं।", "Plan notes dekho ya exercise library explore karo. Answers kabhi bhi badal sakte ho.")}</p><button type="button" className="gb-button" onClick={() => setPlannerOpen(true)}>{c("Edit my answers", "जवाब बदलें", "Answers badlo")}</button></div>
              : <>
                <div className="gb-session-heading"><div><p className="gb-eyebrow">{usingPlan ? c("YOUR GENERATED STARTER", "आपकी बनाई शुरुआती योजना", "TUMHARA GENERATED STARTER") : c("A BEGINNER STARTING POINT", "शुरुआती लोगों के लिए", "BEGINNER STARTING POINT")}</p><h2>{t(routine.title)}</h2><p>{t(routine.focus)}</p></div><div className="gb-session-stats"><strong>{routine.durationMin} <span>{c("min", "मिनट", "min")}</span></strong><span>{slots.length} {c("exercises", "व्यायाम", "exercises")}</span></div></div>
                <p className="gb-session-note">{t(routine.note)}</p>
                <div className="gb-session-progress"><span>{completedSets}/{totalSets} {c("sets / blocks done", "सेट / चरण पूरे", "sets / blocks done")}</span><div role="progressbar" aria-label={c("Session completion", "सत्र की प्रगति", "Session progress")} aria-valuenow={completedSets} aria-valuemin={0} aria-valuemax={Math.max(totalSets, 1)}><i style={{ width: `${totalSets ? completedSets / totalSets * 100 : 0}%` }}/></div><strong>{totalSets ? Math.round(completedSets / totalSets * 100) : 0}%</strong></div>
                {!slots.length && <div className="gb-empty-state"><h3>{c("No suitable equipment match yet.", "उपकरणों के लिए सही विकल्प नहीं मिला।", "Suitable equipment match nahi mila.")}</h3><p>{c("Change equipment or edit your plan. We won’t substitute an unrelated movement.", "उपकरण या योजना बदलें। असंबंधित व्यायाम का विकल्प नहीं दिया जाएगा।", "Equipment ya plan badlo. Unrelated movement substitute nahi karenge.")}</p><div className="gb-empty-actions"><button type="button" className="gb-button" onClick={editEquipment}>{c("Change my equipment", "मेरे उपकरण बदलें", "Mera equipment badlo")}</button><button type="button" className="gb-text-button" onClick={() => setPlannerOpen(true)}>{c("Edit plan answers", "योजना के जवाब बदलें", "Plan answers badlo")} ↗</button></div></div>}
                <div className="gb-exercise-stack">{slots.map((slot, index) => {
                  const exercise = EXERCISE_BY_ID[slot.exerciseId]; const available = hasEquipment(exercise, equipment);
                  const open = expanded === slot.slotId || (expanded === null && index === 0);
                  return <article key={slot.slotId} className={`gb-exercise-card ${open ? "is-open" : ""}`}>
                    <button type="button" className="gb-exercise-top" aria-expanded={open} onClick={() => setExpanded(open ? "none" : slot.slotId)}><span className="gb-exercise-number">{String(index + 1).padStart(2, "0")}</span><span className="gb-exercise-heading"><strong>{t(exercise.name)}</strong><small>{slot.sets} {c("sets", "सेट", "sets")} × {slot.reps} {unitLabel(slot.unit)} · {equipmentNames(exercise)}</small></span><span className="gb-exercise-count">{slot.entries.filter(entry => entry.done).length}/{slot.entries.length}</span><span className="gb-chevron" aria-hidden="true">{open ? "−" : "+"}</span></button>
                    <div className="gb-exercise-quick"><span className={!available ? "gb-needs-equipment" : "gb-focus-label"}>{!available ? c("Equipment not selected", "उपकरण नहीं चुना गया", "Equipment selected nahi hai") : exercise.primary.map(t).join(" · ")}</span><button type="button" className="gb-text-button" onClick={() => setSwap({ exerciseId: exercise.id, slotId: slot.slotId })}>↔ {c("Choose an alternative", "दूसरा विकल्प चुनें", "Alternative chuno")}</button></div>
                    {open && <div className="gb-exercise-body"><ExerciseGuide exercise={exercise} onDemo={openDemo}/>
                      <div className="gb-log-heading"><h4>{c("Log what you complete", "पूरा किया काम लिखें", "Jo complete kiya, log karo")}</h4><span>{exercise.weighted ? c("Weight is optional", "वजन वैकल्पिक है", "Weight optional hai") : c("Bodyweight / time", "शरीर का वजन / समय", "Bodyweight / time")}</span></div>
                      <div className={`gb-set-table ${exercise.weighted ? "has-weight" : ""}`}>
                        <div className="gb-set-labels"><span>{c("Set", "सेट", "Set")}</span>{exercise.weighted && <span>{c("Weight (kg)", "वजन (किग्रा)", "Weight (kg)")}</span>}<span>{unitLabel(slot.unit)}</span><span>{c("Done", "पूरा", "Done")}</span></div>
                        {slot.entries.map((entry, n) => <div key={n} className={`gb-set-row ${entry.done ? "is-done" : ""}`}><span className="gb-set-number">{n + 1}</span>{exercise.weighted && <input type="number" inputMode="decimal" min="0" max="1000" step="0.5" value={entry.kg ?? ""} placeholder="—" aria-label={`${t(exercise.name)} · ${c("set", "सेट", "set")} ${n + 1} · ${c("weight in kilograms", "वजन किलोग्राम में", "weight kg mein")}`} onChange={event => changeEntry(slot.slotId, n, { kg: event.target.value === "" ? null : bounded(Number(event.target.value), 0, 1000), done: false })}/>}<input type="number" inputMode="numeric" min="1" max={unitMaximum(slot.unit)} step="1" value={entry.reps ?? ""} aria-label={`${t(exercise.name)} · ${c("set", "सेट", "set")} ${n + 1} · ${unitLabel(slot.unit)}`} onChange={event => changeAmount(slot, n, event.target.value)}/><button type="button" className="gb-done-button" aria-label={`${t(exercise.name)} · ${c("set", "सेट", "set")} ${n + 1} · ${entry.done ? c("mark incomplete", "अधूरा करें", "incomplete mark karo") : c("mark complete", "पूरा करें", "complete mark karo")}`} aria-pressed={entry.done} disabled={!available && !entry.done} onClick={() => toggleDone(slot, n)}>{entry.done ? <Tick/> : <span aria-hidden="true">○</span>}</button></div>)}
                      </div><p className="gb-log-help">{!available ? c("Select the equipment you have, or swap this exercise, before logging a completed set.", "सेट पूरा लिखने से पहले उपकरण चुनें या व्यायाम बदलें।", "Completed set log karne se pehle equipment select karo ya exercise swap karo.") : c("Tap Done after the set. A rest timer starts for you.", "सेट के बाद पूरा दबाएँ। आराम का टाइमर शुरू हो जाएगा।", "Set ke baad Done dabao. Rest timer start ho jayega.")}</p><div className="gb-remove-row"><button type="button" className="gb-text-button gb-remove-exercise" disabled={slots.length <= 1} onClick={() => removeExercise(slot.slotId)}>{c("Remove from this session", "इस सत्र से हटाएँ", "Is session se remove karo")}</button>{slots.length <= 1 && <small>{c("Keep at least one exercise in this session.", "सत्र में कम से कम एक व्यायाम रखें।", "Session mein kam se kam ek exercise rakho.")}</small>}</div>
                    </div>}
                  </article>;
                })}</div>
                <div className="gb-session-bottom"><div className="gb-rest-timer"><span className="gb-eyebrow">{c("REST TIMER", "आराम का टाइमर", "REST TIMER")}</span><strong className="gb-timer-digits" aria-label={`${timerSeconds} ${c("seconds remaining", "सेकंड बाकी", "seconds baaki")}`}>{String(Math.floor(timerSeconds / 60)).padStart(2, "0")}<span>:</span>{String(timerSeconds % 60).padStart(2, "0")}</strong><div><button type="button" className="gb-text-button" onClick={() => timerRunning ? setTimerRunning(false) : startTimer()}>{timerRunning ? c("Pause", "रोकें", "Pause") : c("Start", "शुरू", "Start")}</button><button type="button" className="gb-text-button" onClick={() => { setTimerSeconds(value => value + 30); if (timerRunning) deadline.current += 30000; }}>+30s</button><button type="button" className="gb-text-button" onClick={() => { setTimerRunning(false); setTimerSeconds(90); setTimerFinished(false); }}>{c("Reset", "रीसेट", "Reset")}</button></div>{timerFinished && <p role="status">{c("Rest finished. Continue when you feel ready.", "आराम पूरा। तैयार महसूस होने पर आगे बढ़ें।", "Rest complete. Ready feel ho tab continue karo.")}</p>}</div><div className="gb-save-box"><strong>{c("That counts. Save it.", "आपकी मेहनत। सहेजें।", "Mehnat hui. Save karo.")}</strong><p>{c("Only checked sets go into your history.", "केवल चेक किए सेट इतिहास में जाएँगे।", "Sirf checked sets history mein jayenge.")}</p><button type="button" className="gb-button gb-button-primary" onClick={saveSession} disabled={!completedSets}>{c("Save completed workout", "पूरी की कसरत सहेजें", "Completed workout save karo")} <span aria-hidden="true">↗</span></button></div></div>
              </>}
          </>}

          {tab === "library" && <div className="gb-library"><div className="gb-library-heading"><p className="gb-eyebrow">{c("LEARN. COMPARE. CHOOSE.", "सीखें। तुलना करें। चुनें।", "SEEKHO. COMPARE KARO. CHUNO.")}</p><h2>{activity === "Gym" && baseRoutine ? t(baseRoutine.title) : t(ACTIVITY_LABELS[activity])} <span>{c("exercise library", "व्यायाम लाइब्रेरी", "exercise library")}</span></h2><p>{c("Explore the working muscles and simple steps. These are choices—you do not need every exercise in one workout.", "मांसपेशियाँ और आसान चरण देखें। ये विकल्प हैं; एक सत्र में सभी व्यायाम नहीं करने हैं।", "Working muscles aur simple steps dekho. Yeh choices hain—sab ek workout mein nahi karne.")}</p></div><div className="gb-library-tools"><label className="gb-search"><span aria-hidden="true">⌕</span><input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder={c("Find an exercise or muscle", "व्यायाम या मांसपेशी खोजें", "Exercise ya muscle dhoondho")} aria-label={c("Search exercise library", "व्यायाम लाइब्रेरी खोजें", "Exercise library search karo")}/></label><label className="gb-checkbox"><input type="checkbox" checked={onlyAvailable} onChange={event => setOnlyAvailable(event.target.checked)}/><span>{c("Only my equipment", "मेरे उपकरण वाले", "Sirf mera equipment")}</span></label></div><div className="gb-muscle-filter" role="group" aria-label={c("Filter muscle group", "मांसपेशी समूह छाँटें", "Muscle group filter karo")}><button type="button" aria-pressed={libraryGroup === "all"} onClick={() => setLibraryGroup("all")}>{c("All", "सभी", "Sab")}</button>{MUSCLE_GROUPS.filter(group => scopeGroups.includes(group.id)).map(group => <button type="button" key={group.id} aria-pressed={libraryGroup === group.id} onClick={() => setLibraryGroup(group.id)}>{t(group.label)}</button>)}</div><p className="gb-library-count">{library.length} {c("exercises to explore", "व्यायाम देखें", "exercises explore karo")}</p><div className="gb-library-grid">{library.map(exercise => <article className="gb-library-card" key={exercise.id}><div className="gb-library-card-top"><span className="gb-focus-label">{exercise.primary.map(t).join(" · ")}</span>{exercise.demo && <span className="gb-3d-tag">3D</span>}</div><h3>{t(exercise.name)}</h3><p>{equipmentNames(exercise)}</p><span className={`gb-availability ${hasEquipment(exercise, equipment) ? "is-available" : ""}`}>{hasEquipment(exercise, equipment) ? c("✓ Matches your equipment", "✓ आपके उपकरणों से संभव", "✓ Tumhare equipment se possible") : c("Different equipment needed", "अलग उपकरण चाहिए", "Alag equipment chahiye")}</span><div className="gb-library-card-actions"><button type="button" className="gb-text-button" onClick={() => setGuideId(exercise.id)}>{c("Learn this exercise", "व्यायाम सीखें", "Exercise seekho")} ↗</button><button type="button" className="gb-alt-icon" aria-label={`${c("Alternatives for", "इसके विकल्प", "Alternatives:")} ${t(exercise.name)}`} onClick={() => setSwap({ exerciseId: exercise.id })}>↔</button></div></article>)}</div>{!library.length && <p className="gb-empty-search">{c("No matches. Try another search or show all equipment.", "कोई विकल्प नहीं। दूसरी खोज करें या सभी उपकरण दिखाएँ।", "Match nahi mila. Search badlo ya all equipment dikhao.")}</p>}</div>}

          {tab === "history" && <div className="gb-history"><div className="gb-library-heading"><p className="gb-eyebrow">{c("SMALL STEPS, REAL PROGRESS", "छोटे कदम, असली प्रगति", "CHHOTE STEPS, REAL PROGRESS")}</p><h2>{c("Your training journal.", "आपकी कसरत डायरी।", "Tumhari training diary.")}</h2><p>{c("Completed work saved in this browser. Previous GymBuzz sessions stay here too.", "इस ब्राउज़र में पूरा काम सहेजा गया है। पुराने GymBuzz सत्र भी यहाँ हैं।", "Completed work isi browser mein hai. Purane GymBuzz sessions bhi yahin hain.")}</p></div>{!history.length ? <div className="gb-empty-state"><span className="gb-empty-symbol" aria-hidden="true">↗</span><h3>{c("Your first session belongs here.", "आपका पहला सत्र यहाँ आएगा।", "Pehla session yahan aayega.")}</h3><p>{c("Complete a set and save your workout to start your journal.", "एक सेट पूरा करें और डायरी शुरू करने के लिए कसरत सहेजें।", "Ek set complete karo aur workout save karke diary start karo.")}</p><button type="button" className="gb-button" onClick={() => setTab("workout")}>{c("Back to workout", "कसरत पर वापस", "Workout par wapas")}</button></div> : <div className="gb-history-list">{history.map(session => <details key={session.id} className="gb-history-card"><summary><span className="gb-history-check" aria-hidden="true"><Tick/></span><span><strong>{session.titleText ? t(session.titleText) : session.title}</strong><small>{new Intl.DateTimeFormat(language === "hi" ? "hi-IN" : "en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" }).format(new Date(session.date))} · {t(ACTIVITY_LABELS[session.activity])}</small></span><span className="gb-history-count">{session.sets} {c("sets / blocks", "सेट / चरण", "sets / blocks")}</span></summary><div className="gb-history-detail">{Object.entries(session.entries).map(([id, entries]) => <p key={id}><strong>{session.exerciseNames?.[id] ? t(session.exerciseNames[id]) : EXERCISE_BY_ID[id] ? t(EXERCISE_BY_ID[id].name) : id}</strong><span>{entries.filter(entry => entry.done).map(entry => `${entry.kg !== null ? `${entry.kg} kg × ` : ""}${entry.reps ?? "—"} ${unitLabel(session.units?.[id] ?? "reps")}`).join(" · ")}</span></p>)}</div></details>)}</div>}</div>}
        </section>
      </div>
      <footer className="gb-training-footer"><a href="/" className="gb-brand">gymbuzz<span aria-hidden="true">.</span></a><p>{c("Keep showing up. Keep it yours.", "नियमित रहें। अपनी गति से बढ़ें।", "Aate raho. Apni pace par badhte raho.")}</p><a href="/nutrition/">{c("Plan your food", "खाने की योजना", "Khaane ka plan")} ↗</a></footer>
    </main>

    {plannerOpen && <WorkoutPlanner initialAnswers={rawAnswers} onGenerate={receivePlan} onClose={() => setPlannerOpen(false)}/>}
    {swap && <Dialog title={c("Find an alternative", "दूसरा विकल्प ढूँढें", "Alternative dhoondho")} onClose={() => setSwap(null)}><div className="gb-alternative-body"><p className="gb-alternative-intro">{c("Options for", "इसके विकल्प", "Iske options:")} <strong>{t(EXERCISE_BY_ID[swap.exerciseId].name)}</strong>. {c("Only options that match your selected equipment appear.", "केवल चुने उपकरणों से होने वाले विकल्प दिखते हैं।", "Sirf selected equipment se possible options dikh rahe hain.")}</p>{swap.slotId && <p className="gb-field-help">{c("Changing an exercise clears its logged weight and completed sets. Other exercises stay as they are.", "व्यायाम बदलने पर उसका वजन और पूरे सेट साफ़ होंगे। बाकी व्यायाम वैसे ही रहेंगे।", "Swap karne se is exercise ka logged weight aur done sets reset honge. Baaki exercises same rahengi.")}</p>}<div className="gb-alternative-list">{getAlternatives(swap.exerciseId, equipment).filter(exercise => !swap.slotId || !slots.some(slot => slot.exerciseId === exercise.id && slot.slotId !== swap.slotId)).map(exercise => <button type="button" key={exercise.id} onClick={() => { if (swap.slotId) swapExercise(swap.slotId, exercise); else { setSwap(null); setGuideId(exercise.id); } }}><span><strong>{t(exercise.name)}</strong><small>{equipmentNames(exercise)}</small></span><span aria-hidden="true">↗</span></button>)}</div>{!getAlternatives(swap.exerciseId, equipment).filter(exercise => !swap.slotId || !slots.some(slot => slot.exerciseId === exercise.id && slot.slotId !== swap.slotId)).length && <div className="gb-soft-note"><strong>{c("No matching alternative in this starter library.", "इस शुरुआती लाइब्रेरी में मिलता विकल्प नहीं है।", "Is starter library mein matching alternative nahi hai.")}</strong><p>{c("Check your equipment list or ask a trainer for a suitable variation. An unrelated movement is not an equivalent replacement.", "उपकरण जाँचें या प्रशिक्षक से सही विकल्प पूछें। असंबंधित व्यायाम बराबर विकल्प नहीं है।", "Equipment list check karo ya trainer se suitable variation poochho. Unrelated exercise equal replacement nahi hoti.")}</p></div>}<button type="button" className="gb-text-button" onClick={() => { setSwap(null); editEquipment(); }}>{c("Change my equipment", "मेरे उपकरण बदलें", "Mera equipment badlo")} ↗</button></div></Dialog>}
    {guideId && <Dialog title={t(EXERCISE_BY_ID[guideId].name)} onClose={() => setGuideId(null)}><div className="gb-guide-body"><p className="gb-guide-equipment">{equipmentNames(EXERCISE_BY_ID[guideId])}</p><ExerciseGuide exercise={EXERCISE_BY_ID[guideId]} onDemo={openDemo}/><button type="button" className="gb-button gb-button-primary" disabled={!routine || slots.length >= 8 || slots.some(slot => slot.exerciseId === guideId) || !hasEquipment(EXERCISE_BY_ID[guideId], equipment) || Boolean(plan?.blocked && usingPlan)} onClick={() => addExercise(EXERCISE_BY_ID[guideId])}>{slots.some(slot => slot.exerciseId === guideId) ? c("Already in this workout", "इस कसरत में पहले से है", "Workout mein already hai") : slots.length >= 8 ? c("Session limit reached (8)", "सत्र की सीमा पूरी (8)", "Session limit ho gayi (8)") : c("Add to today’s workout", "आज की कसरत में जोड़ें", "Aaj ke workout mein add karo")} +</button>{!hasEquipment(EXERCISE_BY_ID[guideId], equipment) && <p className="gb-field-help">{c("Select this equipment first, or choose an available alternative.", "पहले उपकरण चुनें या उपलब्ध विकल्प लें।", "Pehle equipment select karo ya available alternative lo.")}</p>}</div></Dialog>}
    {demoId && EXERCISE_BY_ID[demoId].demo && <Dialog title={t(EXERCISE_BY_ID[demoId].name)} onClose={() => setDemoId(null)} wide><ExerciseDemo3D kind={EXERCISE_BY_ID[demoId].demo!} language={language}/></Dialog>}
  </div>;
}
