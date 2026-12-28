# Trip Game v3.0 Perfection & QA Polish Spec

## Goal
Upgrade `snow-trip-2027-game` to v3.0 polish across 4 areas requested by the user + 3 real-world QA findings, without breaking any existing 132 tests or introducing private data.

## Scope & Required Changes

### 1. Real-World Itinerary & QA Fixes (High Priority)
1. **Day 2 Hida-no-Sato Free Night Shuttle (2027 official notice: `hidanosato.com/news/guidance-2/`)**
   - Files: `src/game/campaign.js`, `src/world/days/day2.js`, `src/world/takayama.js`, `src/game/pitfalls.js`
   - Real 2027 fact: Hida-no-Sato winter illumination provides a **free night shuttle bus (免費夜間接駁車)** with the **last bus at 19:50**; taxi is the reliable backup (and required after 19:50).
   - Keep interactable ID `d2_night_bus_trap` (or update label to `免費夜間接駁車站牌（末班 19:50）`) and `d2_taxi_return` (`計程車招呼站（19:50 後備案）`) so existing IDs stay compatible.
   - Behavior of `d2_night_bus_trap`:
     - If `s.clock <= minutes('19:50')` (after viewing `d2_hidanosato_lightup`), player catches the **19:50 免費夜間接駁車** (`¥0`), gets a `'snow'` ride vignette, and completes Day 2 cleanly with `finish(id, ...)`!
     - If `s.clock > minutes('19:50')`, player missed the 19:50 last shuttle → triggers `d2_night_bus` pitfall (`19:50 免費接駁末班車已開走，在雪地白等 30 分鐘，改搭計程車回住宿`).
   - Behavior of `d2_taxi_return`: remains a valid, safe way to return to the hotel anytime (especially after 19:50).
   - Update `REALITY_CHECKS[2]` and `DAYS[2]` text to mention the 19:50 free night shuttle + taxi backup.

2. **Day 1 HARUKA Schedule Alignment**
   - Files: `src/game/campaign.js`, `src/world/days/day1.js`
   - Real JR West HARUKA from Kansai Airport (KIX) to Osaka Station (Umekita B2 platform) departs at `:16` and `:46` and takes **47 minutes** (not 55 min), so landing at 17:55 → customs ~18:35 → catching `18:46` HARUKA arrives Osaka at `19:33` (realistic time for Harton Nishiumeda check-in + Umeda shopping before 21:00).
   - Update `d1_haruka_board` travel duration from `55` to `47` minutes and ensure displayed departure/arrival times and signs are consistent.

3. **960×600 Title/Station Layout & Mobile UI Polish**
   - Files: `src/styles.css`
   - Fix `#title` and `.stations` at `960×600` (and short viewports `max-height: 700px`):
     - Prevent `#btn-title-pending` from colliding with `.title-copy` (only use `position: absolute` at `@media (min-width: 1180px)` so `960×600` keeps it neatly inline in `.title-actions`).
     - Scale `#game-title` smoothly on short viewports (`@media (max-height: 680px)`): smaller vertical font size and tighter gap so the poster, CTA buttons, and 7-day `.stations` row all fit cleanly without clipping or awkward scroll.
     - At `960×600`, let `.stations` show clean balanced cards (e.g., 7 columns with compact padding/font or 4+3 neat grid with zero text overflow).
   - Mobile (`pointer: coarse` and `max-width: 760px`):
     - Compact `.topbar` spacing so more 3D viewport is visible on phones.
     - Ensure `#joystick`, `#touch-interact`, `#compass`, `#btn-view`, `#bubble.is-docked`, and `#toasts` never overlap on 390×844 portrait or 844×390 landscape phones.

### 2. Journey Immersion Upgrade (`src/world/rideVignette.js`, `src/game/campaign.js`)
- Add a dedicated **`flight`** scene to `createRideVignette`:
  - Rounded **airplane cabin window frame** with inner bezel shadow, twilight/golden-hour sky gradient, animated metallic wing + blinking red/green navigation strobe, multi-layer drifting cloud sea, distant Osaka Bay / coast lights, and clean flight badge (`TPE ✈ KIX`).
- Upgrade **`snow`** and **`city`** window vignettes with richer atmospheric gradients, frosted glass edge highlights, passing station/village lights, and smoother parallax.
- Update `campaign.js` Day 1 (`d1_board_plane`, `d1_skip_airport`) and Day 7 (`d7_return_flight`) to pass `scene: 'flight'`.

### 3. 3D Scene Atmosphere & Visual Polish (`src/world/atmosphere.js`, `src/world/index.js`)
- Add a smooth **gradient sky dome** (`createSkyDome` or inside `createSkyBackdrop`) using vertex colors (zenith → mid-sky → horizon glow) so outdoor scenes (Hida-no-Sato night aurora/indigo, Shirakawa-go crisp winter blue, Kanazawa snow sky, Osaka dusk) have rich depth instead of a flat background color.
- Keep `disposeTree()` clean and ensure zero WebGL warnings or FPS regressions.

### 4. Tests & Verification
- Update any affected existing tests (e.g., Day 2 night bus test) and add unit tests in `tests/v3-polish.test.mjs` covering:
  - Day 2 catching free night shuttle at `<= 19:50` (completes day, ¥0, no pitfall) vs missing it at `> 19:50` (triggers `d2_night_bus` pitfall).
  - Day 1 HARUKA 47-min travel duration & arrival time alignment.
  - `rideVignette` supporting `'flight'`, `'snow'`, `'city'`, `'tunnel'`.
  - `createSkyBackdrop` including smooth gradient sky dome.
- Run `npm test` and `npm run build` and verify 100% pass.

## Non-Goals
- Do NOT rewrite `kansai.glb` or break any existing 7 Round-1 collision/geometry fixes (`tests/round2-fixes.test.mjs`).
- Do NOT add any personal names, booking IDs, or local file paths.
- Do NOT touch `README.md` (AGY will update `README.md` with fresh screenshots & GIF after visual verification).
