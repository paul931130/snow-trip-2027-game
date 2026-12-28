# Trip Game v6.0 — Real-World Physics, Spatial Geography & Train Interior Spec

> **Design Principle**: Stylized / Q-version 3D visuals are totally fine, **but physical properties, human boundaries, spatial relationships, and interactive rituals must match real-world travel faithfully.**

---

## Pillar 1: Tangible Luggage Actions & Physics
- **Visible First-Person / Companion Luggage State**:
  - When `!luggageStored`, render the player's trailing/side rolling suitcase (or subtle lower-edge handle/wheel audio cue) and keep the companion's rolling suitcase strictly synchronized with `state.luggageStored`.
- **Physical Luggage Rituals (`src/ui/ritual.js`)**:
  - `luggage_drop`: Used for hotel check-in (`d1_hotel_hearton`, `d2_takayama_hotel`), airline bag drop (`d1_tpe_checkin`, `d7_baggage_drop`), and train luggage rack placement — shows suitcases rolling onto the scale/rack with a tag/lock confirmation.
  - `locker_store` / `locker_retrieve`: Used for Shirakawa-go coin locker (`d3_coin_locker`) — shows coin locker door swinging open, sliding both suitcases inside, inserting ¥1,000 coins, and turning the key (or unlocking and pulling them back out).
  - Keep existing `baggage` carousel pickup ritual for `d1_kix_baggage`.

## Pillar 2: Character Personal-Space & Soft Body Collision
- **Auto-Walk UI Sync Fix (from Live Site Audit)**:
  - Add an `onAutoWalkChange(active)` callback in `controller.js` so `#compass` automatically clears `.is-auto` and switches label (`🚶 自動走` ↔ `⏸ 停止`) when arriving at the destination OR when the player cancels auto-walk with WASD/joystick.
- **No Walking Through People (`src/game/controller.js`, `src/world/crowd.js`, `src/world/companion.js`)**:
  - Give ambient NPCs and the companion a soft cylindrical body radius (`r ≈ 0.34m`).
  - During `resolveMove()` / player step, apply smooth tangential push-out (soft separation) when overlapping an NPC or companion so the player naturally sidesteps around travelers and staff instead of phasing through them.
  - **Anti-softlock guarantee**: Soft separation is strictly yielding/sliding (never traps the player in a narrow aisle like the airplane/train cabin, and A\* auto-walk still reaches every stand point cleanly).

## Pillar 3: Real-World Relative Geography (Stations, Platforms & Shops)
Verify and refine spatial layout & directional signage across all key hubs without breaking existing walkability tests:
1. **Day 1 Osaka Umeda (`d1_osaka_umeda`)**:
   - Clear visual transition from **JR Osaka Station 1F West Exit (near KITTE Osaka)** → street crossing → **Hearton Hotel Nishiumeda** on the west block, with **UNIQLO (Umeda / LINKS direction)** clearly separated across the boulevard with realistic street signage.
2. **Day 2 Takayama (`d2_takayama_town`)**:
   - Real geography: **JR Takayama Station** → **Ajikura Tengoku (味藏天國, 1-min walk right beside the station!)** & hotel area → walk east across **Miyagawa / Kajiyabashi Bridge (鍛冶橋)** into **Sanmachi Old Town (三町古街)**.
   - Players physically feel walking back from Sanmachi across the bridge to Ajikura near the station for the 16:30 EPARK ticket!
3. **Day 3 Shirakawa-go (`d3_shirakawago`)**:
   - Bus Terminal + Coin Lockers on north entry → cross **Deai-bashi Suspension Bridge (相逢橋)** → Gassho main street & **Wada House (和田家)** shuttle stop → Shiroyama Observatory snow slope/shuttle.
4. **Day 4 Kanazawa (`d4_kanazawa`)**:
   - **Karen Kimono (兼六元町)** → short walk to **Kenrokuen Katsurazaka Gate & Karasaki Pine Yukitsuri** → cross **Asanogawa Ohashi Bridge (淺野川大橋)** to **Higashi Chaya District (東茶屋街)**.
5. **Day 5 Tsuruga (`d5_tsuruga`)**:
   - Explicit 3F Shinkansen arrival → long escalator down to **2F Transfer Gate (乗換改札)** → down to **1F Thunderbird Platform** with unmistakable floor-level signage (`3F → 2F → 1F`).

## Pillar 4: Walkable Train Interiors & Assigned Seat Finding
Just like the airplane L2 side-door cabin, let players **step INSIDE the train, stow luggage on the vestibule rack, walk down the aisle, and find their assigned seat** on all 3 major JR express/Shinkansen legs:
- **Reusable Builder (`buildWalkableTrainCabin` in `src/world/cabins.js`)**:
  - Vestibule entry from platform side door → **Oversized Luggage Rack (大型行李架)** beside the vestibule → **Walkable 2+2 (HARUKA/Thunderbird) or 2+3 (Hokuriku Shinkansen W7) car interior** with overhead luggage shelves, illuminated windows, seat row signs, and highlighted assigned window seat (e.g., `4號車 7A`, `7號車 12E`, `5號車 9D`)!
- **3 Train Legs Wired**:
  1. **Day 1 JR 特急 HARUKA** (`d1_haruka_platform`): Step through the open HARUKA door into the walkable HARUKA car → place suitcase on luggage rack (or carry to seat) → walk to assigned seat `4號車 7A` → triggers `'city'` window vignette to Osaka!
  2. **Day 5 北陸新幹線 W7（早特7）** (`d5_kanazawa`): Pass opened Shinkansen gate → step into walkable W7 Shinkansen car → walk to assigned seat `7號車 12E` → triggers `'snow'` window vignette to Tsuruga!
  3. **Day 5 特急雷鳥號 Thunderbird** (`d5_tsuruga`): Pass opened transfer gate → step into walkable Thunderbird car → walk to assigned seat `5號車 9D` → triggers `'city'` window vignette to Osaka!

## Execution Plan for Codex (After 18:06 Quota Reset)
Split cleanly into 3 green commits (single-writer, `npm test` + `npm run build` verified after each):
- **Phase A**: Pillar 1 (Luggage rituals + visible suitcase sync) + Pillar 2 (Soft NPC/companion body separation).
- **Phase B**: Pillar 4 (`buildWalkableTrainCabin` + walkable HARUKA / Shinkansen / Thunderbird interiors & seat finding).
- **Phase C**: Pillar 3 (Real-world relative geography & signage polish on Day 1–5 + full 7-day A\* auto-walk & 138+ unit test verification).

## Constraints
- Preserve all 138 existing tests (updating route arrays cleanly where new train-seat stops are added) + add unit tests for NPC soft separation, luggage rituals, and walkable train cabins.
- Zero personal/private data (public GitHub repo).
- Keep mobile 60fps performance and A\* auto-walk 100% obstacle-free.
