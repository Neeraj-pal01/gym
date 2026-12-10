# Verification notes

## Build

Next.js production static export and strict TypeScript checking succeeded. Routes include Home, Training, Nutrition, Studio and the generated not-found page. The exported `out/` directory is the production artifact.

## Browser review

- Desktop homepage typography, navigation, photography and primary actions.
- Changed routine preferences to 4 days / Home, saved, and opened the Home collection with those preferences visible.
- Edited a squat set to 12 reps, marked it complete, saved it and saw a new session in history.
- Increased the example dal plate to 1.25 portions and logged it. Totals updated to 650 sample kcal / 25 g protein / 95 g carbs / 14 g fibre.
- Home, Training and Nutrition had matching document/viewport widths at an effective 375 px content width inside the 390 px review frame.
- Selecting Non-veg on mobile replaced the meal examples.
- Reviewed the original illustrated footer and large wordmark on desktop.
- Fixed mobile text joining at a hidden line break and tightened the nutrition headline.

## Limits

This is functional and visual review, not accessibility certification, clinical review, low-end-device performance measurement or a production security audit. Accounts, backend sync, AI, payments, native mobile builds and real 3D playback are not part of this preview.

The automation browser inserted an HTML style attribute and caused a React development hydration warning. Its extension also logged a metadata-send error. No broad hydration-warning suppression was added to hide these browser-generated effects.
