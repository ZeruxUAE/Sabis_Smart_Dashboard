# Sabis Smart Dashboard

An immersive, scroll-driven grade dashboard for the SABIS Digital Platform, delivered as a Chrome extension (Manifest V3). It reads the grade report you already have open on `digitalplatform.sabis.net` and rebuilds it as a full-width dashboard with live term averages, per-subject breakdowns, and animated 3D visuals.

**Version:** 16.2 · **Type:** Chrome extension (Manifest V3) · **Runs on:** `https://digitalplatform.sabis.net/*`

> Unofficial project. Not affiliated with or endorsed by SABIS.

---

## Features

- **Live term average.** Parses the grade tables on the page and shows your overall term percentage with a 90%+ milestone indicator and an "excellence streak" (share of subjects at 90% or above).
- **70/30 Periodic / AMS calculation.** For subjects with a weekly A.M.S. row, the extension fetches the weekly AMS marks and computes the subject average as `(Periodic × 0.70) + (AMS × 0.30)`. The working is shown on each subject card. Subjects without AMS use the average of their periodic components.
- **Universal course registry.** 16 subject disciplines are recognized by keyword and mapped to subcourses, a short history, a study focus, an accent color and an animation type: English, Arabic Language, Mathematics, Physics, Chemistry, Biology, Computer Science, Economics, History, Geography, Social Studies, Moral Education, Islamic Education, Foreign Languages, Fine Arts & Music, and Physical Education.
- **Subject-specific animations.** Each discipline has its own Canvas2D animation (DNA helix for Biology, pendulum waves for Physics, molecular lattice for Chemistry, floating Arabic calligraphy for Arabic, and so on).
- **Scroll-scrubbed cinematic stage.** A pinned, multi-chapter stage with smooth (lerped) scroll state, pointer-driven parallax, and a Three.js shader layer that reacts to scroll velocity and clicks. It falls back silently if WebGL is unavailable.
- **Accessibility and responsiveness.** Honors `prefers-reduced-motion`, and the layout adapts to narrow screens.

## Installation

The extension is not on the Chrome Web Store. Load it unpacked:

1. Download or clone this repository.
2. Make sure `lib/vendor/` contains `three.global.min.js`, `lenis.min.js` and `gsap.min.js`.
3. Open `chrome://extensions` in Chrome (or any Chromium-based browser).
4. Turn on **Developer mode** (top right).
5. Click **Load unpacked** and select the folder that contains `manifest.json`.
6. Sign in to `https://digitalplatform.sabis.net/` and open your grade report. The dashboard is injected above the page content once the grade tables have loaded.

To update, pull the new version and click the reload icon on the extension's card in `chrome://extensions`.

## How it works

1. A content script runs on `digitalplatform.sabis.net` at `document_idle`.
2. It waits until the grade table is present, then scrapes the active student's name and ID plus each subject's components.
3. For rows labelled A.M.S., it loads the linked AMS page in a hidden iframe and collects the weekly marks.
4. Each subject is matched against the course registry by keyword to pick its discipline, accent color and animation.
5. Averages are calculated and the dashboard is injected as `#sabis-smart-dashboard-root`. The animation engines start, and they are torn down when the dashboard is removed or the page URL changes.

### Permissions

| Permission | Why |
| --- | --- |
| `host_permissions: https://digitalplatform.sabis.net/*` | Run the content script and read the grade pages |
| `activeTab`, `scripting`, `storage` | Declared in the manifest for extension features |
| `web_accessible_resources: courses/*` | Lets the page load the course JSON files |

All animation libraries are bundled locally, so there are no remote CDN dependencies.

## Project structure

```
.
├── manifest.json               # MV3 manifest and content-script load order
├── content.js                  # Page scraping, AMS fetching, grade math, dashboard UI
├── style.css                   # Full-viewport layout, stage, chapters, responsive rules
├── lib/
│   ├── utils.js                # Formatting and the 70/30 weighting helper
│   ├── courseRegistry.js       # Subject -> keywords, subcourses, history, accent, animation
│   ├── subjectAnimations.js    # Per-discipline Canvas2D animations
│   ├── threeStage.js           # Optional Three.js / GSAP shader layer
│   ├── cinematicEngine.js      # Smooth scroll state and pinned-stage choreography
│   └── vendor/                 # Bundled third-party libraries
│       ├── three.global.min.js
│       ├── lenis.min.js
│       └── gsap.min.js
├── courses/                    # Per-subject subject_info.json and subcourse_config.json
├── LUSION_TECHNICAL_BREAKDOWN.md   # Design notes on the scroll and 3D architecture
└── THIRD_PARTY_NOTICES.md      # Licenses for bundled libraries
```

Scripts are loaded in this order: Three.js, Lenis, GSAP, `utils.js`, `courseRegistry.js`, `subjectAnimations.js`, `threeStage.js`, `cinematicEngine.js`, `content.js`.

## Customizing

- **Add or edit a subject:** update `lib/courseRegistry.js` (keywords, subcourses, origin text, focus, `animation_type`, `accent`) and add a matching folder under `courses/`.
- **Add an animation:** add a new branch for your `animation_type` in `lib/subjectAnimations.js`.
- **Change the weighting:** edit `calculateWeighted` in `lib/utils.js`. The explanatory text shown on cards lives in `content.js`.

## Limitations

- It depends on the current structure of the SABIS grade report pages. If SABIS changes its markup, the selectors in `content.js` will be updated as soon as possible.
- It was built for the `digitalplatform.sabis.net` grade report and does nothing on other sites.


## Third-party libraries
See `THIRD_PARTY_NOTICES.md` for details.
