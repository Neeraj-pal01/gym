# Verification notes — version 0.3

## Build

Next.js production static export and strict TypeScript checking succeeded. Routes include Home, Training, Nutrition, Studio and the generated not-found page. The exported `out/` directory is the production artifact.

## Training and language update

The catalogue/planner regression suite passes all 23 tests. It covers complete trilingual exercise records, valid routine IDs, truthful 3D mappings, equipment requirements, optional/skipped answers, selected splits, time units, goal guidance, bodyweight independence and the supported adult-template boundaries.

Browser checks for this update included:

- Chest + Triceps as the default paired session, with Back + Biceps and Shoulders + Legs available alongside PPL, single-muscle and full-body options.
- Opening the original dumbbell press 3D viewer, playing and pausing its motion, and switching to the side camera. Chest and assisting-muscle colours are visible.
- Removing the adjustable bench from available equipment removes barbell bench press from the alternatives while leaving floor press, machine press and appropriate bodyweight options.
- Swapping to dumbbell floor press, entering eight repetitions, marking one set complete, and saving it. History contains the completed set and also retains an earlier v2 session.
- Skipping every planner question creates a full-body starter week and lists the assumptions used. A partially answered paired plan with explicit no-equipment input preserves both choices and explains equipment gaps.
- The Hinglish questionnaire works in the mobile review frame, including its optional weight/age step. Yoga uses minutes, seconds and reps in the relevant exercise fields.
- Training has matching document/viewport widths of 375 px in English, Hindi and Hinglish inside the 390 px review frame. Homepage Hindi and nutrition Hinglish interfaces were also reviewed visually.
- Follow-up checks verified PPL and seven single-muscle sessions, the 15-entry chest/triceps library, equipment-gap calendar labels, saved generated-day restoration after reloading `?activity=Gym`, rejecting a 300-minute log, and Remove/Undo preserving the session.
- Opened the barbell bench-press guide and verified that it renders a barbell rather than the dumbbell variant. The camera framing was widened after visual review.

## Earlier baseline browser review

- Desktop homepage typography, navigation, photography and primary actions.
- Changed routine preferences to 4 days / Home, saved, and opened the Home collection with those preferences visible.
- Edited a squat set to 12 reps, marked it complete, saved it and saw a new session in history.
- Increased the example dal plate to 1.25 portions and logged it. Totals updated to 650 sample kcal / 25 g protein / 95 g carbs / 14 g fibre.
- Home, Training and Nutrition had matching document/viewport widths at an effective 375 px content width inside the 390 px review frame.
- Selecting Non-veg on mobile replaced the meal examples.
- Reviewed the original illustrated footer and large wordmark on desktop.
- Fixed mobile text joining at a hidden line break and tightened the nutrition headline.

## Limits

This is functional and visual review, not accessibility certification, clinical review, low-end-device performance measurement or a production security audit. Accounts, backend sync, conversational AI, payments and native mobile builds are not part of this preview. Four press variations now have real interactive Three.js playback; the rest use written exercise guides. The mannequin is a simplified illustration, not a measured activation map or validated biomechanical simulation.

The automation browser inserted an HTML style attribute and caused a React development hydration warning. Its extension also logged a metadata-send error. No broad hydration-warning suppression was added to hide these browser-generated effects.
