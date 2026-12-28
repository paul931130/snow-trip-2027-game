# v7.0 Day 1 Osaka Evening — Full Structural Redesign Spec

## Goal
Replace the cramped single-courtyard `d1_osaka_umeda` (where Hearton Hotel and UNIQLO sat 6m apart) with **4 genuinely separated, true-to-real-life walkable 3D zones** matching official JR West & Hearton Nishiumeda routes:

1. **`d1_osaka_b2` (index 5)** — JR 大阪站 B2 梅北地下月台 → 手扶梯上 1F 西口
   - Spawn beside the arrived HARUKA train on the modern dark-slate B2 Umekita Underground Platform (`y = 0`).
   - Walkable rising escalator (`y = 0` → `y = 3.2`, solid glass side balustrades!) leading up to the exit gate concourse.
   - Interactable `d1_osaka_umekita_exit` (`JR大阪站 うめきた地下口改札`, kind `'gate'`): plays `'icoca_gate'` ritual, opens gate, and transitions `nextZone: 'd1_osaka_umeda'`.

2. **`d1_osaka_umeda` (index 6)** — 1F 西口 → 左手 KITTE 大阪 → 過斑馬線 → 哈頓西梅田大廳
   - **NO UNIQLO inside this zone!**
   - Spawn at **1F 西口** exit (`spawn: [0, 8]`) with **KITTE 大阪（JP タワー大阪）** gleaming tall glass commercial building on the **LEFT** (`x < -5`), **JR 高架線路** on the **RIGHT** (`x > 5`), wide rain-slicked PBR Osaka crosswalk (`z = -14..-20`), and **ハートンホテル西梅田（哈頓西梅田）** straight ahead across the crosswalk!
   - Interactable `d1_hotel_hearton` (`哈頓西梅田・櫃檯入住領房卡`, kind `'hotel'`): plays `'luggage_drop'` / check-in & transitions smoothly via hotel elevator to `nextZone: 'd1_hearton_room'` (setting `luggageStored = true` once in the room!).
   - Also keep a street-side signpost interactable `d1_go_uniqlo_street`? Simpler & cleaner: put `d1_go_uniqlo` right at the **Hearton Hotel room door** (so after dropping luggage in the room, you walk to the room door -> go straight to the independent UNIQLO flagship store `d1_uniqlo_store`!) AND keep a crosswalk signpost `d1_go_uniqlo_street` outside the hotel in `d1_osaka_umeda` ONLY if player wants to shop *before* dropping luggage (preserving the classic `d1_shopping_with_luggage` pitfall test!).

3. **`d1_hearton_room` (index 7)** — 哈頓西梅田・雙人客房（放行李＆回房休息）
   - Cozy, authentic Japanese business hotel twin room (`minX: -5.5, maxX: 5.5, minZ: -6, maxZ: 5`, `indoor: true`, `backdrop: 'osaka-night'`):
     - Two twin beds with crisp white duvets & warm bedside lamps, night window overlooking Osaka skyline, desk & TV, wooden luggage rack with the player's 2 suitcases!
     - Interactable `d1_leave_room` (`出門前往 UNIQLO 梅田街區（徒歩 5 分）`, kind `'transit'`, on the room door) → transitions `nextZone: 'd1_uniqlo_store'`!
     - Interactable `d1_sleep_finish` (`回房休息（結束 Day 1）`, kind `'hotel'`, beside the twin beds) → finishes Day 1 cleanly!

4. **`d1_uniqlo_store` (index 8)** — 獨立街區 UNIQLO UMEDA 旗艦店（21:00 閉店）
   - Spacious, separate Osaka Umeda flagship store (`minX: -13, maxX: 13, minZ: -26, maxZ: 8`, `floorType: 'terrazzo'`, `backdrop: 'osaka-night'`):
     - Backlit red `UNIQLO UMEDA｜21:00 閉店` storefront & bright white LED-grid interior.
     - 4 spacious winter-gear display aisles (`d1_gear_thermal`, `d1_gear_beanie`, `d1_gear_scarf_gloves`, `d1_gear_socks`) with ample walking clearance for A* auto-walk!
     - Store exit door interactable `d1_return_hotel` (`提戰利品回哈頓西梅田客房`, kind `'transit'`) → transitions `nextZone: 'd1_hearton_room'` (or back to `d1_osaka_umeda` if player hasn't checked in yet!).

## State Machine & Test Compatibility (`src/game/campaign.js`)
- `d1_haruka_board` now transitions to `nextZone: 'd1_osaka_b2'` (instead of `d1_osaka_umeda`).
- `d1_osaka_umekita_exit` (requires `d1_haruka_board`) transitions to `nextZone: 'd1_osaka_umeda'`.
- `d1_hotel_hearton` (requires `d1_osaka_umekita_exit`) checks in, drops luggage (`luggageStored = true`), and transitions to `nextZone: 'd1_hearton_room'`.
- `d1_leave_room` (repeatable transit, no time/score penalty, not an objective) transitions `d1_hearton_room` → `d1_uniqlo_store`.
- `d1_go_uniqlo_street` (repeatable transit, no time/score penalty, not an objective) transitions `d1_osaka_umeda` → `d1_uniqlo_store` (so players CAN still go to UNIQLO with luggage before checking in, keeping the `d1_shopping_with_luggage` pitfall 100% playable!).
- `d1_return_hotel` (repeatable transit, no time/score penalty, not an objective) transitions `d1_uniqlo_store` → `d1_hearton_room` if `did('d1_hotel_hearton')` else `d1_osaka_umeda`.
- `d1_sleep_finish` stays in `d1_hearton_room` (requires `d1_hotel_hearton`).
- Update `DAYS[1].objectives`, `NEEDS`, `src/ui/ritual.js` (`d1_osaka_umekita_exit` → `'icoca_gate'`), and all affected tests (`tests/campaign.test.mjs`, `tests/walkthrough.test.mjs`, `tests/world.test.mjs`, `tests/v3-polish.test.mjs`) so `npm test` and `npm run build` pass 100%!
