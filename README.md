# GymBuzz — Your kind of strong

A responsive Next.js + TypeScript frontend for an India-first fitness product. Version 0.3 adds beginner training, multiple gym splits, equipment alternatives, an optional-question workout generator, original interactive 3D press demos and English/Hindi/Hinglish interfaces.

## Run locally

Use Node.js 22 or newer and npm.

```bash
npm ci
npm run dev
```

Build the production static export:

```bash
npm run build
```

Host the resulting `out/` directory with a static hosting provider. The project uses `output: 'export'`; it does not use `next start` or require a production Node server for this preview. `npm run typecheck` and `npm test` are also available.

## Screens

| Route         | Purpose                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| `/`           | Public homepage, movement explorer, workout-generator entry, gear guide concepts, FAQs and original illustrated footer |
| `/train/`     | Multiple gym splits, exercise guides/alternatives, optional-question planner, original 3D press demos and session logging                      |
| `/nutrition/` | Indian meal examples, dietary/budget filters, portion confirmation and browser-local food journal                  |
| `/studio/`    | Desktop/mobile design review using the actual responsive pages                                                     |

`/train/?activity=Yoga` and equivalent activity values open the requested collection. `/train/?planner=1` opens the workout generator. Language, generated plan, workout drafts and history stay in browser localStorage; existing v2 session history remains readable. Nutrition keeps its v2 journal. Journal days and displayed session dates use Asia/Kolkata.

## Design and performance

Chalk white, ink and restrained cobalt. Barlow Condensed for public display headings and Manrope for the interface. A static illustrated Indian neighbourhood connects strength training, home movement, yoga and running in the footer. The images are original generated artwork, not photographs of real GymBuzz customers or reviewed instructional media.

The Cult and Enchanting Madhya Pradesh references informed the quality bar. Their code, copy and brand assets were not reused. See `DESIGN.md`.

Static HTML output, WebP images, lazy-loaded lower-page artwork and locally packaged fonts keep the foundation light. Scrolling is native. Interactions use short CSS transitions with reduced-motion support. There is no scroll hijacking, animation framework, autoplay hero video or background WebGL/canvas loop. No production performance score or device frame-rate guarantee is claimed.

## Working behaviour

- Choose paired muscle days, Push/Pull/Legs, one muscle per day or full body.
- Read original exercise steps and switch to alternatives matching all available equipment.
- Build a starter week from optional activity, split, goal, experience, equipment and time answers.
- Skip unanswered questions and review the assumptions used.
- Switch between English, Hindi and Hinglish.
- Open an original 3D flat barbell, flat dumbbell, incline dumbbell or floor-press illustration on demand.
- Select an activity and example routine.
- Edit weights/repetitions or timed blocks, complete sets and save a session.
- Start, pause, reset and extend the rest timer.
- View session history in the same browser.
- Filter meal examples by vegetarian, eggetarian and non-vegetarian preference.
- Reorder meal ideas with budget preferences and choose home/mess/eating-out context.
- Adjust portions, add/remove entries and see illustrative nutrition totals.
- Select a food photograph as a local reference and manually confirm a meal/portion.
- Open gear guides, FAQs and the responsive design studio.

## Current boundaries

This is a functional frontend and visual foundation, not the complete production fitness service. Workout and food examples have not been individually or clinically validated. The deterministic generator creates general adult starter templates and discloses defaults; it is not a personal trainer or rehabilitation service. Four press variations have original animated 3D mannequins with general muscle highlights. These simplified illustrations are not validated biomechanical simulations. Other exercises use written guides. See `TRAINING.md` for anatomy, sources, media options and the planned conversational AI architecture.

Food-photo recognition, automatic weight estimation, accounts, cloud sync, AI coaching, payments and affiliate checkout are not connected. Selected food photos remain in the browser session and are not uploaded. New browsers begin with empty workout and food histories. Browser storage is a preview convenience, not a production health-record database. No native Android/iOS app or native Figma document is included.

## Validation

Production build, strict TypeScript checks and all 23 catalogue/planner tests pass. Browser review covers language switching, desktop/mobile layouts, equipment-filtered alternatives, 3D playback/camera controls, optional-question planning, editable reps and session saving. The earlier nutrition review covered portion updates, illustrative totals and diet switching. Training fits an effective 375 px mobile content width in English, Hindi and Hinglish; the baseline Home/Nutrition layouts also fit that width. See `QA.md` for the exact scope and limits.

## Repository and next steps

Source repository: https://github.com/Neeraj-pal01/gym

This repository contains the GymBuzz frontend, original visual assets, design notes and verification notes. Dependency caches, build output, environment files and private-preview hosting metadata are excluded. Install dependencies with `npm ci` and follow the local development commands above.

Next implementation steps are a shared database/authentication service, reviewed Indian food data and portion models, professionally reviewed exercise media, a wider 3D animation catalogue and an optional server-backed conversational assistant. A native mobile app can use that same backend.
