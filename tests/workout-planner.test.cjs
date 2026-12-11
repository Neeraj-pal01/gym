const { test, after } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { execFileSync } = require("node:child_process");

// Compile just the pure planner/catalogue into a temporary directory: no browser, network or API key.
const root = path.resolve(__dirname, "..");
const output = fs.mkdtempSync(path.join(os.tmpdir(), "gymbuzz-planner-tests-"));
execFileSync(process.execPath, [
  require.resolve("typescript/bin/tsc"),
  "--target", "ES2022", "--module", "commonjs", "--strict", "--skipLibCheck",
  "--outDir", output,
  path.join(root, "lib/training-data.ts"), path.join(root, "lib/workout-planner.ts"),
], { cwd: root, stdio: "pipe" });
const catalogue = require(path.join(output, "training-data.js"));
const { generatePlan } = require(path.join(output, "workout-planner.js"));
after(() => fs.rmSync(output, { recursive: true, force: true }));

const allPrescriptions = (plan) => plan.sessions.flatMap((session) => session.exercises);

test("catalogue IDs, instructions and all three translations are complete", () => {
  assert.ok(catalogue.EXERCISES.length >= 40);
  assert.equal(new Set(catalogue.EXERCISES.map((item) => item.id)).size, catalogue.EXERCISES.length);
  for (const exercise of catalogue.EXERCISES) {
    assert.equal(exercise.instructions.length, 3, exercise.id);
    assert.equal(exercise.mistakes.length, 2, exercise.id);
    for (const local of [exercise.name, exercise.targetNote, ...exercise.primary, ...exercise.secondary, ...exercise.instructions, ...exercise.mistakes]) {
      for (const language of ["en", "hi", "hinglish"]) assert.ok(local[language]?.trim(), `${exercise.id}:${language}`);
    }
    for (const id of exercise.alternatives) {
      assert.ok(catalogue.EXERCISE_BY_ID[id], `${exercise.id} references ${id}`);
      assert.notEqual(id, exercise.id);
    }
  }
});

test("every routine uses real catalogue entries and the paired split is available by default", () => {
  for (const activity of catalogue.ACTIVITIES) {
    for (const split of catalogue.SPLITS) {
      for (const routine of catalogue.getRoutineTemplates(activity, split.id)) {
        assert.ok(routine.exerciseIds.length);
        for (const id of routine.exerciseIds) assert.ok(catalogue.EXERCISE_BY_ID[id], `${routine.id}:${id}`);
      }
    }
  }
  assert.deepEqual(catalogue.getRoutineTemplates("Gym").map((item) => item.title.en), ["Chest + Triceps", "Back + Biceps", "Shoulders + Legs"]);
});

test("demo mappings match the real implement and position", () => {
  const demos = Object.fromEntries(catalogue.EXERCISES.filter((item) => item.demo).map((item) => [item.id, item.demo]));
  assert.deepEqual(demos, {
    "barbell-bench-press": "bench-press", "dumbbell-bench-press": "dumbbell-press",
    "incline-dumbbell-press": "incline-press", "dumbbell-floor-press": "floor-press",
  });
});

test("an alternative requires all its equipment, not merely one matching item", () => {
  const options = catalogue.getAlternatives("barbell-bench-press", ["dumbbells"]);
  assert.ok(options.some((item) => item.id === "dumbbell-floor-press"));
  assert.ok(!options.some((item) => item.id === "dumbbell-bench-press"));
  assert.ok(options.every((item) => catalogue.hasEquipment(item, ["dumbbells"])));
  assert.deepEqual(catalogue.getAlternatives("lat-pulldown", []), []);
});

test("incline press has a true incline alternative only when both implement and bench exist", () => {
  const alternatives = catalogue.getAlternatives("incline-dumbbell-press", ["barbell", "bench"]);
  assert.deepEqual(alternatives.map((item) => item.id), ["incline-barbell-press"]);
  assert.equal(alternatives[0].pattern, "incline-press");
  assert.equal(alternatives[0].demo, undefined);
  assert.deepEqual(catalogue.getAlternatives("incline-dumbbell-press", ["barbell"]), []);
  assert.deepEqual(catalogue.getAlternatives("incline-barbell-press", ["dumbbells", "bench"]).map((item) => item.id), ["incline-dumbbell-press"]);
});

test("alternatives retain a target muscle group and never substitute unrelated patterns", () => {
  for (const exercise of catalogue.EXERCISES) {
    for (const alternate of catalogue.getAlternatives(exercise.id)) {
      assert.ok(exercise.groups.some((group) => alternate.groups.includes(group)), `${exercise.id} -> ${alternate.id}`);
      const deliberateWalkRegression = exercise.pattern === "run-walk" && alternate.pattern === "walking";
      assert.ok(exercise.pattern === alternate.pattern || deliberateWalkRegression, `${exercise.id} -> ${alternate.id}`);
    }
  }
});

test("bodyweight and standing band presses do not inherit lying bench instructions", () => {
  for (const id of ["wall-push-up", "knee-push-up", "push-up", "close-grip-knee-push-up", "band-chest-press"]) {
    const instructions = catalogue.EXERCISE_BY_ID[id].instructions.map((item) => item.en).join(" ");
    assert.doesNotMatch(instructions, /wrists above elbows|shoulders supported|lie on a.*bench/i, id);
  }
  assert.match(catalogue.EXERCISE_BY_ID["wall-push-up"].instructions[1].en, /wall or floor/);
  assert.match(catalogue.EXERCISE_BY_ID["band-chest-press"].instructions[1].en, /Stand steady/);
});

test("all optional questions can be skipped without inventing age, body weight or a lifting load", () => {
  const plan = generatePlan();
  assert.equal(plan.blocked, false);
  assert.equal(plan.sessions.length, 3);
  assert.deepEqual(plan.sessions.map((item) => item.day), [1, 3, 5]);
  assert.equal(plan.answers.minutes, 30);
  assert.equal(plan.answers.experience, "beginner");
  assert.ok(plan.assumptions.length >= 5);
  assert.ok(!Object.hasOwn(plan.answers, "age"));
  assert.ok(!Object.hasOwn(plan.answers, "weightKg"));
  assert.ok(allPrescriptions(plan).every((entry) => !Object.hasOwn(entry, "kg") && !Object.hasOwn(entry, "weightKg")));
});

test("an explicit no-equipment answer remains no-equipment across every activity", () => {
  for (const activity of catalogue.ACTIVITIES) {
    const plan = generatePlan({ activity, equipment: [] });
    assert.deepEqual(plan.answers.equipment, []);
    assert.ok(allPrescriptions(plan).length > 0, activity);
    for (const entry of allPrescriptions(plan)) assert.deepEqual(catalogue.EXERCISE_BY_ID[entry.exerciseId].equipment, [], `${activity}:${entry.exerciseId}`);
  }
});

test("equipment filtering holds for every offered split and equipment subset", () => {
  for (const split of catalogue.SPLITS) {
    for (const equipment of [[], ["dumbbells"], ["resistance-band"], ["cable"], ["dumbbells", "bench"], catalogue.GYM_EQUIPMENT]) {
      const plan = generatePlan({ activity: "Gym", split: split.id, equipment });
      for (const item of allPrescriptions(plan)) assert.ok(catalogue.hasEquipment(catalogue.EXERCISE_BY_ID[item.exerciseId], equipment), `${split.id}:${item.exerciseId}`);
    }
  }
});

test("paired and PPL choices are retained instead of silently switching to full body", () => {
  const paired = generatePlan({ split: "paired", days: 3 });
  assert.deepEqual(paired.sessions.map((item) => item.title.en), ["Chest + Triceps", "Back + Biceps", "Shoulders + Legs"]);
  const ppl = generatePlan({ split: "ppl", days: 3 });
  assert.deepEqual(ppl.sessions.map((item) => item.title.en), ["Push day", "Pull day", "Leg day"]);
  assert.ok(paired.notes.some((item) => item.en.includes("only once")));
});

test("single-muscle selection is respected and a missing equipment match is explained", () => {
  const biceps = generatePlan({ split: "single", singleMuscles: ["biceps"], equipment: ["dumbbells"] });
  assert.ok(biceps.sessions.every((item) => item.title.en === "Biceps"));
  assert.ok(allPrescriptions(biceps).every((item) => catalogue.EXERCISE_BY_ID[item.exerciseId].groups.includes("biceps")));
  const missing = generatePlan({ split: "single", singleMuscles: ["biceps"], equipment: [] });
  assert.equal(missing.blocked, true);
  assert.equal(allPrescriptions(missing).length, 0);
  assert.ok(missing.notes.some((item) => item.en.includes("no equivalent")));
});

test("body weight never controls the workout's external load or changes its prescriptions", () => {
  const light = generatePlan({ weightKg: 50, goal: "build-muscle" });
  const heavy = generatePlan({ weightKg: 100, goal: "build-muscle" });
  assert.deepEqual(light.sessions, heavy.sessions);
  assert.equal(light.answers.weightKg, 50);
  assert.equal(heavy.answers.weightKg, 100);
});

test("goals change disclosed planning guidance and experienced muscle-gain volume", () => {
  const muscle = generatePlan({ goal: "build-muscle", experience: "some-experience", minutes: 45 });
  const general = generatePlan({ goal: "general-fitness", experience: "some-experience", minutes: 45 });
  assert.ok(allPrescriptions(muscle).filter((item) => item.unit === "reps").every((item) => item.sets === 3));
  assert.ok(allPrescriptions(general).filter((item) => item.unit === "reps").every((item) => item.sets === 2));
  const fat = generatePlan({ goal: "lose-fat" });
  assert.ok(fat.notes.some((item) => item.en.includes("No exercise targets fat loss from one body area")));
});

test("adult-only and requested-modification cases do not receive a fabricated personalised plan", () => {
  for (const input of [{ age: 17 }, { age: 45, needsAdaptation: true }]) {
    const plan = generatePlan(input);
    assert.equal(plan.blocked, true);
    assert.deepEqual(plan.sessions, []);
    assert.ok(plan.notes.length);
  }
});

test("beginner extra availability is disclosed without scheduling six hard strength days", () => {
  const plan = generatePlan({ days: 6, experience: "beginner", activity: "Gym" });
  assert.equal(plan.sessions.length, 3);
  assert.ok(plan.assumptions.some((item) => item.en.includes("more days available")));
  assert.equal(new Set(plan.sessions.map((item) => item.day)).size, 3);
  assert.equal(plan.restDays.length, 4);
});

test("an experienced six-day full-body request still receives spaced starter sessions", () => {
  const plan = generatePlan({ split: "full-body", days: 6, experience: "some-experience" });
  const days = plan.sessions.map((item) => item.day);
  assert.deepEqual(days, [1, 3, 5]);
  assert.ok(days.every((day, index) => index === 0 || day - days[index - 1] >= 2));
  assert.ok(plan.assumptions.some((item) => item.en.includes("full-body starter uses 3 spaced")));
});

test("both full-body templates include a lower-body movement, chest press and pull", () => {
  for (const routine of catalogue.getRoutineTemplates("Gym", "full-body")) {
    const patterns = routine.exerciseIds.map((id) => catalogue.EXERCISE_BY_ID[id].pattern);
    assert.ok(patterns.includes("squat") && patterns.includes("hinge"), routine.id);
    assert.ok(patterns.includes("horizontal-press"), routine.id);
    assert.ok(patterns.some((pattern) => ["row", "vertical-pull"].includes(pattern)), routine.id);
  }
});

test("short running sessions stay walking, and yoga retains time units", () => {
  const running = generatePlan({ activity: "Running", minutes: 10 });
  assert.ok(allPrescriptions(running).every((item) => item.exerciseId === "easy-walk" && item.reps === 10 && item.unit === "minutes"));
  const yoga = generatePlan({ activity: "Yoga", minutes: 15 });
  assert.ok(allPrescriptions(yoga).some((item) => item.unit === "seconds"));
  assert.ok(allPrescriptions(yoga).some((item) => item.unit === "minutes"));
});

test("sixty available minutes do not become an assumed beginner running capacity", () => {
  const plan = generatePlan({ activity: "Running", minutes: 60, experience: "beginner" });
  assert.equal(plan.answers.minutes, 60);
  assert.ok(plan.sessions.every((item) => item.durationMin <= 25));
  assert.ok(allPrescriptions(plan).filter((item) => item.exerciseId === "run-walk").every((item) => item.reps <= 15));
  assert.ok(plan.notes.some((item) => item.en.includes("Available time is not a measure of running fitness")));
});

test("short strength sessions and timed yoga have bounded, positive prescriptions", () => {
  const short = generatePlan({ minutes: 15, split: "paired" });
  assert.ok(short.sessions.every((item) => item.durationMin > 0 && item.durationMin <= 15 && item.exercises.length <= 2));
  const yoga = generatePlan({ activity: "Yoga", minutes: 10 });
  for (const session of yoga.sessions) {
    const timedSeconds = session.exercises.reduce((sum, item) => sum + (item.unit === "minutes" ? item.reps * 60 : item.unit === "seconds" ? item.reps : item.reps * 6) * item.sets, 0);
    assert.ok(timedSeconds > 0 && timedSeconds <= session.durationMin * 60);
    assert.ok(session.durationMin <= 10);
  }
});

test("short paired sessions retain both requested groups rather than truncating one away", () => {
  const plan = generatePlan({ split: "paired", minutes: 15, equipment: catalogue.GYM_EQUIPMENT });
  const expected = [["chest", "triceps"], ["back", "biceps"], ["legs", "shoulders"]];
  plan.sessions.forEach((session, index) => {
    const groups = session.exerciseIds.flatMap((id) => catalogue.EXERCISE_BY_ID[id].groups);
    assert.ok(expected[index].every((group) => groups.includes(group)), session.title.en);
    assert.equal(session.exercises.length, 2);
  });
});

test("invalid numerical values fall back without NaN, negative targets or invented optional data", () => {
  const plan = generatePlan({ days: NaN, minutes: -10, age: Infinity, weightKg: -20 });
  assert.equal(plan.answers.days, 3);
  assert.equal(plan.answers.minutes, 30);
  assert.ok(!Object.hasOwn(plan.answers, "age"));
  assert.ok(!Object.hasOwn(plan.answers, "weightKg"));
  assert.ok(allPrescriptions(plan).every((item) => Number.isFinite(item.reps) && item.reps > 0 && item.sets > 0));
});
