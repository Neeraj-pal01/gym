# GymBuzz — Your kind of strong

A responsive Next.js + TypeScript frontend for an India-first fitness product. This redesign replaces the earlier dark dashboard with a public editorial homepage and separate training and nutrition spaces.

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

Host the resulting `out/` directory with a static hosting provider. The project uses `output: 'export'`; it does not use `next start` or require a production Node server for this preview. `npm run typecheck` is also available.

## Screens

| Route         | Purpose                                                                                                            |
| ------------- | ------------------------------------------------------------------------------------------------------------------ |
| `/`           | Public homepage, movement explorer, routine preferences, gear guide concepts, FAQs and original illustrated footer |
| `/train/`     | Gym, home, yoga, running and calisthenics example sessions; editable sets and session history                      |
| `/nutrition/` | Indian meal examples, dietary/budget filters, portion confirmation and browser-local food journal                  |
| `/studio/`    | Desktop/mobile design review using the actual responsive pages                                                     |

`/train/?activity=Yoga` and equivalent activity values open the requested collection. Browser localStorage keys: `gymbuzz-plan-v2`, `gymbuzz-sessions-v2`, and `gymbuzz-nutrition-v2`. Journal days and displayed session dates use Asia/Kolkata for this India-first preview.

## Design and performance

Chalk white, ink and restrained cobalt. Barlow Condensed for public display headings and Manrope for the interface. A static illustrated Indian neighbourhood connects strength training, home movement, yoga and running in the footer. The images are original generated artwork, not photographs of real GymBuzz customers or reviewed instructional media.

The Cult and Enchanting Madhya Pradesh references informed the quality bar. Their code, copy and brand assets were not reused. See `DESIGN.md`.

Static HTML output, WebP images, lazy-loaded lower-page artwork and locally packaged fonts keep the foundation light. Scrolling is native. Interactions use short CSS transitions with reduced-motion support. There is no scroll hijacking, animation framework, autoplay hero video or background WebGL/canvas loop. No production performance score or device frame-rate guarantee is claimed.

## Working behaviour

- Choose goal, available days and gym/home preference.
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

This is a functional frontend and visual foundation, not the complete production fitness service. Workout and food data are illustrative and have not been professionally reviewed. Saving a goal does not generate a validated personalised plan. The 3D and real-person reference switches show **stills**, not animated exercise models or instructional videos.

Food-photo recognition, automatic weight estimation, accounts, cloud sync, AI coaching, payments and affiliate checkout are not connected. Selected food photos remain in the browser session and are not uploaded. New browsers begin with empty workout and food histories. Browser storage is a preview convenience, not a production health-record database. No native Android/iOS app or native Figma document is included.

## Validation

Production build and TypeScript checks pass. Browser review covered desktop/mobile layouts, routine preferences, activity routing, editable reps, session saving, portion updates, nutrition totals and diet switching. No page-level horizontal overflow was found in Home, Training or Nutrition at an effective 375 px content width. See `QA.md` for limits.

## Repository and next steps

Source repository: https://github.com/Neeraj-pal01/gym

This repository contains the GymBuzz frontend, original visual assets, design notes and verification notes. Dependency caches, build output, environment files and private-preview hosting metadata are excluded. Install dependencies with `npm ci` and follow the local development commands above.

Next implementation steps are a shared database/authentication service, reviewed Indian food data and portion models, reviewed/licensed real exercise media and animated 3D assets, then a native mobile app against the same backend. These are not claimed as completed here.
