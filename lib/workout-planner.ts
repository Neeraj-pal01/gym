import {
  ACTIVITIES, EQUIPMENT, EXERCISE_BY_ID, GYM_EQUIPMENT, MUSCLE_GROUPS, SPLITS,
  getAlternatives, getRoutineTemplates, hasEquipment, text,
  type Activity, type EquipmentId, type Exercise, type ExerciseUnit, type LocalText,
  type MuscleGroupId, type RoutineTemplate, type SplitId,
} from "./training-data";

export type Goal = "build-muscle" | "lose-fat" | "general-fitness";
export type Experience = "beginner" | "some-experience";
export type PlannerAnswers = {
  activity?: Activity;
  split?: SplitId;
  goal?: Goal;
  experience?: Experience;
  days?: number;
  minutes?: number;
  equipment?: EquipmentId[];
  weightKg?: number;
  age?: number;
  singleMuscles?: MuscleGroupId[];
  needsAdaptation?: boolean;
};
export type NormalizedAnswers = {
  activity: Activity;
  split: SplitId;
  goal: Goal;
  experience: Experience;
  days: number;
  minutes: number;
  equipment: EquipmentId[];
  singleMuscles: MuscleGroupId[];
  weightKg?: number;
  age?: number;
  needsAdaptation?: boolean;
};
export type ExercisePrescription = {
  exerciseId: string;
  sets: number;
  reps: number;
  unit: ExerciseUnit;
  restSeconds: number;
};
export type PlanSession = RoutineTemplate & {
  day: number;
  exercises: ExercisePrescription[];
};
export type GeneratedPlan = {
  sessions: PlanSession[];
  restDays: number[];
  assumptions: LocalText[];
  notes: LocalText[];
  blocked: boolean;
  answers: NormalizedAnswers;
};

export const DEFAULT_ANSWERS: NormalizedAnswers = {
  activity: "Gym", split: "full-body", goal: "general-fitness", experience: "beginner",
  days: 3, minutes: 30, equipment: [...GYM_EQUIPMENT],
  singleMuscles: ["chest", "back", "legs", "shoulders", "biceps", "triceps", "core"],
};
const DAYS: Record<number, number[]> = {
  1: [1], 2: [1, 4], 3: [1, 3, 5], 4: [1, 2, 4, 6], 5: [1, 2, 3, 5, 6], 6: [1, 2, 3, 4, 5, 6],
};
const GOALS: Goal[] = ["build-muscle", "lose-fat", "general-fitness"];
const EXPERIENCES: Experience[] = ["beginner", "some-experience"];
const finite = (value: unknown): value is number => typeof value === "number" && Number.isFinite(value);

function normalize(input: PlannerAnswers): { answers: NormalizedAnswers; assumptions: LocalText[] } {
  const assumptions: LocalText[] = [];
  const activity = ACTIVITIES.includes(input.activity as Activity) ? input.activity! : DEFAULT_ANSWERS.activity;
  if (!ACTIVITIES.includes(input.activity as Activity)) assumptions.push(text("Activity skipped: using Gym.", "गतिविधि छोड़ी: जिम चुना गया।", "Activity skip hui: Gym use kiya hai."));
  const split = SPLITS.some((item) => item.id === input.split) ? input.split! : DEFAULT_ANSWERS.split;
  if (activity === "Gym" && !SPLITS.some((item) => item.id === input.split)) assumptions.push(text("Split skipped: using full body as a simple starting point.", "स्प्लिट छोड़ा: आसान शुरुआत के लिए पूरा शरीर चुना।", "Split skip hua: easy start ke liye full body liya hai."));
  const goal = GOALS.includes(input.goal as Goal) ? input.goal! : DEFAULT_ANSWERS.goal;
  if (!GOALS.includes(input.goal as Goal)) assumptions.push(text("Goal skipped: using general fitness.", "लक्ष्य छोड़ा: सामान्य फिटनेस चुनी।", "Goal skip hua: general fitness use ki hai."));
  const experience = EXPERIENCES.includes(input.experience as Experience) ? input.experience! : DEFAULT_ANSWERS.experience;
  if (!EXPERIENCES.includes(input.experience as Experience)) assumptions.push(text("Experience skipped: using a beginner starting volume.", "अनुभव छोड़ा: शुरुआती स्तर की मात्रा चुनी।", "Experience skip hua: beginner volume se start karenge."));
  let days = finite(input.days) && input.days >= 1 && input.days <= 6 ? Math.round(input.days) : DEFAULT_ANSWERS.days;
  if (!(finite(input.days) && input.days >= 1 && input.days <= 6)) assumptions.push(text("Days skipped: using 3 sessions this week, with rest days.", "दिन छोड़े: इस सप्ताह आराम के दिनों के साथ 3 सत्र।", "Days skip hue: rest days ke saath 3 sessions rakhe hain."));
  const minutes = finite(input.minutes) && input.minutes >= 10 && input.minutes <= 60 ? Math.round(input.minutes) : DEFAULT_ANSWERS.minutes;
  if (!(finite(input.minutes) && input.minutes >= 10 && input.minutes <= 60)) assumptions.push(text("Time skipped: allowing about 30 minutes per session.", "समय छोड़ा: हर सत्र के लिए लगभग 30 मिनट।", "Time skip hua: har session ke liye roughly 30 minutes."));
  let equipment: EquipmentId[];
  if (Array.isArray(input.equipment)) {
    equipment = [...new Set(input.equipment.filter((id) => EQUIPMENT.some((item) => item.id === id)))];
  } else {
    equipment = activity === "Gym" ? [...GYM_EQUIPMENT] : [];
    assumptions.push(activity === "Gym"
      ? text("Equipment skipped: assuming a gym with dumbbells, bench and machines. Change equipment to match your gym.", "उपकरण छोड़े: डम्बल, बेंच और मशीन वाला जिम माना है। अपने जिम के अनुसार बदलें।", "Equipment skip hua: dumbbells, bench aur machines wala gym assume kiya. Apne gym ke hisaab se change karo.")
      : text("Equipment skipped: using options that need no equipment.", "उपकरण छोड़े: बिना उपकरण वाले विकल्प चुने।", "Equipment skip hua: no-equipment options use kiye hain."));
  }
  const chosenMuscles = Array.isArray(input.singleMuscles)
    ? [...new Set(input.singleMuscles.filter((id) => MUSCLE_GROUPS.some((item) => item.id === id)))] : [];
  const singleMuscles = chosenMuscles.length ? chosenMuscles : [...DEFAULT_ANSWERS.singleMuscles];
  if (split === "single" && !chosenMuscles.length) assumptions.push(text("Muscles skipped: rotating through chest, back, legs, shoulders, arms and core.", "मांसपेशियाँ नहीं चुनीं: छाती, पीठ, पैर, कंधे, बाज़ू और धड़ का क्रम रखा।", "Muscles skip hue: chest, back, legs, shoulders, arms aur core rotate honge."));
  // Beginner volume is deliberately modest; extra availability is not a demand for extra hard sessions.
  if (experience === "beginner" && days > 3 && activity !== "Yoga" && activity !== "Running") {
    days = 3;
    assumptions.push(text("You have more days available. This beginner starter uses 3 strength days; keep extra days for easy movement or rest.", "आपके पास अधिक दिन हैं। इस शुरुआती योजना में 3 शक्ति सत्र हैं; बाकी दिन हल्का चलें या आराम करें।", "Aapke paas zyada days hain. Beginner start mein 3 strength days; baaki days easy movement ya rest."));
  }
  if (activity === "Gym" && split === "single" && singleMuscles.length === 1 && days > 3) {
    days = 3;
    assumptions.push(text("One muscle group was selected. Using 3 spaced sessions instead of repeating it on consecutive days.", "एक समूह चुना गया। लगातार दिन दोहराने के बजाय अंतर वाले 3 सत्र रखे।", "Ek muscle group select hua: consecutive days repeat karne ke bajay 3 spaced sessions rakhe hain."));
  }
  if (activity === "Gym" && split === "full-body" && days > 3) {
    days = 3;
    assumptions.push(text("This full-body starter uses 3 spaced strength sessions so the same muscles are not trained hard on consecutive days. Extra available days can be rest or easy movement.", "इस पूरे शरीर की योजना में अंतर वाले 3 शक्ति सत्र हैं, ताकि वही मांसपेशियाँ लगातार दिन कठिन अभ्यास न करें। बाकी दिन आराम या हल्की गतिविधि कर सकते हैं।", "Full-body starter mein 3 spaced strength sessions hain, same muscles ko consecutive hard days nahi. Extra days rest ya easy movement ke liye rakho."));
  }
  const answers: NormalizedAnswers = { activity, split, goal, experience, days, minutes, equipment, singleMuscles };
  if (finite(input.weightKg) && input.weightKg > 0 && input.weightKg <= 500) answers.weightKg = input.weightKg;
  if (finite(input.age) && input.age >= 1 && input.age <= 120) answers.age = Math.floor(input.age);
  if (input.needsAdaptation === true) answers.needsAdaptation = true;
  if (answers.age === undefined) assumptions.push(text("Age skipped: this is a general adult (18+) starter template.", "उम्र छोड़ी: यह 18+ वयस्कों की सामान्य शुरुआती योजना है।", "Age skip hui: yeh general adult (18+) starter template hai."));
  if (input.weightKg !== undefined && answers.weightKg === undefined) assumptions.push(text("Weight was not a valid positive number; it was left out.", "वजन मान्य धनात्मक संख्या नहीं था; उसे शामिल नहीं किया।", "Weight valid positive number nahi tha; use include nahi kiya."));
  return { answers, assumptions };
}

function chooseAvailable(ids: string[], available: EquipmentId[], beginner: boolean): { selected: Exercise[]; unavailable: string[] } {
  const selected: Exercise[] = [];
  const unavailable: string[] = [];
  for (const id of ids) {
    const original = EXERCISE_BY_ID[id];
    if (!original) continue;
    let chosen: Exercise | undefined = hasEquipment(original, available) ? original : undefined;
    if (!chosen) {
      const alternatives = getAlternatives(id, available);
      chosen = beginner ? alternatives.find((item) => item.id === "wall-push-up") ?? alternatives[0] : alternatives[0];
    }
    if (!chosen) unavailable.push(id);
    else if (!selected.some((item) => item.id === chosen!.id)) selected.push(chosen);
  }
  return { selected, unavailable };
}

function templatesFor(answers: NormalizedAnswers): RoutineTemplate[] {
  let templates = getRoutineTemplates(answers.activity, answers.split);
  if (answers.activity === "Gym" && answers.split === "single") {
    templates = templates.filter((item) => answers.singleMuscles.includes(item.id.replace("single-", "") as MuscleGroupId));
  }
  // This is a distinct equipment-based template, not a claim that a floor drill equals a loaded row.
  const noExternalResistance = !answers.equipment.some((id) => ["dumbbells", "barbell", "cable", "resistance-band", "chest-machine", "leg-press", "leg-curl"].includes(id));
  if (answers.activity === "Gym" && answers.split === "full-body" && noExternalResistance) {
    const bodyweight = getRoutineTemplates("Home", "full-body");
    templates = templates.map((item, index) => ({ ...item, exerciseIds: bodyweight[index % bodyweight.length].exerciseIds, durationMin: 25 }));
  }
  if (answers.activity === "Running" && answers.minutes < 20) templates = templates.filter((item) => item.id === "running-walk");
  return templates;
}

function runningMinutes(answers: NormalizedAnswers): number {
  return Math.min(answers.minutes, answers.experience === "beginner" ? 25 : 30);
}

function prescription(exercise: Exercise, answers: NormalizedAnswers): ExercisePrescription {
  let sets = exercise.sets;
  let reps = exercise.reps;
  if (exercise.unit === "reps" && ["Gym", "Home", "Calisthenics"].includes(answers.activity)) {
    sets = answers.minutes <= 10 ? 1 : answers.experience === "some-experience" && answers.goal === "build-muscle" && answers.minutes >= 40 ? 3 : 2;
  }
  if (answers.activity === "Running") {
    reps = exercise.id === "run-walk" ? Math.max(9, runningMinutes(answers) - 10) : runningMinutes(answers);
    sets = 1;
  }
  return { exerciseId: exercise.id, sets, reps, unit: exercise.unit, restSeconds: exercise.unit === "reps" ? 90 : 30 };
}

/** Local, deterministic starter generator: no model, API request, calorie math or load prediction. */
export function generatePlan(input: PlannerAnswers = {}): GeneratedPlan {
  const { answers, assumptions } = normalize(input);
  const notes: LocalText[] = [];
  const result: GeneratedPlan = { sessions: [], restDays: [1, 2, 3, 4, 5, 6, 7], assumptions, notes, blocked: false, answers };
  if ((answers.age !== undefined && answers.age < 18) || answers.needsAdaptation) {
    result.blocked = true;
    notes.push(answers.age !== undefined && answers.age < 18
      ? text("This generator contains adult starter templates. Ask a qualified coach for age-appropriate training; you can still browse the exercise library.", "इस जनरेटर में वयस्कों की शुरुआती योजनाएँ हैं। उम्र के अनुसार प्रशिक्षक से योजना लें; लाइब्रेरी देख सकते हैं।", "Yeh adult starter templates hain. Age-appropriate training ke liye qualified coach se plan lo; library browse kar sakte ho.")
      : text("You asked for exercise modifications. This starter cannot assess pain, injury or clinical needs. Use qualified guidance before choosing a routine; the library stays available.", "आपने व्यायाम बदलने की ज़रूरत बताई है। यह जनरेटर दर्द, चोट या चिकित्सकीय ज़रूरत का आकलन नहीं करता। योजना चुनने से पहले योग्य मार्गदर्शन लें।", "Aapne modification ki need batayi. Yeh starter pain, injury ya medical need assess nahi karta. Routine choose karne se pehle qualified guidance lo; library available hai."));
    return result;
  }
  const templates = templatesFor(answers);
  const calendar = DAYS[answers.days];
  const beginner = answers.experience === "beginner";
  const maxExercises = answers.minutes <= 15 ? 2 : answers.minutes <= 25 ? 3 : answers.minutes <= 40 ? 4 : 6;
  let someMissing = false;
  let trimmed = false;
  for (let index = 0; index < answers.days; index++) {
    const template = templates[index % templates.length];
    if (!template) break;
    const choice = chooseAvailable(template.exerciseIds, answers.equipment, beginner);
    someMissing ||= choice.unavailable.length > 0;
    let selected = choice.selected;
    if (selected.length > maxExercises && answers.activity !== "Yoga" && answers.activity !== "Running") {
      const pairedGroups: Record<string, MuscleGroupId[]> = {
        "paired-chest-triceps": ["chest", "triceps"],
        "paired-back-biceps": ["back", "biceps"],
        "paired-shoulders-legs": ["legs", "shoulders"],
      };
      const requiredGroups = pairedGroups[template.id];
      if (requiredGroups) {
        // A short paired session must not lose one of the two groups just because of list order.
        const keep = new Set(requiredGroups.map((group) => selected.find((item) => item.groups.includes(group))?.id).filter((id): id is string => Boolean(id)));
        for (const item of selected) if (keep.size < maxExercises) keep.add(item.id);
        selected = selected.filter((item) => keep.has(item.id));
      } else {
        // Repeated short full-body sessions rotate the omitted patterns into the next occurrence.
        const offset = answers.split === "full-body" && index >= templates.length ? maxExercises % selected.length : 0;
        selected = [...selected.slice(offset), ...selected.slice(0, offset)].slice(0, maxExercises);
      }
      trimmed = true;
    }
    const exercises = selected.map((item) => prescription(item, answers));
    const session: PlanSession = {
      ...template,
      id: `generated-${template.id}-${index + 1}`,
      day: calendar[index],
      durationMin: selected.length === 0 ? 0 : answers.activity === "Running" ? runningMinutes(answers) : Math.min(template.durationMin + (exercises.some((item) => item.sets > 2) ? 10 : 0), answers.minutes),
      exerciseIds: selected.map((item) => item.id),
      exercises,
    };
    if (!selected.length) {
      session.note = text("No suitable match for your selected equipment. Add equipment or choose another split; an unrelated exercise has not been substituted.", "चुने उपकरणों से उपयुक्त विकल्प नहीं मिला। उपकरण जोड़ें या दूसरा स्प्लिट चुनें; असंबंधित व्यायाम नहीं लगाया गया।", "Selected equipment se suitable match nahi mila. Equipment add karo ya split badlo; unrelated exercise substitute nahi ki.");
    }
    result.sessions.push(session);
  }
  const activeDays = result.sessions.filter((session) => session.exercises.length).map((session) => session.day);
  result.restDays = [1, 2, 3, 4, 5, 6, 7].filter((day) => !activeDays.includes(day));
  result.blocked = activeDays.length === 0;
  if (someMissing) notes.push(text("Some exercises need equipment you did not select and have no equivalent in this starter library. They were left out; review the empty or shorter sessions before starting.", "कुछ व्यायामों के उपकरण नहीं चुने और इस लाइब्रेरी में बराबर विकल्प नहीं है। उन्हें छोड़ा गया; शुरू करने से पहले खाली या छोटे सत्र देखें।", "Kuch exercises ka equipment select nahi hua aur equal alternative available nahi. Woh omit hue; start se pehle empty ya shorter sessions review karo."));
  if (trimmed) notes.push(text("Shorter sessions show fewer movements. Explore the library for choices, rather than adding every exercise to one day.", "छोटे सत्रों में कम गतिविधियाँ हैं। हर व्यायाम एक दिन में जोड़ने के बजाय लाइब्रेरी से विकल्प चुनें।", "Short sessions mein kam movements hain. Har exercise ek din mein add karne ke bajay library se choices lo."));
  if (answers.activity === "Gym" && answers.split !== "full-body" && answers.days < 6) notes.push(text("This keeps your chosen split. Some muscle groups appear only once this week; full-body sessions can make it easier to train major groups at least twice weekly.", "आपका चुना स्प्लिट रखा है। कुछ समूह इस सप्ताह एक बार आते हैं; पूरे शरीर के सत्र मुख्य समूहों को सप्ताह में कम से कम दो बार करना आसान बना सकते हैं।", "Aapka split same rakha hai. Kuch muscles is week ek baar aayenge; full-body se major groups ko week mein kam se kam do baar train karna easier ho sakta hai."));
  if (answers.activity === "Gym" && answers.days < templates.length && answers.split !== "single") notes.push(text("Not every day type fits this week's availability. Continue the rotation next week, or use full body to cover more movement patterns within fewer days.", "इस सप्ताह के समय में हर प्रकार का सत्र नहीं आता। अगले सप्ताह क्रम जारी रखें या कम दिनों में अधिक गतियाँ करने के लिए पूरा शरीर चुनें।", "Is week har day type fit nahi hua. Next week rotation continue karo, ya kam days mein zyada patterns ke liye full body chuno."));
  if (answers.activity === "Gym" && answers.split === "single") notes.push(text("A single-muscle plan spreads the body across days. If not every group fits this week, continue the rotation next week or choose full body.", "एक-मांसपेशी योजना शरीर के भाग अलग दिनों में रखती है। सब इस सप्ताह न आएँ तो अगले सप्ताह क्रम जारी रखें या पूरा शरीर चुनें।", "Single-muscle plan body ko alag days mein divide karta hai. Sab is week fit na ho toh next week rotation continue karo ya full body chuno."));
  if (answers.activity === "Gym" && answers.split === "paired") notes.push(text("Chest work also uses the shoulders and triceps. Allow recovery between overlapping sessions and reduce work if control or recovery drops.", "छाती के व्यायाम में कंधे और ट्राइसेप्स भी काम करते हैं। मिलते-जुलते सत्रों के बीच रिकवरी दें और नियंत्रण घटे तो काम कम करें।", "Chest exercises mein shoulders aur triceps bhi lagte hain. Overlap sessions ke beech recovery do; control ya recovery kam ho toh work reduce karo."));
  if ((answers.activity === "Home" || answers.activity === "Calisthenics" || (answers.activity === "Gym" && answers.split === "full-body")) && !answers.equipment.some((id) => ["dumbbells", "cable", "resistance-band"].includes(id))) notes.push(text("No loaded pulling option is included with this equipment. A light floor back drill is not equal to a row; add a band, dumbbells or a suitable machine for progressive pulling.", "इस उपकरण चयन में भार वाला पुल नहीं है। फर्श का हल्का पीठ अभ्यास रो के बराबर नहीं; प्रगतिशील पुल के लिए बैंड, डम्बल या मशीन जोड़ें।", "Is equipment mein loaded pulling option nahi. Light floor back drill row ke equal nahi; progressive pull ke liye band, dumbbells ya machine add karo."));
  if (answers.goal === "build-muscle") notes.push(text("For a muscle-gain goal, practise controlled strength work and build up gradually. Body-weight gain also depends on food intake and recovery; this plan does not predict weight gain.", "मांसपेशी बढ़ाने के लिए नियंत्रित शक्ति अभ्यास धीरे बढ़ाएँ। वजन बढ़ना भोजन और रिकवरी पर भी निर्भर है; यह योजना वजन बढ़ने का अनुमान नहीं देती।", "Muscle gain ke liye controlled strength work gradually badhao. Weight gain food aur recovery par bhi depend karta hai; yeh plan weight gain predict nahi karta."));
  if (answers.goal === "lose-fat") notes.push(text("Keep strength work. Optional comfortable walks can add activity; food intake and consistency also affect fat loss. No exercise targets fat loss from one body area.", "शक्ति अभ्यास बनाए रखें। सहज चलना गतिविधि बढ़ा सकता है; भोजन और नियमितता भी असर डालते हैं। कोई व्यायाम एक हिस्से की चर्बी अलग से नहीं घटाता।", "Strength work rakho; optional easy walks activity badha sakti hain. Food aur consistency bhi matter karte hain. Ek body area ki fat exercise se target nahi hoti."));
  if (answers.weightKg !== undefined) notes.push(text("Your body weight is recorded only as an optional preference. It is not used to prescribe lifting weights, calorie targets or a medical plan.", "शरीर का वजन केवल वैकल्पिक जानकारी है। इससे उठाने का वजन, कैलोरी लक्ष्य या चिकित्सकीय योजना नहीं निकाली गई।", "Body weight optional info ke taur par record hua. Isse lifting weight, calorie target ya medical plan decide nahi hua."));
  if (answers.activity === "Running" && answers.minutes < 20) notes.push(text("For this short time window, the starter uses walking. Choose 20 minutes or more to include the introductory run–walk with warm-up and cool-down.", "कम समय के लिए चलना चुना है। शुरुआत और समापन सहित रन-वॉक के लिए 20 मिनट या अधिक चुनें।", "Short time window ke liye walking rakhi hai. Warm-up/cool-down ke saath run–walk ke liye 20+ minutes chuno."));
  if (answers.activity === "Running" && answers.minutes > runningMinutes(answers)) notes.push(text("Available time is not a measure of running fitness. This introductory session is capped at a comfortable starter duration; extra time is optional easy walking or rest, not additional jogging.", "उपलब्ध समय दौड़ने की क्षमता का माप नहीं है। यह शुरुआती सत्र सीमित है; बाकी समय चाहें तो हल्का चलें या आराम करें, अतिरिक्त दौड़ना ज़रूरी नहीं।", "Available time running fitness ka measure nahi. Starter session limited rakha hai; extra time optional easy walk ya rest hai, extra jogging nahi."));
  notes.push(text("Start gently, learn the movement and stop if it causes pain. Use a load you control with a few repetitions still possible; no test of maximum strength is needed.", "हल्के से शुरू करें, गति सीखें और दर्द हो तो रुकें। ऐसा वजन लें जिसमें कुछ दोहराव बाकी हों; अधिकतम ताकत की परीक्षा ज़रूरी नहीं।", "Easy start karo, movement seekho aur pain ho toh stop. Aisa load lo jisme kuch reps aur possible hon; max strength test ki need nahi."));
  if (["Gym", "Home", "Calisthenics"].includes(answers.activity)) notes.push(text("Allow a few easy warm-up minutes and practise a light set first. Rest about 60–120 seconds between strength sets, or longer until comfortable.", "पहले कुछ मिनट हल्का वार्म-अप और एक हल्का सेट करें। शक्ति सेटों के बीच लगभग 60–120 सेकंड या आराम महसूस होने तक रुकें।", "Pehle kuch easy warm-up minutes aur ek light practice set. Strength sets ke beech roughly 60–120 seconds, ya comfortable hone tak rest."));
  return result;
}
