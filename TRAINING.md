# Beginner training, exercise media and AI

Implementation notes for the December 2026 GymBuzz update. The application remains a static Next.js + TypeScript frontend with browser-local records.

## Training choices

The training screen offers four gym split families:

- Two muscle groups: Chest + Triceps, Back + Biceps, Shoulders + Legs.
- Push / Pull / Legs.
- One muscle group a day: chest, back, legs, shoulders, biceps, triceps or core.
- Full body.

Home workouts, yoga, running and calisthenics each have their own introductory templates. A short starting session and the larger exercise library are separate views. Library entries are alternatives to choose from, not instructions to perform every exercise in one session.

The original catalogue in `lib/training-data.ts` contains exercise IDs, working areas, equipment requirements, three setup/movement steps, common mistakes, exercise units and explicit alternatives. Alternative selection requires every declared piece of equipment. A dumbbell floor press can be offered without a bench, while a dumbbell bench press requires both. Missing equipment does not justify inventing an equivalent movement; an empty result is explained.

## Languages

English, Hindi in Devanagari and conversational Hinglish are supported. `LanguageProvider` stores the selected language in the browser, updates the document language, and shares the preference across the homepage, training, nutrition and studio. Exercise and routine data carry all three translations. Stored IDs and dietary values remain stable, independent of the visible language.

## Workout generator

The generator is an ordinary deterministic TypeScript function, `generatePlan`, in `lib/workout-planner.ts`. It has no AI dependency, API key, network request or token bill. Inputs include activity, gym split, goal, experience, available days, time and equipment; age and bodyweight are optional. The interface allows skipping each step or finishing with the answers already supplied.

Skipped answers produce explicit assumptions. The general fallback is a beginner adult gym plan, three sessions, about 30 minutes, and a full-body split. Equipment assumptions are disclosed and editable. An explicit empty equipment selection means no equipment and must not be replaced by assumed gym equipment. Unknown age and bodyweight remain absent rather than fabricated. Bodyweight is never converted into a lifting weight or calorie prescription.

Generated output includes a weekly calendar, rest days, known exercise IDs, sets, repetitions or time units, rest suggestions, assumptions and notes. The interface presents adaptations conservatively when the user indicates an injury/modification need or an age outside the adult template's scope. This is not clinical assessment, rehabilitation programming or sport-specific coaching.

Training style is preserved when equipment permits it. A selected split may cover some muscles only once in the displayed week; the application explains that trade-off. The [ACSM 2026 guidance](https://acsm.org/resistance-training-guidelines-update-2026/) discusses training major muscle groups at least twice weekly and individualising a sustainable routine. The starter library should receive professional coaching review before being marketed as an individually validated programme.

## Original 3D viewer

`components/ExerciseDemo3D.tsx` uses Three.js to render an original procedural mannequin and equipment. The viewer is dynamically loaded only when the visitor opens a supported demo. It starts paused, supports playback, half speed, reset, drag-to-rotate and preset camera views, pauses when hidden, caps display resolution and cleans up its WebGL resources.

| Exercise ID | Demo |
| --- | --- |
| `barbell-bench-press` | Flat barbell bench press |
| `dumbbell-bench-press` | Flat dumbbell bench press |
| `incline-dumbbell-press` | Incline dumbbell press |
| `dumbbell-floor-press` | Dumbbell floor press |

The primary pectoral surfaces are red; assisting muscles use a separate colour and label. This is a simplified movement illustration, not a photorealistic rig, validated biomechanical simulation, measured activation heatmap or personalised form assessment. Other exercises have written guides; their cards do not reuse an unrelated animation. WebGL failure leaves the written guide available.

A flat bench press works the pectoralis major broadly. “Middle chest” is familiar gym shorthand, not a separate isolated muscle. [Primary EMG research](https://pubmed.ncbi.nlm.nih.gov/34644424/) describes regional excitation differences between flat and inclined positions; excitation measurements alone do not guarantee a particular growth outcome. The visual highlights indicate general working areas only.

## Media sources considered

No third-party exercise images or animation collections have been copied into this update.

| Source | Current finding | Use in GymBuzz |
| --- | --- | --- |
| [Adobe Mixamo](https://helpx.adobe.com/creative-cloud/faq/mixamo-faq.html) | Free with an Adobe ID; characters and animations may be used royalty-free in commercial projects. | A possible future rigging/asset starting point. It does not establish availability or accuracy of specific exercise clips or muscle segmentation. |
| [Wger](https://wger.readthedocs.io/en/latest/index.html) | Open-source app and REST API. Application code is AGPL; initial exercise/ingredient data has CC-BY-SA terms; image provenance can differ. | Possible metadata source after per-record licence and attribution review. Not a turnkey 3D animation service. |
| [ExerciseDB V1](https://oss.exercisedb.dev/docs) | The free V1 service lists exercise records with GIFs under non-commercial, attributed use. | The free licence does not cover the planned monetised GymBuzz service. A commercial licence would need separate evaluation. |
| [MuscleWiki API](https://api.musclewiki.com/faq) | The free tier is Playground-only. Direct application access starts with paid plans, which include commercial use under media/branding rules. | A potential licensed video fallback. No bulk downloading/rehosting or model-training rights should be assumed. |

Published provider plans and terms can change; check the linked official pages before adopting a service. A future media registry should record source, licence, attribution, review date, exercise variation and playback asset for every item.

## Conversational AI: recommended next layer

A customer-facing coach can be built without training a foundation model from scratch. Keep the catalogue and planner as the authority for available exercises, equipment, defaults and structured prescriptions. Add a conversational model that asks questions in the chosen language, converts replies into those structured inputs, invokes the planner and explains the returned plan. For example, “mere gym mein cable nahi hai” should update equipment and retrieve compatible options.

Recommended flow: browser chat → server endpoint → model with limited planner tools → input validation → deterministic planner → validated result → user-visible explanation. The model should not invent exercise IDs, promise weight-loss results, infer lifting loads from bodyweight, or silently convert skipped fields into personal facts. Preview proposed changes before replacing a saved plan.

The current app uses `output: 'export'`; a secret-key provider integration requires a separate server/serverless endpoint or a deliberate move to server-backed Next.js. Never put a private model-provider key in public client code. The free local planner continues to work when an optional model service is unavailable or out of quota.

- [Groq](https://console.groq.com/docs/billing-faqs) offers a free tier. [Rate limits](https://console.groq.com/docs/rate-limits) vary by account/model; it is a prototype option, not a guarantee of unlimited free production traffic. Review [data handling](https://console.groq.com/docs/your-data) before sending user information.
- Gemini has unpaid services, but its [current terms](https://aistudio.google.com/docs/terms) constrain personal/sensitive data use and API clients likely to be accessed by under-18s. Do not route GymBuzz profiles or food photographs into an unpaid API by default.
- Open-weight local serving, for example through [Ollama](https://docs.ollama.com/faq), still needs sufficient memory/compute and operational capacity. A downloadable model does not provide free public hosting. Check each model's own licence as well.

No conversational API, paid subscription or external AI data transfer is connected in this version. Adding that integration later should include consent, rate limits, request caps, secret management and graceful fallback to the existing planner.

## Tests

Run `npm test` for the pure catalogue/planner regression tests. They exercise skipped questions, equipment restrictions, split selection, time units, truthful demo mappings, goals, optional bodyweight and supported adult-template boundaries. Run `npm run build` for the production export and `npm run typecheck` for the whole application. Browser verification notes belong in `QA.md`.
