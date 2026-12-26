# 雪國雙人行前彩排 3D｜2027 日本行程第一人稱模擬遊戲（SPEC.md）

## 1. Goal（專案目標）
打造一款可在瀏覽器流暢運行的 **3D 第一人稱實境漫遊＋行前防踩雷闖關網頁遊戲**（Three.js + Vite + 原生模組化 ES Modules），完整模擬使用者與旅伴 **2027/1/8（五）– 2027/1/14（四）共 7 天 6 夜（2 人）** 的日本冬季行程。

玩家以第一人稱視角在 7 天各自的 3D 場景中自由走動（旁邊有 3D 旅伴跟隨與對話氣泡），操作售票機、整理券機、寄物櫃、ICOCA 儲值機與閘門、免稅收銀台、海關退稅機台，體驗並避開這趟行程所有真實「踩雷點」，同時透過遊戲內建的 **「📋 待補齊任務卡」** 隨時編輯並即時套用尚未確認的住宿與和服資訊。

---

## 2. Privacy & Non-Goals（隱私與非目標）
- **嚴禁寫入任何真實個人姓名、訂單編號、電話或私人憑證**：所有檔案不得引用工作區外層舊檔案中的私人姓名或預約代號；角色一律稱呼為「你」與「旅伴」（可在設定自訂暱稱，預設存本機 `localStorage`）。
- **不動外部專案**：所有程式碼與資源僅放在 `c:\Users\paul9\Desktop\日本行程\trip-game\` 內，絕不修改上層目錄、`site/` 或 `snow-trip-2027/`。
- **不依賴脆弱外部 3D 模型 CDN**：使用本地安裝的 `three` npm 套件與程序化精緻 3D 幾何建築／材質／Canvas 貼圖／粒子特效（飄雪、點燈暖光、霓虹招牌、日式漢字標示牌），確保離線或本機伺服器皆可秒開且零破圖。

---

## 3. Canonical 7-Day Itinerary & Pitfall Mechanics（7 日關卡與防踩雷機制）

遊戲支援 **「7 日連續闖關模式」**（裝備、保暖度、ICOCA 餘額、預算、待補齊設定跨日繼承）以及 **「單日自由選關排練模式」**（隨時切換 Day 1–Day 7 練習）。

### Day 1｜1/8（五）大阪：抵達關西＆梅田防寒採買
- **行程動線**：`14:40` 桃園起飛 → `17:55` 抵關西機場（KIX）→ 搭 **JR 特急 HARUKA** 前往大阪（梅田）→ 入住 **哈頓西梅田（Hearton Hotel Nishi Umeda）** → 晚上在梅田商場買齊 **4 項防寒裝備：發熱衣、毛帽、手套圍巾、羊毛襪**。
- **3D 場景配置**：
  1. 起點區：關西機場 JR 乘車口與 HARUKA 車廂／梅田地下月台出口（含誤導路標陷阱 vs 正確往西梅田指標）。
  2. 哈頓西梅田飯店櫃台（Check-in 卸下大行李，解除拖行李減速）。
  3. 梅田夜間百貨商圈（4 座發光防寒專櫃貨架：`發熱衣`、`毛帽`、`手套圍巾`、`羊毛襪`）與回房休息門。
- **防踩雷檢核**：
  - 陷阱 A：未先去哈頓西梅田 Check-in 放行李就逛街會消耗雙倍體力。
  - 陷阱 B（跨日關鍵）：4 項防寒裝備每買齊一項提升保暖上限；若未買齊 4 項就結束 Day 1，Day 2–Day 4 雪國關卡會觸發「防寒裝備不足失溫警告」並持續扣減保暖度與體力（單日選關模式預設給齊，也可手動切換測試沒買齊的後果）。

### Day 2｜1/9（六）高山：味藏天國 16:30 整理券 × 飛驒之里點燈 × 計程車回程
- **行程動線**：大阪搭 **新幹線＋特急飛驒號（Hida）**，`12:14` 抵達高山 → 前往高山住宿寄放行李（名稱連動「待補齊任務卡：高山 1/9 住宿」）→ 逛 **高山老街（三町古街）** → **`16:30` 準時到味藏天國領晚餐整理券**（鎖定飛驒牛晚餐）→ 晚上 **`17:30–20:30` 飛驒之里點燈** → **回程搭計程車**。
- **3D 場景配置**：
  1. 高山站出口＆高山住宿櫃台（招牌動態顯示待補齊卡設定的飯店名，預設 `高山住宿（1/9 待補齊）`）。
  2. 三町木造老街（雪簷、酒造杉玉、小吃攤，逛街會推進遊戲內時間）。
  3. **味藏天國店門與整理券發券機**（顯示目前時間與候位組數）。
  4. **飛驒之里夜間合掌屋點燈區**（雪地聚落、暖黃聚光燈照亮合掌屋頂、結冰水池倒影）＋出口處「公車站牌（夜間無車陷阱）」與「計程車招呼站／預約計程車」。
- **防踩雷檢核**：
  - 陷阱 A：在老街逛過頭導致超過 `16:45` 才去味藏天國抽整理券 → 晚間熱門時段額滿或撞死點燈時間！最佳解是在 `16:15–16:35` 間抵達抽頭批整理券，吃完飛驒牛後前往點燈（`17:30–20:30` 間入場賞燈）。
  - 陷阱 B：點燈結束回程若去等夜間巴士站牌會觸發「夜間無接駁巴士、雪地受凍」踩雷提示；必須選擇 **計程車** 安全返回高山住宿。

### Day 3｜1/10（日）白川鄉 → 金澤：朝市快逛 × 先寄行李上展望台 × 15:55 巴士死線
- **行程動線**：早上 **宮川朝市快速逛** → **`09:50` 巴士出發 → `10:40` 抵白川鄉** → **先寄行李** → **爬上展望台** → **逛合掌村** → **`15:55` 巴士出發 → `17:20` 抵金澤**（入住金澤 1/10–11 住宿，連動待補齊任務卡）。
- **3D 場景配置**：
  1. 高山宮川朝市攤位區＆濃飛巴士中心 `09:50` 乘車月台（含誤上「直達金澤不經白川鄉」班次的辨識牌）。
  2. 白川鄉巴士總站＆**行李寄放所／大型寄物櫃**。
  3. **城山展望台雪坡步道與展望台高處平台**（玩家可實際第一人稱走上高台，俯瞰下方數棟 3D 三角茅草合掌造聚落與飄雪山谷！）。
  4. 合掌村聚落散步道與回程 `15:55` 往金澤巴士月台。
- **防踩雷檢核**：
  - 陷阱 A：宮川朝市逗留太久錯過 `09:50` 巴士。
  - 陷阱 B：**未先寄放行李**就拖著大行李箱走雪坡上展望台 → 移動速度剩 35%、畫面晃動滑倒扣體力，旅伴會大喊提醒「先去巴士站寄行李！」。
  - 陷阱 C：在合掌村逛超過 `15:45` 沒回站領行李搭上 `15:55` 往金澤預約巴士。

### Day 4｜1/11（一）金澤：花戀和服攝影 × 東茶屋街 × 兼六園雪吊
- **行程動線**：**花戀和服＋攝影**（時間 `09:00／10:30 待確認`、金額連動待補齊任務卡）→ **東茶屋街** → **兼六園雪吊**。
- **3D 場景配置**：
  1. 金澤住宿出發 → **花戀和服店**（著裝換裝互動＋與攝影師確認集合與費用，顯示待補齊任務卡中的時段 `09:00` / `10:30` / `待確認` 與金額）。
  2. **東茶屋街**（紅褐色木格窗茶屋街道、金箔甜點店）。
  3. **兼六園**（霞之池、徽軫燈籠、以及招牌圓錐放射繩索 **「唐崎松雪吊（Yukitsuri）」** 3D 結構＋攝影師最佳取景框互動點）。
- **防踩雷檢核**：
  - 陷阱 A：若「待補齊任務卡」中的和服時段與金額仍處於「待確認」，店長對話會特別提醒玩家行前務必拍板 `09:00` 或 `10:30` 與總額，並在遊戲中讓玩家當場模擬選擇時段以測試動線時間差。
  - 陷阱 B：穿和服時需確認內搭不露領發熱衣＆防滑草履／足袋，並在歸還截止前逛完東茶屋街與兼六園雪吊完成雙人攝影快門小遊戲。

### Day 5｜1/12（二）金澤 → 大阪：近江町早午餐 × 15:19 早特7 敦賀轉乘 × ICOCA ¥2,310 考驗
- **行程動線**：**近江町市場早午餐** → **`15:19` JR 早特7（北陸新幹線）→ 敦賀轉乘雷鳥號（Thunderbird）→ `18:09` 抵大阪**（**ICOCA 每人扣 `¥2,310`，餘額先儲夠**）→ 入住大阪灣 1/12–13 住宿（連動待補齊任務卡）。
- **3D 場景配置**：
  1. 近江町市場海鮮丼／壽司攤位區（早午餐補充體力）。
  2. 車站大廳：**ICOCA 自動儲值機（黃色／藍色面板機台）**、自動改札口（立體閘門擋板＋螢幕顯示餘額與扣款金額）。
  3. **敦賀站立體轉乘大廳**：新幹線下扶梯 →「在來線特急サンダーバード（雷鳥號）乘換改札」指標 vs 錯誤的「敦賀站一般出站口（東口／西口）」。
- **防踩雷檢核**：
  - 陷阱 A（核心機制）：預設進關時兩人 ICOCA 餘額僅剩 `¥1,200`（或繼承前幾日餘額但不足 `¥2,310`）！若沒先去 **ICOCA 儲值機** 把**兩人各自儲值到 ≥ `¥2,310`** 就直接刷進閘門，閘門會發出「嗶嗶—残高不足（需 ¥2,310）」紅燈擋門並浪費轉乘時間！
  - 陷阱 B：敦賀轉乘必須走「在來線特急轉乘通道」搭上雷鳥號（18:09 抵大阪），走錯一般出站口會被站務員攔下提醒。

### Day 6｜1/13（三）大阪：優惠券全開 × 消耗品與衣服分開結帳 × 海遊館必休陷阱
- **行程動線**：大阪購物日：**梅田券、藥妝電器優惠券**用起來，**消耗品和衣服分開結帳**。**海遊館這天必休，別排**。
- **3D 場景配置**：
  1. 大阪車站／商場連通道：設有一個超吸睛的藍色水族館傳送門／地鐵指標 **「往大阪港・海遊館」**，旁邊立有公告牌寫明 `1/13（三）海遊館休館日`。
  2. 梅田百貨＆大型藥妝電器免稅商場：貨架上有 **藥妝／保健品／零食（消耗品）** 與 **外套／服飾／鞋包（一般物品）**，以及玩家的 **優惠券夾（梅田券、藥妝優惠券、電器優惠券）**。
  3. **免稅收銀櫃台（Tax-Free Counter）**：提供結帳互動介面（選擇「全部混在一起結帳」vs「消耗品與衣服分開結帳」，以及勾選套用對應優惠券）。
- **防踩雷檢核**：
  - 陷阱 A：若玩家被水族館海報吸引跑去搭車往海遊館 → 觸發「撲空踩雷動畫：海遊館今日公休！白跑大阪港浪費 2 小時！」。
  - 陷阱 B：若把消耗品（藥妝零食）跟衣服混在同一筆免稅單結帳 → 店員會把衣服一起封進「日本境內禁拆透明免稅袋」，導致旅伴抗議「衣服被封死沒法穿也沒法分裝行李！」；必須選 **「消耗品與衣服分開結帳」** 並 **套用梅田券＋藥妝電器優惠券** 才算完美過關！

### Day 7｜1/14（四）回程：關西機場「託運前先刷退稅海關機台」終極關卡
- **行程動線**：退房前往關西機場（KIX）→ **退稅海關機台在託運前刷** → 辦理行李託運與報到 → **`19:55` 關西機場起飛 → `22:30` 抵達桃園機場**。
- **3D 場景配置**：
  1. **關西機場第一航廈（KIX T1）4F 國際線出境大廳**：挑高弧形桁架屋頂、航班資訊大看板（`19:55 往桃園 TPE`）。
  2. 正中央顯眼處：**航空公司報到＆行李託運櫃台（Baggage Drop）**（刻意放在正前方當視覺誘餌！）。
  3. 側邊稅關區：**海關電子退稅機台（Customs Tax-Free Kiosk）**（掃描護照確認免稅紀錄）。
  4. 保安檢查口＆登機門（Boarding Gate）。
- **防踩雷檢核**：
  - 陷阱 A（終極大魔王）：若玩家一進機場就直接去正前方的航空公司櫃台把裝有免稅戰利品的大行李託運掉，之後才去刷退稅海關機台 → 立刻跳出「重大踩雷警告：免稅品已進託運行李輸送帶！海關機台若顯示需現場查驗物品將無法出示，可能被追繳消費稅！」。
  - 正確流程：**1. 拖著行李先到「退稅海關機台」刷兩人護照 → 2. 再去「航空公司櫃台」託運行李領登機證 → 3. 通過安檢在 `19:55` 起飛前抵達登機門** → 播放 `22:30 平安抵達桃園` 總結算畫面！

---

## 4. 「📋 待補齊任務卡（行前補完面板）」規格
玩家在標題畫面、過場簡報、或遊戲中隨時按 `Tab`（或點擊右上角 `📋 待補齊 (N)` 按鈕）可開啟互動式「待補齊任務卡」抽屜，資料自動持久化至 `localStorage`（圖片縮圖或原圖存 `IndexedDB`，支援匯出/匯入 JSON）：
1. **高山 1/9 住宿**：住宿名稱輸入框、入住備註、住宿截圖上傳／預覽框（本機圖片檔案選取與預覽，不上傳雲端）。
2. **金澤 1/10–1/11 住宿**：住宿名稱輸入框、入住備註、住宿截圖上傳／預覽框。
3. **大阪灣 1/12–1/13 住宿**：住宿名稱輸入框、入住備註、住宿截圖上傳／預覽框。
4. **1/11 花戀和服＋攝影確切時間**：狀態切換（`待確認（09:00／10:30）` / `已確認 09:00` / `已確認 10:30` / 自訂時間）。
5. **1/11 花戀和服＋攝影確切金額**：日圓金額輸入框 + 狀態切換（`待確認` / `已確認`）。

**即時遊戲連動**：
- 修改任一欄位後，畫面右上角「待補齊數量徽章」即時遞減（5 → 0），且對應關卡內的 **3D 飯店招牌文字、NPC 對話、Day 4 時鐘起點與和服結帳金額** 立即同步更新！

---

## 5. 操作介面、HUD 與測試自動化契約（Technical & Verification Contract）
- **技術棧**：`three` + `vite`（純前端 ES Modules，提供 `npm run dev`、`npm run build`、`npm run preview` 與 `npm test`）。
- **第一人稱操控**：
  - 桌面：`WASD` / 方向鍵移動、`Shift` 快走、滑鼠點擊畫面進入 Pointer Lock 環視（**同時支援「按住滑鼠拖曳轉視角」與 `Q`/`R` 或左右方向鍵轉視角**，確保不鎖滑鼠或自動化測試時也能 100% 順暢操作）、`E` 或空白鍵或點擊畫面互動按鈕觸發目標、`Tab` 開關待補齊任務卡、`M` 開關選關選單。
  - 行動裝置／觸控：左下虛擬搖桿移動、右半螢幕滑動轉視角、大顆互動按鈕。
  - 碰撞與邊界：每個 3D 場景具備清楚的邊界與建築碰撞盒，玩家不會掉出地圖或穿牆卡死。
- **HUD 與視覺引導**：
  - 畫面頂部：日期星期、城市、遊戲時間、氣溫／天氣、保暖度條、體力／心情條、每人 ICOCA 餘額、日圓錢包、行李狀態（拖行中／已寄放）。
  - 畫面左側：當日任務目標清單（即時打勾）。
  - 3D 空間導引：目標互動點上方有柔和發光標記與清楚的繁體中文浮動標籤（準星對準或走近時高亮顯示 `[E] 互動名稱`），加上底部簡易方位羅盤，不會在 3D 場景迷路。
  - 3D 旅伴：一個可愛風格化的 3D 旅伴角色跟隨在玩家側前方／側後方，隨買齊毛帽圍巾、換穿和服等狀態改變外觀配飾，並在關鍵時刻跳出防踩雷提醒對話！
- **自動化測試 Hook（必備）**：
  在 `window.__TRIP_GAME__` 暴露穩定介面供自動化測試與瀏覽器驗收使用：
  - `getState()`: 回傳 `{ currentDay, dayTitle, clock, warmth, stamina, icocaBalance, yen, luggageStored, winterGear, pitfallsTriggered, pitfallsAvoided, objectives, pendingItems, playerPos, nearbyInteractable }`
  - `loadDay(dayNumber)`: 直接載入 Day 1–7 任一關卡（`1`..`7`）
  - `listInteractables()`: 回傳當前場景所有互動點 `{ id, label, position, completed }`
  - `moveNear(interactableId)`: 將玩家瞬移至指定互動點前方安全互動距離並面向它（方便快速自動化腳本與防卡死）
  - `interact(interactableId?)`: 觸發當前準星／最近（或指定 id）互動點
  - `updatePendingConfig(patch)`: 更新待補齊任務卡設定並觸發場景招牌／狀態同步

---

## 6. Acceptance Criteria（驗收標準）
1. `npm run build` 零錯誤產出靜態檔案，無任何外部損壞連結，且無任何真實個資字串。
2. Day 1 至 Day 7 共 7 個獨立 3D 場景皆可完整遊玩通關，每個場景均有辨識度高的主題 3D 地標（梅田霓虹與專櫃、高山老街與飛驒之里合掌點燈、白川鄉可登頂的展望台與合掌村、金澤東茶屋街與兼六園雪吊、敦賀轉乘閘門與 ICOCA 機台、大阪免稅分單櫃台與海遊館休館牌、關西機場退稅海關機台與託運櫃台）。
3. 上述所有核心「踩雷點」與「正確避坑路線」皆有明確互動回饋與過關／總結算評分報告。
4. 「📋 待補齊任務卡」5 大項目（高山 1/9、金澤 1/10–11、大阪灣 1/12–13 住宿＋截圖預覽，花戀 09:00/10:30 時段與金額）可隨時修改、重新整理後仍保留，且即時反映在 3D 場景與任務中。
5. 自動化測試與真實瀏覽器畫面實測（零 Console Error、零 WebGL 崩潰、UI 繁體中文清晰美觀）。

## 7. Current Status
- [x] 需求訪談與 7 日關卡規格定案
- [x] 初始化專案與套件安裝
- [x] 3D 引擎、7 日場景（Codex 建模）、互動機台與待補齊面板實作
- [x] Codex 程式碼審查、邊界條件與 87 項自動化測試驗證
- [x] 瀏覽器實機畫面驗收與介面細節打磨


---

## 8. 3D World Module Contract (`src/world/`) — Codex 3D Procedural Modeling Specification

`src/world/index.js` MUST export:
- `buildDayWorld(dayNumber, pendingConfig)` -> returns a `DayWorld` object for `dayNumber` (`1`..`7`)
- `createCompanion(initialAppearance)` -> returns a `CompanionActor` object (re-exported from `src/world/companion.js`)

### `DayWorld` Return Shape
```js
{
  day: number, // 1..7
  group: THREE.Group, // Root 3D group for the scene (lights, sky props, terrain, buildings, snow particles, landmarks)
  sky: {
    background: number | string, // hex color for scene.background
    fogColor: number | string,
    fogNear: number,
    fogFar: number
  },
  spawn: {
    position: [number, number, number], // [x, groundY, z] (player controller adds eyeHeight ~1.68 above groundY)
    yaw: number // initial camera facing angle in radians
  },
  bounds: { minX: number, maxX: number, minZ: number, maxZ: number },
  getGroundHeight: (x, z) => number, // Returns walkable floor Y at (x, z); supports elevated ramps/slopes/bridges (e.g. Day 3 Shiroyama Observatory trail!)
  colliders: Array<{ minX: number, maxX: number, minZ: number, maxZ: number, minY?: number, maxY?: number, label?: string }>, // Solid AABB obstacles (must NOT block spawn or interactable approach zones!)
  interactables: Array<{
    id: string, // MUST match exact canonical IDs below
    label: string, // Traditional Chinese primary label
    sublabel?: string, // Short hint text
    kind: 'transit' | 'hotel' | 'shop' | 'kiosk' | 'trap' | 'sight' | 'photo' | 'gate',
    position: [number, number, number], // World coordinates [x, y, z] for floating marker & distance check
    radius: number, // Interaction radius (typically 2.4 - 3.4)
    mesh: THREE.Object3D, // Mesh/Group for visual highlight & state animation
    setVisualState?: (statePatch: object) => void // Optional visual state setter (e.g. { open: true, error: false, purchased: true, completed: true })
  }>,
  updatePending: (pendingConfig) => void, // Dynamically redraws 3D hotel/kimono signboards when Pending Tasks Drawer changes!
  update: (dt: number, elapsed: number, gameState?: object) => void, // Per-frame animation (snowfall, water ripple, lantern flicker, beacon ring, gate flaps, train/taxi subtle motion)
  dispose: () => void // Disposes geometries, materials, and CanvasTextures cleanly
}
```

### `CompanionActor` (`src/world/companion.js`) Return Shape
```js
{
  group: THREE.Group,
  getAnchorWorldPosition: (targetVec3?: THREE.Vector3) => THREE.Vector3, // Head-top anchor for speech bubble projection
  setAppearance: (opts: {
    hasThermal?: boolean,
    hasBeanie?: boolean,
    hasScarfGloves?: boolean,
    hasSocks?: boolean,
    wearingKimono?: boolean
  }) => void,
  update: (dt: number, elapsed: number, playerPos: { x: number, y: number, z: number }, playerYaw: number, getGroundHeight?: (x: number, z: number) => number) => void,
  dispose: () => void
}
```

### Canonical Interactable IDs (MUST match across `src/world/` and `src/game/`)
- **Day 1 (`1/8 大阪`)**:
  `d1_haruka_board`, `d1_wrong_train_trap`, `d1_hotel_hearton`, `d1_gear_thermal`, `d1_gear_beanie`, `d1_gear_scarf_gloves`, `d1_gear_socks`, `d1_sleep_finish`
- **Day 2 (`1/9 高山`)**:
  `d2_hida_arrival`, `d2_takayama_hotel`, `d2_sanmachi_stroll`, `d2_ajikura_ticket`, `d2_hidanosato_lightup`, `d2_night_bus_trap`, `d2_taxi_return`
- **Day 3 (`1/10 白川鄉 → 金澤`)**:
  `d3_miyagawa_market`, `d3_bus_to_shirakawa`, `d3_direct_kanazawa_trap`, `d3_coin_locker`, `d3_observatory_view`, `d3_gassho_village`, `d3_bus_to_kanazawa`
- **Day 4 (`1/11 金澤`)**:
  `d4_karen_kimono`, `d4_thin_shoes_trap`, `d4_higashi_chaya`, `d4_kenrokuen_yukitsuri`, `d4_photo_spot`, `d4_kimono_return`
- **Day 5 (`1/12 金澤 → 大阪`)**:
  `d5_omicho_brunch`, `d5_icoca_charger`, `d5_shinkansen_gate`, `d5_tsuruga_wrong_exit`, `d5_tsuruga_thunderbird`
- **Day 6 (`1/13 大阪`)**:
  `d6_kaiyukan_notice`, `d6_kaiyukan_trap`, `d6_coupon_counter`, `d6_pick_consumables`, `d6_pick_clothes`, `d6_taxfree_register`
- **Day 7 (`1/14 回程`)**:
  `d7_customs_kiosk`, `d7_baggage_drop`, `d7_security_boarding`

### 3D Modeling Quality Requirements
- Craft high-detail multi-part procedural architectural landmarks (NOT single plain boxes):
  - **HARUKA / Hida / Shinkansen / Thunderbird trains** with aerodynamic noses, windows, stripe livery, platform tactile blocks.
  - **Edo/Kanazawa wooden streets** (`三町老街`, `東茶屋街`) with tiled/snowy eaves, vertical lattice *kimusuko* windows, noren curtains, *sugidama* cedar balls, glowing paper lanterns.
  - **Gassho-zukuri steep thatched A-frame houses** (`飛驒之里` night spotlighting + pond reflection, `白川鄉` village + walkable elevated `城山展望台` wooden deck overlooking the valley).
  - **Kenrokuen Garden** (`兼六園`) with geometrically accurate conical **Yukitsuri (`雪吊`)** central pole + dozens of radiating golden ropes over sculpted pine branches, two-legged **Kotojitoro stone lantern**, pond & arched stone bridge.
  - **Station & Airport Kiosks**: recognizable **ICOCA charge machine**, **animated ticket gates** with swinging red/green flaps (`setVisualState({ open, error })`), **Tax-Free dual counters**, **Renzo Piano curved steel roof trusses at KIX T1**, **Customs Passport Kiosk (`税関 CUSTOMS`)**, and **Airline Baggage Drop conveyor counter**.
- Ensure `typeof document === 'undefined'` fallback (e.g. offscreen stub texture in Node headless unit tests) so `src/world/` can also be imported and geometry/collider-tested directly in `node --test`!
