/** Original starter catalogue. Coaching copy is introductory, not individual medical advice. */
export type Language = "en" | "hi" | "hinglish";
export type LocalText = Record<Language, string>;
export const text = (en: string, hi: string, hinglish: string): LocalText => ({ en, hi, hinglish });
export type Activity = "Gym" | "Home" | "Yoga" | "Running" | "Calisthenics";
export type SplitId = "paired" | "ppl" | "single" | "full-body";
export type EquipmentId = "dumbbells" | "barbell" | "bench" | "cable" | "chest-machine" | "leg-press" | "leg-curl" | "pull-up-bar" | "resistance-band" | "mat";
export type MuscleGroupId = "chest" | "back" | "shoulders" | "legs" | "biceps" | "triceps" | "core";
export type ExerciseUnit = "reps" | "seconds" | "minutes";
export type DemoKind = "bench-press" | "dumbbell-press" | "incline-press" | "floor-press";
export type Pattern = "horizontal-press" | "incline-press" | "chest-fly" | "triceps-extension" | "vertical-pull" | "row" | "back-activation" | "curl" | "overhead-press" | "lateral-raise" | "rear-delt" | "squat" | "hinge" | "glute-bridge" | "knee-flexion" | "calf-raise" | "core" | "mobility" | "breathing" | "walking" | "run-walk";

export type Exercise = {
  id: string;
  name: LocalText;
  primary: LocalText[];
  secondary: LocalText[];
  equipment: EquipmentId[];
  pattern: Pattern;
  groups: MuscleGroupId[];
  activities: Activity[];
  instructions: LocalText[];
  mistakes: LocalText[];
  sets: number;
  reps: number;
  unit: ExerciseUnit;
  weighted?: boolean;
  timed?: boolean;
  demo?: DemoKind;
  targetNote: LocalText;
  alternatives: string[];
};

export type RoutineTemplate = {
  id: string;
  title: LocalText;
  focus: LocalText;
  note: LocalText;
  durationMin: number;
  exerciseIds: string[];
};

export const ACTIVITIES: Activity[] = ["Gym", "Home", "Yoga", "Running", "Calisthenics"];
export const ACTIVITY_LABELS: Record<Activity, LocalText> = {
  Gym: text("Gym", "जिम", "Gym"),
  Home: text("Home workout", "घर पर व्यायाम", "Ghar par workout"),
  Yoga: text("Yoga", "योग", "Yoga"),
  Running: text("Running", "दौड़ना", "Running"),
  Calisthenics: text("Calisthenics", "शरीर के वजन से व्यायाम", "Bodyweight training"),
};

export const EQUIPMENT: { id: EquipmentId; label: LocalText }[] = [
  { id: "dumbbells", label: text("Dumbbells", "डम्बल", "Dumbbells") },
  { id: "barbell", label: text("Barbell + safe rack", "बारबेल और सुरक्षित रैक", "Barbell aur safe rack") },
  { id: "bench", label: text("Adjustable bench", "समायोजित होने वाली बेंच", "Adjustable bench") },
  { id: "cable", label: text("Cable station", "केबल मशीन", "Cable machine") },
  { id: "chest-machine", label: text("Chest press machine", "चेस्ट प्रेस मशीन", "Chest press machine") },
  { id: "leg-press", label: text("Leg press machine", "लेग प्रेस मशीन", "Leg press machine") },
  { id: "leg-curl", label: text("Leg curl machine", "लेग कर्ल मशीन", "Leg curl machine") },
  { id: "pull-up-bar", label: text("Secure pull-up bar", "मज़बूत पुल-अप बार", "Secure pull-up bar") },
  { id: "resistance-band", label: text("Resistance band", "रेज़िस्टेंस बैंड", "Resistance band") },
  { id: "mat", label: text("Exercise mat", "व्यायाम की चटाई", "Exercise mat") },
];

export const MUSCLE_GROUPS: { id: MuscleGroupId; label: LocalText }[] = [
  { id: "chest", label: text("Chest", "छाती", "Chest") },
  { id: "back", label: text("Back", "पीठ", "Back") },
  { id: "shoulders", label: text("Shoulders", "कंधे", "Shoulders") },
  { id: "legs", label: text("Legs", "पैर", "Legs") },
  { id: "biceps", label: text("Biceps", "बाइसेप्स", "Biceps") },
  { id: "triceps", label: text("Triceps", "ट्राइसेप्स", "Triceps") },
  { id: "core", label: text("Core", "पेट और धड़", "Core") },
];

export const SPLITS: { id: SplitId; title: LocalText; description: LocalText }[] = [
  { id: "paired", title: text("Two muscle groups", "दो मांसपेशी समूह", "Do muscle groups"), description: text("Chest + triceps · Back + biceps · Shoulders + legs", "छाती + ट्राइसेप्स · पीठ + बाइसेप्स · कंधे + पैर", "Chest + triceps · Back + biceps · Shoulders + legs") },
  { id: "ppl", title: text("Push / Pull / Legs", "पुश / पुल / पैर", "Push / Pull / Legs"), description: text("Pushing muscles · Pulling muscles · Lower body", "धक्का देने वाली मांसपेशियाँ · खींचने वाली मांसपेशियाँ · पैर", "Push muscles · Pull muscles · Legs") },
  { id: "single", title: text("One muscle group a day", "एक दिन, एक मांसपेशी समूह", "Ek din, ek muscle group"), description: text("Choose chest, back, shoulders, arms or legs", "छाती, पीठ, कंधे, बाज़ू या पैर चुनें", "Chest, back, shoulders, arms ya legs chuno") },
  { id: "full-body", title: text("Full body", "पूरा शरीर", "Full body"), description: text("A simple starting option when you are new", "नए लोगों के लिए शुरू करने का आसान विकल्प", "Naye ho? Yeh easy starting option hai") },
];

const M = {
  chest: text("Chest · pectoralis major", "छाती · पेक्टोरालिस मेजर", "Chest · pectoralis major"),
  upperChest: text("Upper chest emphasis", "छाती के ऊपरी भाग पर ज़ोर", "Upper chest par zyada focus"),
  triceps: text("Triceps", "ट्राइसेप्स", "Triceps"),
  frontShoulder: text("Front shoulders", "कंधे का अगला भाग", "Front shoulders"),
  sideShoulder: text("Side shoulders", "कंधे का बाहरी भाग", "Side shoulders"),
  rearShoulder: text("Rear shoulders", "कंधे का पिछला भाग", "Rear shoulders"),
  lats: text("Lats · sides of the back", "लैट्स · पीठ के दोनों तरफ", "Lats · back ke sides"),
  upperBack: text("Upper and middle back", "पीठ का ऊपरी और मध्य भाग", "Upper aur middle back"),
  biceps: text("Biceps", "बाइसेप्स", "Biceps"),
  forearms: text("Forearms", "कलाई से कोहनी तक का भाग", "Forearms"),
  quads: text("Front thighs · quads", "जाँघ का अगला भाग · क्वाड्स", "Front thighs · quads"),
  glutes: text("Glutes · hips", "कूल्हों की मांसपेशियाँ", "Glutes · hips"),
  hamstrings: text("Back thighs · hamstrings", "जाँघ का पिछला भाग · हैमस्ट्रिंग", "Back thighs · hamstrings"),
  calves: text("Calves", "पिंडलियाँ", "Calves"),
  core: text("Core · trunk stability", "पेट और धड़ की स्थिरता", "Core · body ko stable rakhna"),
  mobility: text("Comfortable mobility", "आरामदायक गतिशीलता", "Comfortable mobility"),
  breathing: text("Relaxed breathing", "सहज साँस", "Relaxed breathing"),
  cardio: text("Easy aerobic movement", "हल्का एरोबिक व्यायाम", "Easy cardio movement"),
};

const chestNote = text("A flat press trains the chest broadly, including the sternocostal region, with help from the triceps and front shoulders. It does not isolate a separate ‘middle chest’ muscle.", "फ्लैट प्रेस छाती के बड़े हिस्से, विशेषकर स्टर्नोकोस्टल भाग, को काम कराता है। ट्राइसेप्स और आगे के कंधे मदद करते हैं। अलग ‘मिडिल चेस्ट’ मांसपेशी नहीं होती।", "Flat press chest ko overall train karta hai, sternocostal area par emphasis ke saath. Triceps aur front shoulders bhi help karte hain; alag ‘middle chest’ muscle isolate nahi hoti.");
const inclineNote = text("An incline can shift emphasis toward the clavicular (upper) chest; the whole chest and front shoulders still contribute.", "ढलान वाली बेंच ऊपरी छाती पर ज़ोर बढ़ा सकती है; पूरी छाती और आगे के कंधे भी काम करते हैं।", "Incline se upper chest par focus badh sakta hai; baaki chest aur front shoulders bhi kaam karte hain.");
const defaultNote = text("These are the main working areas, not a precise measure of muscle activation. Choose a comfortable variation you can control.", "ये मुख्य काम करने वाले हिस्से हैं, मांसपेशियों की सक्रियता का सटीक माप नहीं। नियंत्रण में होने वाला आरामदायक विकल्प चुनें।", "Yeh main working areas hain, exact activation measurement nahi. Wahi variation chuno jo control mein ho.");

type Coaching = { steps: LocalText[]; mistakes: LocalText[] };
const PRESS: Coaching = {
  steps: [text("Lower slowly with wrists above elbows and shoulders supported.", "कलाई को कोहनी के ऊपर रखें और धीरे नीचे लाएँ। कंधों को सहारा दें।", "Wrists elbows ke upar rakho; shoulders supported aur lowering slow rakho."), text("Breathe out as you press; finish without forcing the elbows.", "ऊपर धकेलते समय साँस छोड़ें; कोहनी को ज़बरदस्ती न तानें।", "Press karte waqt saans bahar; elbows ko force se lock mat karo.")],
  mistakes: [text("Bouncing the weight or rushing the lowering phase.", "वजन उछालना या जल्दी नीचे लाना।", "Weight bounce karna ya jaldi neeche laana."), text("Using a load you cannot control or flaring elbows fully sideways.", "बेकाबू वजन या कोहनियाँ पूरी तरह बाहर फैलाना।", "Control se bahar weight ya elbows ko poora side mein kholna.")],
};
const PUSH_UP: Coaching = {
  steps: [text("Bend the elbows on a comfortable diagonal and lower the chest toward the wall or floor. Keep hips in line with the shoulders.", "कोहनी आरामदायक तिरछी दिशा में मोड़ें और छाती दीवार या फर्श की तरफ लाएँ। कूल्हे और कंधे एक सीध में रखें।", "Elbows comfortable diagonal mein bend karo, chest wall ya floor ki taraf lao. Hips aur shoulders line mein rakho."), text("Push the surface away as you breathe out, keeping the body in one line.", "साँस छोड़ते हुए सतह को दूर धकेलें और शरीर सीधा रखें।", "Saans bahar chhodkar surface ko push karo; body ek line mein rakho.")],
  mistakes: [text("Letting the hips sag or leaving them behind as the chest moves.", "कूल्हे नीचे गिराना या छाती के साथ न हिलाना।", "Hips sag hone dena ya chest move karte waqt hips peeche chhodna."), text("Flaring elbows fully sideways or forcing a painful depth.", "कोहनी पूरी बाहर खोलना या दर्द वाली गहराई तक जाना।", "Elbows poora side mein kholna ya painful depth force karna.")],
};
const CUES: Record<Pattern, Coaching> = {
  "horizontal-press": PRESS,
  "incline-press": PRESS,
  "chest-fly": {
    steps: [text("Keep a small bend in the elbows and bring the hands together smoothly.", "कोहनी थोड़ी मुड़ी रखें और हाथ धीरे साथ लाएँ।", "Elbows halka bend, haath smoothly saath lao."), text("Return only as far as the shoulders feel comfortable.", "कंधे जितना आराम से अनुमति दें, उतना ही पीछे जाएँ।", "Shoulders ko jitna comfortable lage, utna hi peeche jao.")],
    mistakes: [text("Locking elbows straight.", "कोहनियाँ पूरी सीधी करके जाम करना।", "Elbows straight lock karna."), text("Pulling into a deep or painful stretch.", "बहुत गहरे या दर्द वाले खिंचाव में जाना।", "Bahut deep ya painful stretch lena.")],
  },
  "triceps-extension": {
    steps: [text("Keep the upper arms steady while straightening the elbows.", "ऊपरी बाज़ू स्थिर रखते हुए कोहनी सीधी करें।", "Upper arms stable rakho, elbows se straighten karo."), text("Return slowly without shrugging or holding your breath.", "कंधे उठाए या साँस रोके बिना धीरे वापस आएँ।", "Shoulders shrug kiye bina aur saans normal rakhkar dheere wapas aao.")],
    mistakes: [text("Swinging the whole arm to move the weight.", "वजन उठाने के लिए पूरा बाज़ू झुलाना।", "Weight ke liye poora arm swing karna."), text("Arching the back to finish a repetition.", "दोहराव पूरा करने के लिए कमर मोड़ना।", "Rep finish karne ke liye lower back arch karna.")],
  },
  "vertical-pull": {
    steps: [text("Pull the elbows down toward your sides, keeping the chest comfortable.", "छाती सहज रखते हुए कोहनियाँ नीचे अपनी तरफ खींचें।", "Chest comfortable rakho, elbows ko neeche sides ki taraf lao."), text("Return slowly until the arms extend comfortably.", "बाज़ू आराम से सीधे होने तक धीरे वापस जाएँ।", "Arms comfortable extend hone tak slow wapas jao.")],
    mistakes: [text("Pulling the bar behind the neck.", "बार को गर्दन के पीछे खींचना।", "Bar ko neck ke peeche kheenchna."), text("Leaning far back or jerking the weight.", "बहुत पीछे झुकना या वजन को झटका देना।", "Bahut peeche lean karna ya weight jerk karna.")],
  },
  row: {
    steps: [text("Draw elbows back without shrugging the shoulders.", "कंधे उठाए बिना कोहनियाँ पीछे खींचें।", "Shoulders shrug kiye bina elbows peeche kheecho."), text("Release slowly and keep the trunk still.", "धीरे छोड़ें और धड़ स्थिर रखें।", "Slow release karo aur torso stable rakho.")],
    mistakes: [text("Twisting the body to lift more weight.", "ज़्यादा वजन उठाने के लिए शरीर घुमाना।", "Extra weight ke liye body twist karna."), text("Rounding the back or pulling with a jerk.", "पीठ गोल करना या झटके से खींचना।", "Back round karna ya jerk se pull karna.")],
  },
  "back-activation": {
    steps: [text("Draw the elbows slightly back and gently bring shoulder blades together.", "कोहनी थोड़ा पीछे लें और कंधों की हड्डियाँ हल्के से पास लाएँ।", "Elbows halka peeche aur shoulder blades gently saath lao."), text("Release the squeeze slowly without lifting the head.", "सिर उठाए बिना दबाव धीरे छोड़ें।", "Head uthaye bina squeeze slowly release karo.")],
    mistakes: [text("Lifting the neck high.", "गर्दन बहुत ऊँची उठाना।", "Neck bahut high uthana."), text("Arching the lower back.", "कमर को बहुत मोड़ना।", "Lower back ko arch karna.")],
  },
  curl: {
    steps: [text("Bend the elbows while keeping upper arms close to the sides.", "ऊपरी बाज़ू शरीर के पास रखते हुए कोहनी मोड़ें।", "Upper arms sides ke paas, elbows bend karo."), text("Lower under control and keep wrists comfortable.", "नियंत्रण के साथ नीचे लाएँ और कलाई सहज रखें।", "Control se neeche lao, wrists comfortable rakho.")],
    mistakes: [text("Swinging the hips or leaning back.", "कूल्हे झुलाना या पीछे झुकना।", "Hips swing karna ya peeche lean karna."), text("Bending the wrists to finish the curl.", "कर्ल पूरा करने के लिए कलाई मोड़ना।", "Curl finish karne ke liye wrist bend karna.")],
  },
  "overhead-press": {
    steps: [text("Press up in a comfortable path while keeping the ribs steady.", "पसलियाँ स्थिर रखते हुए आरामदायक दिशा में ऊपर धकेलें।", "Ribs stable rakho, comfortable path mein upar press karo."), text("Lower slowly to a comfortable shoulder height.", "आरामदायक कंधे की ऊँचाई तक धीरे नीचे लाएँ।", "Comfortable shoulder height tak slow neeche lao.")],
    mistakes: [text("Arching the back to push overhead.", "ऊपर धकेलने के लिए कमर मोड़ना।", "Overhead press ke liye back arch karna."), text("Forcing through shoulder pain.", "कंधे में दर्द होने पर भी ज़ोर लगाना।", "Shoulder pain ke through force karna.")],
  },
  "lateral-raise": {
    steps: [text("Raise the arms slightly forward of your sides with soft elbows.", "कोहनी हल्की मुड़ी रखकर बाज़ू शरीर के थोड़ा आगे से उठाएँ।", "Soft elbows rakho, arms sides se thoda aage raise karo."), text("Stop around shoulder height and lower slowly.", "कंधे की ऊँचाई के आसपास रुकें और धीरे नीचे लाएँ।", "Shoulder height ke aas-paas stop, slow neeche lao.")],
    mistakes: [text("Shrugging toward the ears.", "कंधे कानों तक उठाना।", "Shoulders ears tak shrug karna."), text("Swinging heavy weights upward.", "भारी वजन झुलाकर उठाना।", "Heavy weights swing karke uthana.")],
  },
  "rear-delt": {
    steps: [text("Open the arms gently without lifting the shoulders toward the ears.", "कंधे कानों की तरफ उठाए बिना बाज़ू धीरे खोलें।", "Shoulders ears ki taraf na uthao; arms gently kholo."), text("Return slowly, keeping the trunk still.", "धड़ स्थिर रखते हुए धीरे वापस लाएँ।", "Torso stable rakho aur slowly wapas lao.")],
    mistakes: [text("Using momentum or a deep back arch.", "झटका लगाना या कमर बहुत मोड़ना।", "Momentum lena ya back arch karna."), text("Forcing arms far behind the body.", "बाज़ू शरीर के बहुत पीछे ले जाना।", "Arms ko bahut peeche force karna.")],
  },
  squat: {
    steps: [text("Bend the hips and knees; let knees follow the toes.", "कूल्हे और घुटने मोड़ें; घुटने पंजों की दिशा में रखें।", "Hips aur knees bend karo; knees toes ki direction mein rakho."), text("Push through the whole foot to stand smoothly.", "पूरे तलवे से ज़ोर देकर धीरे खड़े हों।", "Poore foot se push karke smoothly stand karo.")],
    mistakes: [text("Going deeper than you can control.", "नियंत्रण से ज़्यादा नीचे बैठना।", "Control se zyada deep jaana."), text("Letting heels lift or knees collapse inward.", "एड़ियाँ उठना या घुटने अंदर गिरना।", "Heels lift hona ya knees andar girna.")],
  },
  hinge: {
    steps: [text("Keep knees soft and move the hips back with a long back.", "घुटने हल्के मोड़कर पीठ स्थिर रखते हुए कूल्हे पीछे करें।", "Knees soft, back long rakho aur hips peeche bhejo."), text("Stand by bringing the hips forward; keep weights close.", "वजन पास रखते हुए कूल्हे आगे लाकर खड़े हों।", "Weights body ke paas, hips aage laakar stand karo.")],
    mistakes: [text("Rounding the back to reach the floor.", "फर्श तक पहुँचने के लिए पीठ गोल करना।", "Floor tak pahunchne ke liye back round karna."), text("Turning the movement into a deep squat.", "इस गति को गहरे स्क्वाट में बदल देना।", "Movement ko deep squat bana dena.")],
  },
  "glute-bridge": {
    steps: [text("Press through the feet and raise the hips gently.", "तलवों से ज़ोर देकर कूल्हे धीरे उठाएँ।", "Feet se push karke hips gently uthao."), text("Lower with control while keeping the ribs relaxed.", "पसलियाँ सहज रखकर नियंत्रण के साथ नीचे आएँ।", "Ribs relaxed rakho aur control se neeche aao.")],
    mistakes: [text("Lifting by arching the lower back.", "कमर मोड़कर कूल्हे उठाना।", "Lower back arch karke lift karna."), text("Pushing through the neck.", "गर्दन पर ज़ोर देना।", "Neck par pressure dena.")],
  },
  "knee-flexion": {
    steps: [text("Bend the knees smoothly against the pad.", "पैड के दबाव के विरुद्ध घुटने धीरे मोड़ें।", "Pad ke against knees smoothly bend karo."), text("Straighten slowly without slamming the stack.", "वजन की प्लेटें टकराए बिना धीरे सीधा करें।", "Weight stack slam kiye bina slow straighten karo.")],
    mistakes: [text("Lifting hips away from the support.", "कूल्हे सहारे से उठाना।", "Hips support se uthana."), text("Using a machine that does not fit your knees.", "घुटनों के अनुसार समायोजित न हुई मशीन उपयोग करना।", "Knees ke hisaab se machine adjust na karna.")],
  },
  "calf-raise": {
    steps: [text("Lift the heels slowly, keeping the ankles aligned.", "टखने सीधे रखते हुए एड़ियाँ धीरे उठाएँ।", "Ankles aligned rakho, heels slow uthao."), text("Lower the heels gently to the floor.", "एड़ियाँ धीरे फर्श पर रखें।", "Heels gently floor par lao.")],
    mistakes: [text("Bouncing quickly.", "तेज़ी से उछलना।", "Jaldi bounce karna."), text("Rolling the ankles out to the sides.", "टखनों को बाहर मोड़ना।", "Ankles ko side mein roll karna.")],
  },
  core: {
    steps: [text("Keep breathing and hold the trunk steady as you move or hold.", "साँस लेते रहें और गति या स्थिति में धड़ स्थिर रखें।", "Saans normal, move ya hold karte waqt torso stable rakho."), text("Use a shorter range or rest when control starts to fade.", "नियंत्रण कम हो तो गति छोटी करें या आराम लें।", "Control kam ho toh range chhoti karo ya rest lo.")],
    mistakes: [text("Holding your breath.", "साँस रोकना।", "Saans rokna."), text("Letting the back sag or forcing a long hold.", "कमर ढीली छोड़ना या ज़बरदस्ती देर तक रोकना।", "Back sag hone dena ya long hold force karna.")],
  },
  mobility: {
    steps: [text("Move within a gentle, comfortable range.", "हल्की और आरामदायक सीमा में गति करें।", "Gentle aur comfortable range mein move karo."), text("Breathe normally and return slowly.", "सहज साँस लें और धीरे वापस आएँ।", "Normal breathe karo aur slow wapas aao.")],
    mistakes: [text("Pushing into pain or bouncing.", "दर्द तक ज़ोर लगाना या उछलना।", "Pain tak push karna ya bounce karna."), text("Comparing your range with someone else's.", "अपनी गति की सीमा की दूसरों से तुलना करना।", "Apni range ko doosron se compare karna.")],
  },
  breathing: {
    steps: [text("Let the breath flow at an easy, natural pace.", "साँस को सहज और स्वाभाविक गति से चलने दें।", "Saans ko easy aur natural pace par aane do."), text("Relax the jaw and shoulders; no breath-holding is needed.", "जबड़ा और कंधे ढीले करें; साँस रोकने की ज़रूरत नहीं।", "Jaw aur shoulders relax; breath hold ki zaroorat nahi.")],
    mistakes: [text("Forcing deep or rapid breaths.", "ज़बरदस्ती गहरी या तेज़ साँस लेना।", "Deep ya fast breaths force karna."), text("Continuing if you feel dizzy.", "चक्कर आने पर भी जारी रखना।", "Dizzy feel hone par continue karna.")],
  },
  walking: {
    steps: [text("Walk at a pace where you can speak comfortably.", "ऐसी गति से चलें जिसमें आराम से बात कर सकें।", "Aisi pace rakho jahan comfortably baat kar sako."), text("Start and finish gently; slow down whenever needed.", "धीरे शुरू और समाप्त करें; ज़रूरत पर गति घटाएँ।", "Easy start aur finish; zaroorat par slow ho jao.")],
    mistakes: [text("Chasing speed before comfort.", "आराम से पहले तेज़ी के पीछे जाना।", "Comfort se pehle speed chase karna."), text("Ignoring an uneven or unsafe route.", "असमान या असुरक्षित रास्ते की अनदेखी करना।", "Unsafe ya uneven route ignore karna.")],
  },
  "run-walk": {
    steps: [text("Alternate one easy minute of jogging with two minutes of walking.", "एक मिनट हल्की जॉगिंग और दो मिनट चलना बारी-बारी करें।", "1 minute easy jog, phir 2 minutes walk alternate karo."), text("Keep a conversational pace; walk the whole block if needed.", "बात कर सकने वाली गति रखें; ज़रूरत हो तो पूरा समय चलें।", "Talking pace rakho; zaroorat ho toh poora block walk karo.")],
    mistakes: [text("Sprinting the jogging intervals.", "जॉगिंग के हिस्से में तेज़ दौड़ना।", "Jog intervals mein sprint karna."), text("Adding distance and speed at the same time.", "एक साथ दूरी और गति बढ़ाना।", "Distance aur speed ek saath badhana.")],
  },
};

type Seed = Pick<Exercise, "id" | "name" | "primary" | "equipment" | "pattern" | "groups"> & Partial<Exercise> & { setup: LocalText };
function exercise(seed: Seed): Exercise {
  const { setup, ...data } = seed;
  const coaching = seed.pattern === "horizontal-press" && seed.equipment.length === 0 ? PUSH_UP : CUES[seed.pattern];
  return {
    secondary: [], activities: ["Gym", "Home"], sets: 2, reps: 10, unit: "reps", alternatives: [], targetNote: defaultNote,
    instructions: [setup, ...coaching.steps], mistakes: coaching.mistakes,
    ...data,
  };
}

export const EXERCISES: Exercise[] = [
  exercise({id:"barbell-bench-press",name:text("Barbell bench press","बारबेल बेंच प्रेस","Barbell bench press"),primary:[M.chest],secondary:[M.triceps,M.frontShoulder],equipment:["barbell","bench"],pattern:"horizontal-press",groups:["chest"],weighted:true,demo:"bench-press",targetNote:chestNote,alternatives:["dumbbell-bench-press","chest-press-machine","dumbbell-floor-press","band-chest-press","knee-push-up","wall-push-up"],setup:text("Lie on a flat bench, feet planted. Have a spotter or correctly set safety arms before unracking.","समतल बेंच पर लेटें, पैर जमाएँ। बार निकालने से पहले सहायक या सही ऊँचाई पर सुरक्षा रैक रखें।","Flat bench par leto, feet planted. Bar nikaalne se pehle spotter ya correctly set safety arms rakho.")}),
  exercise({id:"dumbbell-bench-press",name:text("Dumbbell bench press","डम्बल बेंच प्रेस","Dumbbell bench press"),primary:[M.chest],secondary:[M.triceps,M.frontShoulder],equipment:["dumbbells","bench"],pattern:"horizontal-press",groups:["chest"],weighted:true,demo:"dumbbell-press",targetNote:chestNote,alternatives:["chest-press-machine","dumbbell-floor-press","barbell-bench-press","band-chest-press","knee-push-up","wall-push-up"],setup:text("Lie on a flat bench with feet grounded and dumbbells beside the chest.","समतल बेंच पर लेटें, पैर ज़मीन पर और डम्बल छाती के पास रखें।","Flat bench par leto, feet ground par aur dumbbells chest ke paas rakho.")}),
  exercise({id:"incline-dumbbell-press",name:text("Incline dumbbell press","इनक्लाइन डम्बल प्रेस","Incline dumbbell press"),primary:[M.chest,M.upperChest],secondary:[M.triceps,M.frontShoulder],equipment:["dumbbells","bench"],pattern:"incline-press",groups:["chest"],weighted:true,demo:"incline-press",targetNote:inclineNote,alternatives:["incline-barbell-press"],setup:text("Use a modest bench incline, roughly 15–30°, with feet supported.","बेंच को लगभग 15–30° की हल्की ढलान पर रखें और पैर टिकाएँ।","Bench ko roughly 15–30° incline par rakho aur feet support karo.")}),
  exercise({id:"incline-barbell-press",name:text("Incline barbell press","इनक्लाइन बारबेल प्रेस","Incline barbell press"),primary:[M.chest,M.upperChest],secondary:[M.triceps,M.frontShoulder],equipment:["barbell","bench"],pattern:"incline-press",groups:["chest"],weighted:true,targetNote:inclineNote,alternatives:["incline-dumbbell-press"],setup:text("Set a modest incline around 15–30°. Use a spotter or correctly set safety arms, and learn the rack setup before lifting.","बेंच लगभग 15–30° पर रखें। सहायक या सही सुरक्षा रैक उपयोग करें और उठाने से पहले रैक का सेटअप सीखें।","Bench roughly 15–30° par rakho. Spotter ya correctly set safety arms use karo aur rack setup pehle seekho.")}),
  exercise({id:"chest-press-machine",name:text("Machine chest press","मशीन चेस्ट प्रेस","Machine chest press"),primary:[M.chest],secondary:[M.triceps,M.frontShoulder],equipment:["chest-machine"],pattern:"horizontal-press",groups:["chest"],weighted:true,targetNote:chestNote,alternatives:["dumbbell-bench-press","dumbbell-floor-press","band-chest-press","wall-push-up"],setup:text("Adjust the seat so handles are around chest height and your back is supported.","सीट ऐसी रखें कि हैंडल छाती की ऊँचाई पर हों और पीठ को सहारा मिले।","Seat adjust karo: handles chest height par aur back supported ho.")}),
  exercise({id:"dumbbell-floor-press",name:text("Dumbbell floor press","फर्श पर डम्बल प्रेस","Dumbbell floor press"),primary:[M.chest],secondary:[M.triceps,M.frontShoulder],equipment:["dumbbells"],pattern:"horizontal-press",groups:["chest"],weighted:true,demo:"floor-press",targetNote:text("The floor limits how far the upper arms lower. It is a chest-press alternative, with a different range of motion from a bench.","फर्श बाज़ू नीचे जाने की सीमा तय करता है। यह चेस्ट प्रेस का विकल्प है, लेकिन बेंच से गति की सीमा अलग है।","Floor upper arms ko zyada neeche nahi jaane deta. Chest press alternative hai, bench jaisi full range nahi."),alternatives:["dumbbell-bench-press","band-chest-press","knee-push-up","wall-push-up"],setup:text("Lie on the floor, knees bent, with dumbbells above the chest. Let upper arms touch down gently.","फर्श पर घुटने मोड़कर लेटें। डम्बल छाती के ऊपर रखें और बाज़ू हल्के से फर्श छुएँ।","Floor par knees bent karke leto. Dumbbells chest ke upar, upper arms gently floor touch karein.")}),
  exercise({id:"wall-push-up",name:text("Wall push-up","दीवार पर पुश-अप","Wall push-up"),primary:[M.chest],secondary:[M.triceps,M.frontShoulder],equipment:[],pattern:"horizontal-press",groups:["chest"],activities:["Gym","Home","Calisthenics"],alternatives:["knee-push-up","push-up","band-chest-press"],setup:text("Place hands on a clear wall at chest height. Step back slightly and keep the body in one line.","हाथ साफ़ दीवार पर छाती की ऊँचाई पर रखें। थोड़ा पीछे जाएँ और शरीर सीधा रखें।","Clear wall par chest height pe hands rakho. Thoda peeche jao, body ek line mein.")}),
  exercise({id:"knee-push-up",name:text("Knee push-up","घुटनों पर पुश-अप","Knee push-up"),primary:[M.chest],secondary:[M.triceps,M.core],equipment:[],pattern:"horizontal-press",groups:["chest"],activities:["Gym","Home","Calisthenics"],reps:8,alternatives:["wall-push-up","push-up","dumbbell-floor-press"],setup:text("Support yourself on hands and knees; keep a straight line from knees to shoulders.","हाथों और घुटनों पर सहारा लें; घुटने से कंधे तक शरीर सीधा रखें।","Hands aur knees par support lo; knees se shoulders tak straight line rakho.")}),
  exercise({id:"push-up",name:text("Push-up","पुश-अप","Push-up"),primary:[M.chest],secondary:[M.triceps,M.core],equipment:[],pattern:"horizontal-press",groups:["chest"],activities:["Gym","Home","Calisthenics"],reps:8,alternatives:["knee-push-up","wall-push-up","dumbbell-floor-press"],setup:text("Start on hands and toes. Brace gently; use the knee or wall version if the body sags.","हाथ और पंजों पर आएँ। धड़ स्थिर रखें; कमर झुके तो घुटने या दीवार वाला विकल्प लें।","Hands aur toes par start. Body sag ho toh knee ya wall version lo.")}),
  exercise({id:"cable-chest-fly",name:text("Cable chest fly","केबल चेस्ट फ्लाई","Cable chest fly"),primary:[M.chest],secondary:[M.frontShoulder],equipment:["cable"],pattern:"chest-fly",groups:["chest"],weighted:true,reps:12,alternatives:[],setup:text("Set handles near chest height and stand in a balanced split stance with a light load.","हैंडल छाती की ऊँचाई पर रखें; एक पैर थोड़ा आगे और हल्का वजन चुनें।","Handles chest ke paas set karo, split stance aur light load lo.")}),
  exercise({id:"band-chest-press",name:text("Band chest press","बैंड चेस्ट प्रेस","Band chest press"),primary:[M.chest],secondary:[M.triceps,M.frontShoulder],equipment:["resistance-band"],pattern:"horizontal-press",groups:["chest"],alternatives:["wall-push-up","knee-push-up","dumbbell-floor-press"],instructions:[text("Place an intact band across the upper back, below the shoulders, and hold an end in each hand.","सही बैंड कंधों के नीचे ऊपरी पीठ पर रखें और दोनों सिरे पकड़ें।","Intact band shoulders ke neeche upper back par, dono ends hands mein."),text("Stand steady and press the hands forward, keeping the ribs down and elbows on a comfortable diagonal.","स्थिर खड़े होकर हाथ आगे धकेलें; पसलियाँ स्थिर और कोहनी आरामदायक तिरछी दिशा में रखें।","Stable stand, hands forward press karo; ribs stable aur elbows comfortable diagonal mein."),text("Bring hands back slowly. Keep the band below the shoulders and stop if it slips or pinches.","हाथ धीरे वापस लाएँ। बैंड कंधों के नीचे रहे; फिसले या चुभे तो रुकें।","Hands slow wapas lao. Band shoulders ke neeche rahe; slip ya pinch ho toh stop.")],mistakes:[text("Letting the band ride onto the neck.","बैंड को गर्दन पर चढ़ने देना।","Band ko neck par chadhne dena."),text("Leaning the whole body forward to stretch the band.","बैंड खींचने के लिए पूरा शरीर आगे झुकाना।","Band stretch karne ke liye poori body aage lean karna.")],setup:text("Place an undamaged band across the upper back, below the shoulders, holding one end in each hand.","सही हालत वाला बैंड कंधों के नीचे ऊपरी पीठ पर रखें; दोनों सिरों को हाथों में पकड़ें।","Undamaged band upper back par shoulders ke neeche rakho, dono ends hands mein.")}),
  exercise({id:"triceps-pushdown",name:text("Cable triceps pushdown","केबल ट्राइसेप्स पुशडाउन","Cable triceps pushdown"),primary:[M.triceps],equipment:["cable"],pattern:"triceps-extension",groups:["triceps"],weighted:true,reps:12,alternatives:["dumbbell-kickback"],setup:text("Stand tall facing the cable, elbows beside the ribs and hands on the attachment.","केबल की तरफ सीधे खड़े हों; कोहनी पसलियों के पास और हाथ हैंडल पर रखें।","Cable ki taraf tall khade ho, elbows ribs ke paas aur hands attachment par.")}),
  exercise({id:"overhead-triceps-extension",name:text("Overhead dumbbell extension","सिर के ऊपर डम्बल एक्सटेंशन","Overhead dumbbell extension"),primary:[M.triceps],equipment:["dumbbells"],pattern:"triceps-extension",groups:["triceps"],weighted:true,reps:12,targetNote:text("All triceps heads help extend the elbow. The overhead position changes the demand on the long head; use a comfortable shoulder position.","ट्राइसेप्स के सभी भाग कोहनी सीधी करते हैं। सिर के ऊपर की स्थिति लंबे भाग पर माँग बदलती है; कंधे आरामदायक रखें।","Triceps ke sab heads elbow extend karte hain. Overhead position long head ki demand badalti hai; shoulders comfortable rakho."),alternatives:[],setup:text("Hold one light dumbbell securely overhead with both hands; keep ribs down.","एक हल्का डम्बल दोनों हाथों से सुरक्षित सिर के ऊपर पकड़ें; पसलियाँ स्थिर रखें।","Ek light dumbbell dono hands se securely overhead pakdo; ribs stable rakho.")}),
  exercise({id:"dumbbell-kickback",name:text("Dumbbell triceps kickback","डम्बल ट्राइसेप्स किकबैक","Dumbbell triceps kickback"),primary:[M.triceps],equipment:["dumbbells"],pattern:"triceps-extension",groups:["triceps"],weighted:true,reps:12,alternatives:["triceps-pushdown"],setup:text("Hinge slightly, brace one hand on your thigh and hold the upper arm beside the body.","थोड़ा आगे झुकें, एक हाथ जाँघ पर टिकाएँ और ऊपरी बाज़ू शरीर के पास रखें।","Thoda hinge karo, ek hand thigh par support aur upper arm body ke paas.")}),
  exercise({id:"close-grip-knee-push-up",name:text("Close-grip knee push-up","पास हाथों वाला घुटना पुश-अप","Close-grip knee push-up"),primary:[M.triceps,M.chest],secondary:[M.core],equipment:[],pattern:"horizontal-press",groups:["triceps","chest"],activities:["Gym","Home","Calisthenics"],reps:8,alternatives:["knee-push-up","wall-push-up"],targetNote:text("A compound chest-and-triceps option, not an exact substitute for an isolated cable extension.","छाती और ट्राइसेप्स का संयुक्त विकल्प; केबल एक्सटेंशन जैसा अलगाव नहीं।","Chest aur triceps dono ka compound option; cable extension ka exact isolation substitute nahi."),setup:text("Use the knee push-up position with hands around shoulder width, not a forced narrow diamond.","घुटना पुश-अप की स्थिति लें; हाथ कंधे जितने पास रखें, ज़बरदस्ती डायमंड न बनाएँ।","Knee push-up position, hands shoulder width ke aas-paas; forced diamond grip nahi.")}),
  exercise({id:"lat-pulldown",name:text("Lat pulldown","लैट पुलडाउन","Lat pulldown"),primary:[M.lats],secondary:[M.biceps,M.upperBack],equipment:["cable"],pattern:"vertical-pull",groups:["back"],weighted:true,alternatives:[],setup:text("Sit at a lat-pulldown station with the thigh pad secure; grip comfortably wider than shoulders.","लैट पुलडाउन मशीन पर बैठें, जाँघ का पैड सुरक्षित करें और आरामदायक पकड़ लें।","Lat-pulldown station par baitho, thigh pad secure aur comfortable grip rakho.")}),
  exercise({id:"seated-cable-row",name:text("Seated cable row","बैठकर केबल रो","Seated cable row"),primary:[M.upperBack,M.lats],secondary:[M.biceps],equipment:["cable"],pattern:"row",groups:["back"],weighted:true,alternatives:["one-arm-dumbbell-row","seated-band-row"],setup:text("Sit with feet supported, knees softly bent and the back comfortable and upright.","पैर टिकाकर बैठें, घुटने हल्के मुड़े और पीठ आराम से सीधी रखें।","Feet supported, knees soft aur back comfortably upright rakho.")}),
  exercise({id:"one-arm-dumbbell-row",name:text("One-arm dumbbell row","एक हाथ से डम्बल रो","One-arm dumbbell row"),primary:[M.lats,M.upperBack],secondary:[M.biceps],equipment:["dumbbells"],pattern:"row",groups:["back"],weighted:true,alternatives:["seated-cable-row","seated-band-row"],setup:text("Take a split stance and support the free hand on your front thigh. Repeat the listed reps on each side.","एक पैर आगे रखें, खाली हाथ आगे की जाँघ पर टिकाएँ। दिए गए दोहराव दोनों तरफ करें।","Split stance lo, free hand front thigh par support. Listed reps dono sides karo.")}),
  exercise({id:"seated-band-row",name:text("Seated resistance-band row","बैठकर बैंड रो","Seated band row"),primary:[M.upperBack,M.lats],secondary:[M.biceps],equipment:["resistance-band"],pattern:"row",groups:["back"],alternatives:["one-arm-dumbbell-row","seated-cable-row"],setup:text("Sit tall and loop an intact band securely around the middle of both feet; keep it away from the face.","सीधे बैठें और सही बैंड दोनों पैरों के मध्य में सुरक्षित लपेटें; चेहरे से दूर रखें।","Tall baitho, intact band dono feet ke middle mein securely loop karo; face se door.")}),
  exercise({id:"prone-w-raise",name:text("Prone W raise","पेट के बल W रेज़","Prone W raise"),primary:[M.upperBack,M.rearShoulder],equipment:[],pattern:"back-activation",groups:["back","shoulders"],activities:["Gym","Home","Calisthenics"],reps:8,alternatives:[],targetNote:text("A light back-control exercise. It does not replace the resistance or vertical pulling of a row or pulldown.","पीठ के नियंत्रण का हल्का अभ्यास। यह रो या पुलडाउन के प्रतिरोध का बराबर विकल्प नहीं है।","Light back-control drill hai; row ya pulldown ke resistance ka equal replacement nahi."),setup:text("Lie face down with forehead resting comfortably and elbows bent into a W shape.","पेट के बल लेटें, माथा आराम से टिकाएँ और कोहनी W आकार में मोड़ें।","Pet ke bal leto, forehead comfortable aur elbows W shape mein.")}),
  exercise({id:"dumbbell-curl",name:text("Dumbbell biceps curl","डम्बल बाइसेप्स कर्ल","Dumbbell biceps curl"),primary:[M.biceps],secondary:[M.forearms],equipment:["dumbbells"],pattern:"curl",groups:["biceps"],weighted:true,reps:12,alternatives:["hammer-curl","band-curl"],setup:text("Stand comfortably with palms facing forward and a light dumbbell in each hand.","आराम से खड़े हों; हथेलियाँ आगे और दोनों हाथों में हल्के डम्बल रखें।","Comfortable stand, palms forward aur light dumbbells dono hands mein.")}),
  exercise({id:"hammer-curl",name:text("Hammer curl","हैमर कर्ल","Hammer curl"),primary:[M.biceps,M.forearms],equipment:["dumbbells"],pattern:"curl",groups:["biceps"],weighted:true,reps:12,alternatives:["dumbbell-curl","band-curl"],setup:text("Stand with thumbs facing forward and palms facing your sides.","अंगूठे आगे और हथेलियाँ शरीर की तरफ रखकर खड़े हों।","Thumbs forward aur palms sides ki taraf rakho.")}),
  exercise({id:"band-curl",name:text("Resistance-band curl","बैंड बाइसेप्स कर्ल","Band biceps curl"),primary:[M.biceps],secondary:[M.forearms],equipment:["resistance-band"],pattern:"curl",groups:["biceps"],reps:12,alternatives:["dumbbell-curl","hammer-curl"],setup:text("Stand securely on the middle of an intact band and hold both ends evenly.","सही बैंड के बीच में सुरक्षित खड़े हों और दोनों सिरे बराबर पकड़ें।","Intact band ke middle par securely stand karo, dono ends evenly pakdo.")}),
  exercise({id:"dumbbell-shoulder-press",name:text("Dumbbell shoulder press","डम्बल शोल्डर प्रेस","Dumbbell shoulder press"),primary:[M.frontShoulder,M.sideShoulder],secondary:[M.triceps],equipment:["dumbbells"],pattern:"overhead-press",groups:["shoulders"],weighted:true,alternatives:[],setup:text("Stand or sit steadily with light dumbbells near shoulder height and palms comfortable.","हल्के डम्बल कंधे की ऊँचाई पर लेकर स्थिर खड़े या बैठे रहें।", "Light dumbbells shoulder height par, stable stand ya sit aur comfortable grip.")}),
  exercise({id:"lateral-raise",name:text("Dumbbell lateral raise","डम्बल लेटरल रेज़","Dumbbell lateral raise"),primary:[M.sideShoulder],equipment:["dumbbells"],pattern:"lateral-raise",groups:["shoulders"],weighted:true,reps:12,alternatives:[],setup:text("Stand tall with very light dumbbells at the sides and relaxed shoulders.","बहुत हल्के डम्बल बाज़ू में रखें, सीधे खड़े हों और कंधे सहज रखें।","Very light dumbbells sides mein, tall stand aur shoulders relaxed.")}),
  exercise({id:"reverse-fly",name:text("Dumbbell reverse fly","डम्बल रिवर्स फ्लाई","Dumbbell reverse fly"),primary:[M.rearShoulder,M.upperBack],equipment:["dumbbells"],pattern:"rear-delt",groups:["shoulders","back"],weighted:true,reps:12,alternatives:["band-pull-apart"],setup:text("Hinge at the hips with a comfortable back and light dumbbells below the shoulders.","पीठ सहज रखते हुए कूल्हों से झुकें और हल्के डम्बल कंधों के नीचे रखें।","Hips se hinge, back comfortable aur light dumbbells shoulders ke neeche.")}),
  exercise({id:"band-pull-apart",name:text("Band pull-apart","बैंड पुल-अपार्ट","Band pull-apart"),primary:[M.rearShoulder,M.upperBack],equipment:["resistance-band"],pattern:"rear-delt",groups:["shoulders","back"],reps:12,alternatives:["reverse-fly"],setup:text("Hold a light intact band in front of the chest with a comfortable grip width.","हल्का और सही बैंड छाती के सामने आरामदायक चौड़ाई से पकड़ें।","Light intact band chest ke saamne comfortable grip width par pakdo.")}),
  exercise({id:"bodyweight-squat",name:text("Bodyweight squat","बिना वजन स्क्वाट","Bodyweight squat"),primary:[M.quads,M.glutes],secondary:[M.core],equipment:[],pattern:"squat",groups:["legs"],activities:["Gym","Home","Calisthenics"],alternatives:["goblet-squat","leg-press"],setup:text("Stand with feet around shoulder width; keep a stable support nearby if balance is difficult.","पैर कंधे जितने खोलें; संतुलन कठिन लगे तो पास मज़बूत सहारा रखें।","Feet shoulder width ke aas-paas; balance difficult ho toh stable support paas rakho.")}),
  exercise({id:"goblet-squat",name:text("Goblet squat","गोब्लेट स्क्वाट","Goblet squat"),primary:[M.quads,M.glutes],secondary:[M.core],equipment:["dumbbells"],pattern:"squat",groups:["legs"],weighted:true,alternatives:["bodyweight-squat","leg-press"],setup:text("Hold one manageable dumbbell close to the chest, standing with feet comfortable.","एक नियंत्रित डम्बल छाती के पास रखें और आरामदायक दूरी पर पैर रखें।","Manageable dumbbell chest ke paas, feet comfortable distance par.")}),
  exercise({id:"dumbbell-rdl",name:text("Dumbbell Romanian deadlift","डम्बल रोमानियन डेडलिफ्ट","Dumbbell Romanian deadlift"),primary:[M.hamstrings,M.glutes],secondary:[M.core],equipment:["dumbbells"],pattern:"hinge",groups:["legs"],weighted:true,alternatives:[],setup:text("Stand with light dumbbells in front of the thighs and feet about hip width.","हल्के डम्बल जाँघों के आगे रखें और पैर कूल्हे जितने खोलें।","Light dumbbells thighs ke saamne, feet hip width par.")}),
  exercise({id:"glute-bridge",name:text("Glute bridge","ग्लूट ब्रिज","Glute bridge"),primary:[M.glutes],secondary:[M.hamstrings,M.core],equipment:[],pattern:"glute-bridge",groups:["legs"],activities:["Gym","Home","Calisthenics"],reps:12,alternatives:[],setup:text("Lie on the back with knees bent and feet flat about hip width apart.","पीठ के बल लेटें, घुटने मोड़ें और तलवे कूल्हे की चौड़ाई पर रखें।","Back par leto, knees bent, feet hip width aur flat.")}),
  exercise({id:"reverse-lunge",name:text("Supported reverse lunge","सहारे से रिवर्स लंज","Supported reverse lunge"),primary:[M.quads,M.glutes],secondary:[M.core],equipment:[],pattern:"squat",groups:["legs"],activities:["Gym","Home","Calisthenics"],reps:8,alternatives:["bodyweight-squat","goblet-squat"],setup:text("Hold a stable support and step one foot back. Do the listed reps on each side.","मज़बूत सहारा पकड़ें और एक पैर पीछे रखें। दिए गए दोहराव दोनों तरफ करें।","Stable support pakdo, ek foot peeche. Listed reps dono sides karo.")}),
  exercise({id:"leg-press",name:text("Leg press","लेग प्रेस","Leg press"),primary:[M.quads,M.glutes],equipment:["leg-press"],pattern:"squat",groups:["legs"],weighted:true,alternatives:["goblet-squat","bodyweight-squat"],setup:text("Ask for the machine setup first. Keep the back and hips supported and feet secure on the platform.","पहले मशीन का सही सेटअप समझें। पीठ और कूल्हे टिकाएँ और पैर प्लेटफॉर्म पर सुरक्षित रखें।","Pehle machine setup samjho. Back aur hips supported, feet platform par secure.")}),
  exercise({id:"leg-curl",name:text("Seated leg curl","बैठकर लेग कर्ल","Seated leg curl"),primary:[M.hamstrings],equipment:["leg-curl"],pattern:"knee-flexion",groups:["legs"],weighted:true,reps:12,alternatives:[],setup:text("Adjust the machine pivot to your knee and secure the thigh pad before starting.","मशीन का जोड़ घुटने के अनुसार रखें और जाँघ का पैड सुरक्षित करें।","Machine pivot knee ke hisaab se adjust, thigh pad secure karke start karo.")}),
  exercise({id:"calf-raise",name:text("Standing calf raise","खड़े होकर काफ़ रेज़","Standing calf raise"),primary:[M.calves],equipment:[],pattern:"calf-raise",groups:["legs"],activities:["Gym","Home","Calisthenics"],reps:12,alternatives:[],setup:text("Stand on a flat floor and hold a wall or stable support lightly for balance.","समतल फर्श पर खड़े हों और संतुलन के लिए दीवार या मज़बूत सहारा हल्के से पकड़ें।","Flat floor par stand, balance ke liye wall ya stable support lightly pakdo.")}),
  exercise({id:"dead-bug",name:text("Dead bug","डेड बग","Dead bug"),primary:[M.core],equipment:[],pattern:"core",groups:["core"],activities:["Gym","Home","Calisthenics"],reps:8,alternatives:["bird-dog","forearm-plank"],setup:text("Lie on the back with arms up and knees bent. Reach opposite arm and leg away, then alternate sides.","पीठ पर लेटें, हाथ ऊपर और घुटने मोड़े रखें। उलटा हाथ और पैर दूर करें, फिर तरफ बदलें।","Back par leto, arms up aur knees bent. Opposite arm-leg reach karo, phir sides badlo.")}),
  exercise({id:"bird-dog",name:text("Bird dog","बर्ड डॉग","Bird dog"),primary:[M.core],secondary:[M.glutes,M.upperBack],equipment:[],pattern:"core",groups:["core"],activities:["Gym","Home","Calisthenics"],reps:8,alternatives:["dead-bug","forearm-plank"],setup:text("Start on hands and knees. Slowly extend one arm and the opposite leg, then swap sides.","हाथ और घुटनों पर आएँ। एक हाथ और उलटा पैर धीरे बढ़ाएँ, फिर तरफ बदलें।","Hands-knees par aao. Ek arm aur opposite leg slowly extend, phir sides swap.")}),
  exercise({id:"forearm-plank",name:text("Short forearm plank","छोटा फोरआर्म प्लैंक","Short forearm plank"),primary:[M.core],secondary:[M.frontShoulder],equipment:[],pattern:"core",groups:["core"],activities:["Gym","Home","Calisthenics"],reps:20,unit:"seconds",timed:true,alternatives:["dead-bug","bird-dog"],setup:text("Place forearms under the shoulders and use knees or toes for support. Keep the body in one line.","बाज़ू कंधों के नीचे रखें और घुटने या पंजे टिकाएँ। शरीर सीधा रखें।","Forearms shoulders ke neeche, knees ya toes ka support. Body ek line mein.")}),
  exercise({id:"cat-cow",name:text("Cat–cow","मार्जरी-बितिलासन","Cat–cow"),primary:[M.mobility],equipment:[],pattern:"mobility",groups:["back","core"],activities:["Yoga","Home"],sets:1,reps:6,alternatives:[],setup:text("Start on hands and knees; gently alternate rounding and lengthening the spine with the breath.","हाथ और घुटनों पर आएँ; साँस के साथ रीढ़ को धीरे गोल और लंबा करें।","Hands-knees par aao; breath ke saath spine gently round aur lengthen karo.")}),
  exercise({id:"child-pose",name:text("Supported child's pose","सहारे के साथ बालासन","Supported child's pose"),primary:[M.mobility],equipment:[],pattern:"mobility",groups:["back","legs"],activities:["Yoga","Home"],sets:1,reps:30,unit:"seconds",timed:true,alternatives:[],setup:text("From kneeling, sit the hips gently back and rest the arms forward; skip if knees are uncomfortable.","घुटनों से कूल्हे धीरे पीछे बैठाएँ और हाथ आगे टिकाएँ; घुटने असहज हों तो छोड़ें।","Kneeling se hips gently peeche, arms aage rest. Knees uncomfortable ho toh skip karo.")}),
  exercise({id:"seated-breathing",name:text("Comfortable seated breathing","आराम से बैठकर साँस","Comfortable seated breathing"),primary:[M.breathing],equipment:[],pattern:"breathing",groups:[],activities:["Yoga","Home"],sets:1,reps:3,unit:"minutes",timed:true,alternatives:[],setup:text("Sit comfortably on a chair or the floor with the back supported if needed.","कुर्सी या फर्श पर आराम से बैठें; ज़रूरत हो तो पीठ को सहारा दें।","Chair ya floor par comfortable baitho; zaroorat ho toh back support lo.")}),
  exercise({id:"mountain-pose",name:text("Mountain pose","ताड़ासन","Mountain pose"),primary:[M.mobility],secondary:[M.core],equipment:[],pattern:"mobility",groups:["core"],activities:["Yoga"],sets:1,reps:30,unit:"seconds",timed:true,alternatives:[],setup:text("Stand with feet comfortable, weight spread across both feet and arms resting at the sides.","पैर आराम से रखें, वजन दोनों पैरों पर बाँटें और हाथ बाज़ू में सहज रखें।","Feet comfortable, weight dono feet par equal aur arms sides mein relaxed.")}),
  exercise({id:"easy-walk",name:text("Easy walk","आराम से चलना","Easy walk"),primary:[M.cardio],secondary:[M.calves,M.quads],equipment:[],pattern:"walking",groups:["legs"],activities:["Running","Home"],sets:1,reps:15,unit:"minutes",timed:true,alternatives:[],setup:text("Choose a clear route and comfortable shoes; begin with a few easy minutes.","साफ़ रास्ता और आरामदायक जूते चुनें; कुछ मिनट धीरे चलकर शुरू करें।","Clear route aur comfortable shoes chuno; kuch easy minutes se start karo.")}),
  exercise({id:"run-walk",name:text("Easy run–walk intervals","हल्की दौड़ और चाल","Easy run–walk intervals"),primary:[M.cardio],secondary:[M.quads,M.calves],equipment:[],pattern:"run-walk",groups:["legs"],activities:["Running"],sets:1,reps:15,unit:"minutes",timed:true,alternatives:["easy-walk"],setup:text("Warm up with five minutes of easy walking on a clear, even route.","साफ़ समतल रास्ते पर पाँच मिनट धीरे चलकर शुरुआत करें।","Clear even route par 5 minutes easy walk se warm-up karo.")}),
];

export const EXERCISE_BY_ID: Record<string, Exercise> = Object.fromEntries(EXERCISES.map((item) => [item.id, item]));
export const GYM_EQUIPMENT: EquipmentId[] = ["dumbbells", "barbell", "bench", "cable", "chest-machine", "leg-press", "leg-curl"];
export function hasEquipment(exercise: Exercise, available: readonly EquipmentId[]): boolean {
  return exercise.equipment.every((item) => available.includes(item));
}
export function getAlternatives(exerciseId: string, equipment?: readonly EquipmentId[]): Exercise[] {
  const source = EXERCISE_BY_ID[exerciseId];
  if (!source) return [];
  return source.alternatives.map((id) => EXERCISE_BY_ID[id]).filter((item): item is Exercise => Boolean(item) && (equipment === undefined || hasEquipment(item, equipment)));
}

const starterNote = text("Start with the listed session. The exercise library has more choices; you do not need to do them all.", "नीचे दिए सत्र से शुरू करें। लाइब्रेरी में और विकल्प हैं; सभी एक साथ करने की ज़रूरत नहीं।", "Listed session se start karo. Library mein aur choices hain; sab ek hi din nahi karne.");
function routine(id: string, title: LocalText, focus: LocalText, exerciseIds: string[], durationMin = 30, note = starterNote): RoutineTemplate {
  return { id, title, focus, exerciseIds, durationMin, note };
}
const PAIRED = [
  routine("paired-chest-triceps", text("Chest + Triceps", "छाती + ट्राइसेप्स", "Chest + Triceps"), text("Flat press · Upper-chest press · Elbow extensions", "फ्लैट प्रेस · ऊपरी छाती प्रेस · कोहनी एक्सटेंशन", "Flat press · Upper chest · Triceps"), ["dumbbell-bench-press", "incline-dumbbell-press", "triceps-pushdown", "overhead-triceps-extension"], 35),
  routine("paired-back-biceps", text("Back + Biceps", "पीठ + बाइसेप्स", "Back + Biceps"), text("Vertical pull · Row · Curls", "ऊपर से खींचना · रो · कर्ल", "Pulldown · Row · Curls"), ["lat-pulldown", "seated-cable-row", "dumbbell-curl", "hammer-curl"], 35),
  routine("paired-shoulders-legs", text("Shoulders + Legs", "कंधे + पैर", "Shoulders + Legs"), text("Squat · Hinge · Press · Side shoulders · Calves", "स्क्वाट · हिप हिंज · प्रेस · बाहरी कंधे · पिंडलियाँ", "Squat · Hinge · Shoulder press · Side raises · Calves"), ["goblet-squat", "dumbbell-rdl", "dumbbell-shoulder-press", "lateral-raise", "calf-raise"], 40),
];
const PPL = [
  routine("ppl-push", text("Push day", "पुश दिन", "Push day"), text("Chest · Shoulders · Triceps", "छाती · कंधे · ट्राइसेप्स", "Chest · Shoulders · Triceps"), ["dumbbell-bench-press", "dumbbell-shoulder-press", "lateral-raise", "triceps-pushdown"], 35),
  routine("ppl-pull", text("Pull day", "पुल दिन", "Pull day"), text("Back · Rear shoulders · Biceps", "पीठ · पिछले कंधे · बाइसेप्स", "Back · Rear shoulders · Biceps"), ["lat-pulldown", "seated-cable-row", "reverse-fly", "dumbbell-curl"], 35),
  routine("ppl-legs", text("Leg day", "पैरों का दिन", "Leg day"), text("Quads · Hamstrings · Glutes · Calves", "जाँघें · हैमस्ट्रिंग · कूल्हे · पिंडलियाँ", "Quads · Hamstrings · Glutes · Calves"), ["goblet-squat", "dumbbell-rdl", "leg-curl", "calf-raise"], 35),
];
const SINGLE = [
  routine("single-chest", text("Chest", "छाती", "Chest"), text("Flat press · Incline · Fly", "फ्लैट प्रेस · इनक्लाइन · फ्लाई", "Flat press · Incline · Fly"), ["dumbbell-bench-press", "incline-dumbbell-press", "cable-chest-fly"]),
  routine("single-back", text("Back", "पीठ", "Back"), text("Lats · Upper and middle back", "लैट्स · ऊपरी और मध्य पीठ", "Lats · Upper aur middle back"), ["lat-pulldown", "seated-cable-row", "reverse-fly"]),
  routine("single-legs", text("Legs", "पैर", "Legs"), text("Quads · Hamstrings · Glutes · Calves", "जाँघें · कूल्हे · पिंडलियाँ", "Quads · Hamstrings · Glutes · Calves"), ["goblet-squat", "dumbbell-rdl", "leg-curl", "calf-raise"], 35),
  routine("single-shoulders", text("Shoulders", "कंधे", "Shoulders"), text("Front · Side · Rear shoulders", "अगले · बाहरी · पिछले कंधे", "Front · Side · Rear shoulders"), ["dumbbell-shoulder-press", "lateral-raise", "reverse-fly"]),
  routine("single-biceps", text("Biceps", "बाइसेप्स", "Biceps"), text("Elbow flexion · Neutral-grip curl", "कोहनी मोड़ना · न्यूट्रल ग्रिप कर्ल", "Biceps curl · Hammer curl"), ["dumbbell-curl", "hammer-curl"], 20),
  routine("single-triceps", text("Triceps", "ट्राइसेप्स", "Triceps"), text("Arms by sides · Overhead position", "बाज़ू बगल में · सिर के ऊपर", "Arms sides par · Overhead extension"), ["triceps-pushdown", "overhead-triceps-extension"], 20),
  routine("single-core", text("Core", "पेट और धड़", "Core"), text("Controlled movement · Trunk stability", "नियंत्रित गति · धड़ की स्थिरता", "Controlled movement · Core stability"), ["dead-bug", "bird-dog", "forearm-plank"], 15),
];
const FULL = [
  routine("full-body-a", text("Full body A", "पूरा शरीर A", "Full body A"), text("Squat · Press · Row · Hip hinge", "स्क्वाट · प्रेस · रो · हिप हिंज", "Squat · Press · Row · Hip hinge"), ["goblet-squat", "dumbbell-bench-press", "one-arm-dumbbell-row", "dumbbell-rdl"], 30),
  routine("full-body-b", text("Full body B", "पूरा शरीर B", "Full body B"), text("Hinge · Chest press · Pull · Legs", "हिप हिंज · चेस्ट प्रेस · पुल · पैर", "Hinge · Chest press · Pull · Legs"), ["dumbbell-rdl", "chest-press-machine", "lat-pulldown", "reverse-lunge"], 30),
];
const HOME = [
  routine("home-foundation", text("Home foundation", "घर पर शुरुआत", "Ghar par start"), text("Legs · Chest · Hips · Core", "पैर · छाती · कूल्हे · धड़", "Legs · Chest · Hips · Core"), ["bodyweight-squat", "wall-push-up", "glute-bridge", "dead-bug"], 25),
  routine("home-control", text("Move with control", "नियंत्रण के साथ व्यायाम", "Control ke saath move"), text("Single-leg balance · Back control · Core", "एक पैर का संतुलन · पीठ का नियंत्रण · धड़", "Balance · Back control · Core"), ["reverse-lunge", "knee-push-up", "prone-w-raise", "bird-dog"], 25),
];
const YOGA = [
  routine("yoga-gentle", text("Gentle yoga start", "हल्के योग से शुरुआत", "Gentle yoga se start"), text("Breath · Spine movement · Comfortable rest", "साँस · रीढ़ की गति · आराम", "Breath · Gentle movement · Rest"), ["seated-breathing", "cat-cow", "child-pose", "mountain-pose"], 12, text("A short introduction to a few poses. Move slowly, rest between poses and skip uncomfortable positions.", "कुछ आसनों की छोटी शुरुआत। धीरे चलें, बीच में आराम करें और असहज स्थिति छोड़ें।", "Kuch poses ka short introduction. Slow move karo, beech mein rest aur uncomfortable poses skip karo.")),
  routine("yoga-pause", text("A quiet pause", "शांत विराम", "Ek quiet pause"), text("Easy breathing · Standing awareness", "सहज साँस · खड़े होने का संतुलन", "Easy breathing · Standing awareness"), ["seated-breathing", "mountain-pose", "cat-cow"], 10),
];
const RUNNING = [
  routine("running-walk", text("Build a walking habit", "चलने की आदत बनाएँ", "Walking habit banao"), text("Comfortable pace · Time on your feet", "आरामदायक गति · नियमित चलना", "Comfortable pace · Regular movement"), ["easy-walk"], 20),
  routine("running-run-walk", text("Your first run–walk", "पहली दौड़ और चाल", "Pehla run–walk"), text("Easy jogging · Walking breaks", "हल्की दौड़ · बीच में चलना", "Easy jog · Walking breaks"), ["run-walk"], 25),
];
const CALISTHENICS = [
  routine("calisthenics-start", text("Bodyweight basics", "शरीर के वजन से शुरुआत", "Bodyweight basics"), text("Push · Squat · Trunk control", "पुश · स्क्वाट · धड़ का नियंत्रण", "Push · Squat · Core control"), ["knee-push-up", "bodyweight-squat", "glute-bridge", "forearm-plank"], 25),
  routine("calisthenics-control", text("Control before complexity", "कठिनाई से पहले नियंत्रण", "Pehle control, phir difficulty"), text("Single-leg work · Back control · Core", "एक पैर का अभ्यास · पीठ और धड़ का नियंत्रण", "Single-leg · Back control · Core"), ["reverse-lunge", "push-up", "prone-w-raise", "bird-dog"], 25),
];

export function getRoutineTemplates(activity: Activity = "Gym", split: SplitId = "paired"): RoutineTemplate[] {
  const source = activity === "Home" ? HOME : activity === "Yoga" ? YOGA : activity === "Running" ? RUNNING : activity === "Calisthenics" ? CALISTHENICS : split === "ppl" ? PPL : split === "single" ? SINGLE : split === "full-body" ? FULL : PAIRED;
  return source.map((item) => ({ ...item, exerciseIds: [...item.exerciseIds] }));
}

export const TRAINING_SOURCES = [
  { title: "ACSM resistance-training guidance for healthy adults (2026)", url: "https://acsm.org/resistance-training-guidelines-update-2026/" },
  { title: "Resistance training position stand (2026)", url: "https://pubmed.ncbi.nlm.nih.gov/41843416/" },
  { title: "Bench inclination and pectoralis excitation (study)", url: "https://pubmed.ncbi.nlm.nih.gov/31397215/" },
  { title: "ACE exercise library", url: "https://www.acefitness.org/resources/everyone/exercise-library/" },
];
