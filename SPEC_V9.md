# 行前彩排遊戲 規格書 V9（`SPEC_V9.md`）

- **依據分支／commit**：
  - 遊戲實作基準：`origin/claude/project-thread-y2otzi`（PR #5，commit `93fe5bdc638c5432622a5bf756611f2c20ba7fc0`）
  - 參考主線：`origin/main`（`3d699f5`，僅作歷史對照）
  - 前版規格：`origin/agy/spec` `SPEC_V8.md`（commit `926bac6`）
  - 工作單：`origin/claude/project-thread-y2otzi:docs/ai/WORKORDER.md`（2026-12-29 第二輪）
- **依據實測報告**：`origin/codex/qa` `docs/qa/round-2.md`（commit `1d4b9d3`，受測版本 `93fe5bdc638c5432622a5bf756611f2c20ba7fc0`；P1 0 項、P2 0 項、P3 0 項，前次 `round-1.md` 五項皆已修復）
- **撰寫日期**：2026-12-29（台北時間）
- **定位與範圍**：本文件僅訂定規格，不修改任何遊戲程式碼（`src/`、`tests/`、`index.html`、`package.json`）。所有真實現場敘述均經 2026-12-29 實際連線查證官方頁面內文；官方頁面未明寫之細節一律標示「未能確認」，不自行推論。本文件不含任何個人資料。

---

## 一、Day 1～Day 7 逐日現場比對總表（對照 `93fe5bd` 現況）

| 天數 | 路線順序・左右方位・樓層・招牌・距離感檢核 | 對應官方原始來源（2026-12-29 實連驗證） | `93fe5bd` 狀態 |
|---|---|---|---|
| **Day 1** | 桃園 T1 **1F 報到託運 → 上 3F 安全檢查・證照查驗** | 樂桃航空 TPE 機場指南：[flypeach.com](https://www.flypeach.com/tw/lm/ai/airports/airportguide_international/tpe)（內文明載「第一航廈 1 樓機場櫃台報到」、「第一航廈 3 樓進行手提與隨身行李安全檢查」） | ✅ 已完成（勿改） |
| **Day 1** | 關西機場 T1 國際線抵達：**3F 入國審查（2025/3 改裝啟用）→ 下 1F 行李轉盤・稅關 → 1F 到達大廳**（舊規格誤植為 2F） | 関西エアポート官方新聞稿 PDF：[19680ca2-t1r-grandopen.pdf](https://assets.kansai-airports.co.jp/19680ca2-t1r-grandopen.pdf)（明載 2025/2/26 南側與 2025/3/18 北側啟用「3階入国審査場」「3階到着免税店舗」）；法務省入管廳：[001425123.pdf](https://www.moj.go.jp/isa/content/001425123.pdf)（明載 2025/4 起導入共同キオスク）；外幣兌換處頁：[currency-exchange](https://www.kansai-airport.or.jp/service/money_insurance/currency-exchange)（明載「国際線到着エリア1階」）。3F 審查直下 1F 轉盤細節另參照媒體報導：[aviationwire.jp/archives/318504](https://www.aviationwire.jp/archives/318504)（確切樓高公尺數：**未能確認**） | ❌ 待改（**第 2 項**） |
| **Day 1** | 關西空港站 JR HARUKA 晚間班次：每小時 **`:16`／`:46`** 發車；抵達 JR 大阪站 **B2F 24 番線**（非 21 番線） | JR 西日本關西空港站時刻表：[3162069001](https://timetable.jr-odekake.net/station-timetable/3162069001)（含 2027/01 資料，17:16/17:46、18:16/18:46、19:16/19:46、20:16/20:46）；はるか24号：[256881](https://timetable.jr-odekake.net/train-timetable/256881?date=20261222)（明載大阪 13:31 着／24 番のりば） | ✅ 已完成（勿改；車門大步長測試見**第 8 項**） |
| **Day 1** | JR 大阪站 1F 西口 → 左手 KITTE 大阪、右手 JR 高架、過斑馬線至ハートンホテル西梅田（西口徒步約 3 分） | ハートンホテル西梅田官方交通頁：[hearton.co.jp/access/nishi-umeda](https://www.hearton.co.jp/access/nishi-umeda)（明載「西口改札を出て左…外へ出たら右…左手側にKITTE大阪…正面に当ホテル」、「JR大阪駅西口より徒歩約3分」） | ✅ 已完成（勿改） |
| **Day 1** | `UNIQLO UMEDA` 位於 **`LINKS UMEDA 1・2階`**，營業 **`10:00–21:00`**（2025/10/24 開幕） | UNIQLO 官方新聞稿：[uniqlo.com/jp/ja/news/topics/2025103101/](https://www.uniqlo.com/jp/ja/news/topics/2025103101/)（明載棟名、樓層與營業時間）。自ハートンホテル西梅田出發的官方步行分鐘數：**未能確認** | ⚠️ 僅路標已補，店招與 zone title 待補（**第 7 項**） |
| **Day 2** | 名古屋站 **11 番線**、**09:39 發車特急ひだ 5 號**（HC85 系）；內裝含加大行李空間、全席插座、全彩 LCD、雙層隔音地板；象徵色為赤與青漸層 | JR 東海 2026/3/18 新聞稿：[nws000001_00431.html](https://jr-central.co.jp/news/release/nws000001_00431.html)（明載ひだ 5 号名古屋 9:39 発）；推し旅頁：[nobunaga3rd](https://recommend.jr-central.co.jp/oshi-tabi/nobunaga3rd/)（明載ひだ 7 号名古屋駅 11 番線）；HC85 設計與量產新聞稿：[nws002823.html](https://jr-central.co.jp/news/release/nws002823.html)、[nws003106.html](https://jr-central.co.jp/news/release/nws003106.html)、編成：[unit.html](https://railway.jr-central.co.jp/train/express/detail_02_08/unit.html)。普通車座椅織布顏色、5 號官方文字月台番號、岐阜換向專文：**未能確認**（5 號 11 番線另見第三方 [NAVITIME](https://www.navitime.co.jp/diagram/timetable?node=00008576&displayLine=00000028&updown=1)） | ❌ 仍為舊實心 `vehicle('hida')`，待改可走進車廂（**第 6 項**） |
| **Day 2** | 高山站前東口（乗鞍口）→ 濃飛巴士中心（JR 高山駅横・東口）、過宮川（鍛冶橋）為三町古街；飛驒之里免費夜間接駁車在**高山站西口** | 飛驒之里 2026/12/22 公告：[hidanosato.com/news/guidance-2/](https://hidanosato.com/news/guidance-2/)（明載 1/9(土) 起開催、「乗車場所/高山駅 西口（濃飛バス乗り場は東口です）」、「乗車定員/20名」）；濃飛巴士：[jo0032](https://www.nouhibus.co.jp/bustrip/jo0032/)（明載「ＪＲ高山駅横」）。濃飛巴士中心位於東口北側或南側、以及免費接駁末班 `19:50`（時刻表僅為傳單圖檔）：**未能確認**（見**第 8 項**） | ✅ 空間配置與 4 盞燈已完成（勿改；`bake()` 減負併入**第 3 項**） |
| **Day 3** | 宮川朝市在**宮川東岸**（鍛冶橋至彌生橋，12–3 月 8:00–12:00，高山站徒步 10 分），往西過鍛冶橋回高山濃飛巴士中心 **4 番のりば** 往白川鄉 | 岐阜縣觀光官網：[kankou-gifu.jp/spot/detail_1241.html](https://www.kankou-gifu.jp/spot/detail_1241.html)；濃飛巴士：[jo0032](https://www.nouhibus.co.jp/bustrip/jo0032/) | ✅ 動線已完成（勿改；`bake()` 減負見**第 3 項**） |
| **Day 3** | 白川鄉展望台接駁小巴（和田家旁發車、單程 ¥300、9:00–15:40）、東側小水渠不再誤標「相逢橋」（已改 `用水路の橋`）、往金澤高速巴士 **15:55 發 → 金沢駅西口 17:20 着**（白川郷バスターミナル） | 濃飛巴士時刻表（2026/12/1 改定）：[nouhibus.co.jp/route_bus/shirakawago/](https://www.nouhibus.co.jp/route_bus/shirakawago/)（明載和田家旁シャトルバス ¥300、`白川郷（荻町）15:55 発 → 金沢駅西口 17:20 着`、¥2,900） | ⚠️ 南端站牌僅寫 `15:55 金澤駅`，待補總站與西口（**第 7 項**）；`d3_shirakawago` 效能最低需 `bake()`（**第 3 項**） |
| **Day 4** | **金沢きもの花恋**（兼六元町 2-4，9:00–18:00，兼六園對面）接待著裝與歸還於**同一棟町家**；**浅野川大橋**為 1922 年國登錄有形文化財、**鐵筋混凝土造 3 連充腹拱橋**（橋長 55m、寬 17m） | 金沢きもの花恋官網：[kimono-karen.jp 流程頁](https://www.kimono-karen.jp/column/it-is-safe-to-know-the-flow-of-kanazawa-kimono-rental.php)；文化廳官方：[文化遺産オンライン 181943](https://online.bunka.go.jp/heritages/detail/181943)、[国指定文化財等データベース 101/00002033](https://kunishitei.bunka.go.jp/heritage/detail/101/00002033)；金沢市観光協会：[detail_10003.html](https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10003.html)。官方文字**未明寫「白色」與「復古路燈」樣式**，兼六元町至東茶屋街確切步行分鐘數亦：**未能確認** | ❌ 仍分兩棟町家＋單跨木橋（**第 5 項**）；`d4_kanazawa` 為效能最低三區之一需 `bake()`（**第 3 項**） |
| **Day 4** | 兼六園唐崎松旁補上 **霞ヶ池** 與小島，徽軫燈籠、唐崎松、內橋亭皆沿池邊 | 兼六園官方散步地圖：[course.html](https://shiro-niwa.pref.ishikawa.lg.jp/kenrokuen-garden/course.html) | ✅ 已完成（勿改） |
| **Day 5** | 近江町市場（武藏ヶ辻）與金澤站分離（**徒步約 15 分**）；15:19 往敦賀列車為 **はくたか563号、13 番線**（非つるぎ），16:16 抵敦賀 **14 番線** | 近江町市場店舖頁：[ohmicho-ichiba.com/gourmet/shop72601/](https://ohmicho-ichiba.com/gourmet/shop72601/)（明載「金沢駅より徒歩でも15分」）；JR 時刻表：[274491](https://timetable.jr-odekake.net/train-timetable/274491?date=20260301)（明載金沢 15:19 発 13 番、敦賀 16:16 着 14 番）。金澤站新幹線月台是否為 3F（構內圖為 GIF 圖片）：**未能確認**（見**第 8 項**） | ✅ 已完成（勿改；樓層待圖檔核實） |
| **Day 6** | 梅田站 M16 與心齋橋筋 M19 分離、北行終點改 **箕面萱野**（非千里中央） | 大阪地鐵時刻表（前版引用，本次自動瀏覽工具回報該站受限未能讀取內文，沿用 `WORKORDER.md` 已確認記錄）：[29089/1019/2](https://kensaku.osakametro.co.jp/timetable/subway/dia/station/29089/1019/2) | ✅ 已完成（勿改） |
| **Day 6** | **海遊館 2027 年 1 月休館日**：實為 **`2027年1月12日(火)・13日(水)`**（非 `1/13–1/14`） | 海遊館官方「営業時間・休館日」：[kaiyukan.com/info/hours/](https://www.kaiyukan.com/info/hours/)（2026-12-29 實連明載「次回の休館日：2027年1月12日(火)・13日(水)」） | ❌ 告示牌與文案誤寫 `1/13–1/14`（**第 1 項**） |
| **Day 7** | 關西機場 T1 **4F** 國際線出發大廳：2026/11/1 起退稅新制，安檢託運前至 **Customs Kiosk（24 hours）** 掃護照（綠燈可託運、紅燈須查驗）；4F 大窗外停機坪與客機應位於低處呈現居高俯瞰 | 關西機場官方：[en/tax-refund](https://www.kansai-airport.or.jp/en/tax-refund)、[en/node/26166](https://www.kansai-airport.or.jp/en/node/26166)（皆明載 2026/11/1 新制、T1 4F Before security、24 hours、GREEN/RED 規則）。4F 地板距停機坪確切公尺數：**未能確認** | ❌ 停機坪與客機仍與 4F 同高 `y = 0`（**第 4 項**） |

---

## 二、待修正項目（依重要性排序，共 8 項）

> `docs/qa/round-2.md` 本輪確認 **P1 0 項、P2 0 項、P3 0 項**；以下依「實況日期勘誤 → 跨樓層動線錯誤 → 實測效能最低三區 → 工作單指定未完成真實感項目 → 既有規格遺留文字 → 大步長測試與待確認清單」排序。

### 第 1 項：Day 6 海遊館 2027 年 1 月休館日期勘誤（`1/13–1/14` → `1/12(火)・1/13(水)`）

- **現在的樣子**：
  - `src/world/machines.js` 第 260、298 行告示牌寫 `海遊館 2027/1/13–1/14 施設点検休館`。
  - `src/game/campaign.js` 第 680 行與 `src/game/pitfalls.js` 第 81 行文案亦寫 `2027/1/13–1/14 年度設施點檢連休兩天`。
- **真實的樣子和來源**：
  - 海遊館官方「営業時間・休館日」頁面（2026-12-29 實連驗證：https://www.kaiyukan.com/info/hours/ ）內文明載：**「次回の休館日：2027年1月12日(火)・13日(水)」**。Day 6（2027/1/13 週三）仍屬休館日，但連休兩日應為 1/12–1/13，1/14（Day 7）並未休館。
- **要改哪個檔案**：
  - `src/world/machines.js`、`src/game/campaign.js`、`src/game/pitfalls.js`（僅替換文字字串，不改任何互動 `id` 或踩雷邏輯）。
- **驗收條件**：
  1. 程式碼與 `d6_umeda` 內所有看板／文案不含 `1/13–1/14`，並包含 `2027/1/12` 與 `1/13`。
  2. `tests/round2-fixes.test.mjs` 的 `d6_umeda`／`d6_osaka` 4 mm 地板淨空測試與 `tests/realism-round2.test.mjs` 既有 Day 6 測試全數通過。
- **對手機流暢度的影響**：
  - 純文字字串替換，0 新增幾何體、0 新增貼圖、0 新增動態光源。

---

### 第 2 項：Day 1 關西機場 T1 國際線入境跨樓層補正（2025/3 改裝後為「3F 入國審查 → 下 1F 行李轉盤・稅關」，非平層亦非 2F）

- **現在的樣子**：
  - `src/world/airport.js`（`buildKansaiEntry()`）與 `src/world/days/day1.js`（`d1_kix_entry`，`minZ: -42`）將 Wing Shuttle 月台門（`z = 7`）、共同自助機／入國審查（`z = -5`～`-10.5`）、行李轉盤（`z = -21`）與稅關（`z = -35`）全部鋪在 `y = 0` 平面；懸吊指標僅寫 `① 入国審査 ↑ 8 m`／`② 手荷物受取 ↖ 8 m`／`③ 税関 ↑ 9 m`。
  - `SPEC_V8.md` 曾將入國審查誤記為 `2F`，與 2025 年 3 月完成之 T1 改裝現況不符。
- **真實的樣子和來源**：
  - 関西エアポート官方新聞稿 PDF（2025-01-27 發行，已實連驗證：https://assets.kansai-airports.co.jp/19680ca2-t1r-grandopen.pdf ）明載 2025 年 2 月 26 日啟用 **「3階入国審査場（南）・3階到着免税店舗（南）」**、3 月 18 日啟用 **「3階入国審査場（北）・3階到着免税店舗（北）」**。
  - 法務省出入國在留管理廳資料（已實連驗證：https://www.moj.go.jp/isa/content/001425123.pdf ）明載 2025 年 4 月起關西機場 T1/T2 導入共同キオスク。
  - 關西機場外幣兌換官方頁（已實連驗證：https://www.kansai-airport.or.jp/service/money_insurance/currency-exchange ）明載「国際線到着エリア1階」。
  - 關於 **3F 入國審查完畢後直下 1F 行李轉盤** 之報導（非機場官方網域，作為動線補充說明）：https://www.aviationwire.jp/archives/318504 。
  - **未能確認**：3F 入國審查樓板距 1F 行李轉盤樓板之確切建築公尺數（官方文字未明載，遊戲內可沿用 `levels.js` 樓層比例）。
- **要改哪個檔案**：
  - `src/world/days/day1.js`（適度向北延伸 `d1_kix_entry` 的 `minZ` 以容納下行手扶梯斜坡與上下層平台）
  - `src/world/airport.js`（`buildKansaiEntry()` 改共用 `src/world/levels.js`：Wing Shuttle 與入國審查設於 `3F` 高層，過審查隔牆後設置兩側具護欄碰撞盒之下行手扶梯降至 `y = 0` 之 `1F` 行李轉盤與稅關區；指標改標 `【3F】① 入国審査 → ↓ 1F 手荷物受取・税関 → 1F 到着ロビー`，並可於審查後加註 `3F 到着免税` 看板文字，不新增互動點）
- **驗收條件**：
  1. `d1_kix_immigration` 站立點 `world.getGroundHeight` 明顯高於 `1F`（例如 `>= 3.0`，與桃園 `3.6` 同級），`d1_kix_baggage` 與 `d1_kix_customs` 站立點 `=== 0`。
  2. 下行手扶梯兩側具側板碰撞盒，玩家不可自側邊或 3F 樓板邊緣墜落；`tests/browser/walk.mjs`（1440×900 與 390×844）完整通關與 `d1_skip_airport` 捷徑皆通過，且截圖無看穿樓板。
- **對手機流暢度的影響**：
  - `buildKansaiEntry()` 結尾已呼叫 `bake(group)`，新增樓板與手扶梯沿用無貼圖靜態幾何體；區域動態光源數維持 `0`（僅全域主光與環境光）。
  - 基線參考（`docs/qa/round-2.md`，SwiftShader 軟體繪圖、2 vCPU、DPR 1、每區進場取 9 個 `requestAnimationFrame` 時間戳並略過前 2 個間隔取後 6 個平均／最低）：目前 `d1_kix_entry` 桌面平均 `0.249` / 最低 `0.217` FPS，手機平均 `0.304` / 最低 `0.241` FPS。實作後不得新增透明大玻璃面或額外動態光源。

---

### 第 3 項：Day 3 白川鄉・宮川朝市與 Day 4 金澤兼六園（`round-2.md` 實測最低 FPS 三區）靜態幾何整區合批（`bake()`）

- **現在的樣子**：
  - `day5.js`、`day6.js`、`day7.js` 及 `airport.js`、`taoyuan.js`、`umeda.js`、`umekita.js` 皆已呼叫 `bake()`；但 `src/world/days/day3.js`（`d3_takayama_morning`、`d3_shirakawago`）與 `src/world/days/day4.js`（`d4_kanazawa`）皆**未對 zone group 呼叫 `bake()`**。
  - `day3.js` 內包含 44 段 `城山展望台` 雪坡與柱欄、24 階台階、兩條水渠數十塊石積み護岸、木橋 18 塊橋板等零散靜態 `Mesh`；`day4.js` 僅局部 `fuse()` 了 `花戀和服`、`kotojitoro`、`花戀・返却處` 與四個命名群組，其餘 `river` 橋體、石板步道（28 排 × 3 塊）、石燈籠、土塀、植栽雪堆皆為獨立 `Mesh`。（同屬未整區 `bake()` 之 `src/world/days/day2.js` 的 `rail`、`town`、`night` 亦僅呼叫 `fuse(house)`。）
- **真實的樣子和來源**：
  - 本項為效能工程項目（非現實景觀修正）。依據 `origin/codex/qa` `docs/qa/round-2.md`（commit `1d4b9d3`；量測方式為雲端 Chromium 156、SwiftShader 軟體繪圖、2 vCPU、DPR 1、每區進場取 9 個 `requestAnimationFrame` 時間戳、略過前 2 個間隔取後 6 個平均／最低），全遊戲最低 FPS 三區依序為：
    - Day 3 白川鄉 `d3_shirakawago`：桌面平均 `0.074` / 最低 `0.058` FPS；手機平均 `0.288` / 最低 `0.195` FPS
    - Day 3 宮川朝市 `d3_takayama_morning`：桌面平均 `0.089` / 最低 `0.060` FPS；手機平均 `0.340` / 最低 `0.278` FPS
    - Day 4 金澤兼六園 `d4_kanazawa`：桌面平均 `0.074` / 最低 `0.061` FPS；手機平均 `0.330` / 最低 `0.265` FPS
    - 另 Day 2 `d2_hidanosato`（桌面 `0.129 / 0.100`、手機 `0.692 / 0.458`）、`d2_takayama_town`（桌面 `0.145 / 0.104`、手機 `0.163 / 0.138`）亦偏低。
- **要改哪個檔案**：
  - `src/world/days/day3.js`（於 `morning()` 與 `day3()` 末尾對非動態靜態群組呼叫 `bake()`，保留 `userData.moving` 水面、巡走 NPC 與具名群組）
  - `src/world/days/day4.js`（於 `day4()` 末尾對靜態群組呼叫 `bake()`，留意保留 `DynamicSign`、`userData.moving`、`tests/round2-fixes.test.mjs` 所檢查之具名物件與 `pine` 視線檢查結構）
  - `src/world/days/day2.js`（建議一併於 `rail`、`town`、`night` 末尾針對靜態無動態屬性子群組呼叫 `bake()`，避開 `ticks` 動態更新之 `ticket`、`scenery` 與 `house` 內 `SpotLight`）
- **驗收條件**：
  1. `tests/shirakawago.test.mjs`、`tests/round2-fixes.test.mjs`、`tests/realism-round2.test.mjs`、`tests/world.test.mjs` 全數通過。
  2. 實作 PR 須以同一套 `traverseVisible` 腳本比較改動前後 `d3_shirakawago`、`d3_takayama_morning`、`d4_kanazawa` 之可見 `Mesh` 數量，確認明顯下降；`1440×900` 與 `390×844` 截圖無缺件、無材質錯色。
- **對手機流暢度的影響**：
  - 未經實測前不寫估算百分比。客觀現況為 `d3_shirakawago`、`d3_takayama_morning`、`d4_kanazawa` 皆為 `0` 盞區域 `PointLight`/`SpotLight`（僅全域主光與環境光），透過 `bake()` 將靜態無貼圖零件合併為頂點上色網格，可減少 Draw Calls 與場景圖遍歷成本；實際 FPS 改善幅度留待 `docs/qa/round-3.md` 同條件（SwiftShader 1440×900 與 390×844）對照 `round-2.md` 基線驗證。

---

### 第 4 項：Day 7 關西機場 T1 4F 國際線出發大廳俯瞰機坪高差與空橋結構（並補充 `24h`／`2026/11` 新制說明）

- **現在的樣子**：
  - `src/world/days/day7.js`（第 39–40 行）雖標示 `4F International Departures`，但室外停機坪柏油鋪在 `y = -0.14`、客機 `parkedAirliner()` 停在 `y = 0`，從 4F 帷幕窗望出飛機起落架與大廳地板齊平。
  - `src/world/kixReturn.js` 已標示「先刷護照，再託運行李」與 `税関 CUSTOMS` 紅綠燈（`src/world/machines.js`），但未註明機台 **24 小時**可用及 **2026/11/1 新制**背景。
- **真實的樣子和來源**：
  - 關西機場官方 `Tax Refund Information`（https://www.kansai-airport.or.jp/en/tax-refund ）與 `Tax refund kiosk`（https://www.kansai-airport.or.jp/en/node/26166 ）（2026-12-29 實連驗證）：明載自 **2026 年 11 月 1 日起**實施市區含稅付款、離境機場海關確認後退稅；**T1 4F 安檢前（Before security）** 設 **Customs Kiosk（24 hours）**，綠燈可託運行李、紅燈須持購買品至海關查驗。
  - 4F 國際線出發層高於 1F 地面層（前述 `19680ca2-t1r-grandopen.pdf` 與官方結構確認）；**4F 地板距室外停機坪之確切公尺數：未能確認**。
- **要改哪個檔案**：
  - `src/world/days/day7.js`（將停機坪柏油、藍色邊燈 `edge`、黃色停止線與 `parkedAirliner()` 下移至明顯低於 `y = 0` 之高度如 `y = -7.5`～`-8.5`，補上一節自 `z = -27` 航廈外下傾連向客機前艙門的靜態空橋，交由既有 `bake(group)` 一併合批）
  - `src/world/kixReturn.js`（於既有海關引導橫幅補充 `24h` 與 `2026/11 新制・託運前必辦`）
- **驗收條件**：
  1. `d7_kix_hall` 內 `airliner-exterior` 與停機坪柏油世界座標 `y <= -6`；1440×900 與 390×844 截圖從大廳望向 `-Z` 窗外呈現向下俯瞰機背與下傾空橋的透視關係。
  2. `d7_kix_hall` 招牌含 `24h`（或 `2026/11`）；`tests/world.test.mjs` 的 `customs lamps switch exclusively` 測試通過。
- **對手機流暢度的影響**：
  - 僅平移既有停機坪／客機／邊燈 Y 座標並新增一節併入 `bake(group)` 的靜態空橋；`0` 新增貼圖、`0` 新增動態光源。基線參考（`docs/qa/round-2.md`，SwiftShader）：目前 `d7_kix_hall` 桌面 `0.162 / 0.127` FPS、手機 `0.687 / 0.448` FPS。

---

### 第 5 項：Day 4 花戀和服合併為單一町家店面 ＋ 浅野川大橋重塑為三連充腹混凝土拱橋

- **現在的樣子**：
  - `src/world/days/day4.js` 第 36 行於 `[-6, -2]` 蓋了 `花戀和服`（`d4_karen_kimono`），第 110 行又在 `[-6, -8.6]` 蓋了**第二棟獨立町家** `花戀・返却處`（`d4_kimono_return`）。
  - 第 19 行 `浅野川大橋`（`x = 9, z = -22`）沿用 `src/world/cabins.js` 的 `buildRiverBridge()` 單跨深灰木橋造型（`woodColor: 0x8b8780`）。
- **真實的樣子和來源**：
  - **金沢きもの花恋**（官方頁面，2026-12-29 實連驗證：https://www.kimono-karen.jp/column/it-is-safe-to-know-the-flow-of-kanazawa-kimono-rental.php ）：明載唯一店址「〒920-0931 石川県金沢市兼六元町2-4」、營業「午前 9:00 ～ 午後 6:00」、位於「兼六園の目の前」，且流程第 2 步「ご来店受付」、第 3 步「落ち着いた金沢町屋の和室で着付け」、第 6 步「**18時までにお戻りいただき、お着替えが終わると返却完了です**」——著裝與返却確於**同一棟町家**完成。（舊規格所列 `/access/` 與 `/flow/` 未於本次檢索找到，改以此實連頁面為準。）
  - **浅野川大橋**（文化廳官方 `文化遺産オンライン` https://online.bunka.go.jp/heritages/detail/181943 、`国指定文化財等データベース` https://kunishitei.bunka.go.jp/heritage/detail/101/00002033 、金沢市観光協会 https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10003.html ，2026-12-29 皆已實連驗證）：明載大正 11 年（1922）建造之國登錄有形文化財（登錄番號 17-0039），**「鉄筋コンクリート造3連充腹アーチ橋、橋長55m、幅員17m」**，**「スパンドレル部をドイツ壁風に，アーチ環を目地付きコンクリート洗出しで仕上げ，橋脚の水切部に花崗岩を用いる」**。
  - **未能確認**：前述官方文字並未明寫「白色」與「復古路燈」樣式（僅載德國風灰泥牆面、水洗混凝土拱環與花崗岩橋墩分水尖，以及大正浪漫氛圍）；兼六元町／兼六園至東茶屋街的確切步行分鐘數（如先前寫的 12–15 分鐘）亦未能於官方頁面文字中確認。
- **要改哪個檔案**：
  - `src/world/days/day4.js`（移除 `[-6, -8.6]` 重複的第二棟 `machiya`，將 `[-6, -2]` 整合為單一寬面町家並設左右雙入口：`受付・着付` 對應 `d4_karen_kimono`、`当日返却口` 對應 `d4_kimono_return`，維持兩互動點間距 `>= 3.5m` 以避免 `nearestInteractable` 誤觸，完整保留 `schedule` 動態價格／時段看板）
  - `src/world/cabins.js` 或 `src/world/days/day4.js`（針對 `浅野川大橋` 新增三連充腹混凝土拱肋、兩座花崗岩分水尖橋墩與淺灰／米灰德國風灰泥牆側緣，不更動 `buildRiverBridge` 預設值以免影響 Day 2／Day 3 鍛冶橋）
- **驗收條件**：
  1. `d4_kanazawa` 內 `花戀` 町家主體僅有 **1 棟**（不再有第二棟獨立 `花戀・返却處` 建築）。
  2. `d4_karen_kimono` 與 `d4_kimono_return` 各自站立點可獨立命中且互不干擾；`tests/world.test.mjs` 的動態價格／時段看板測試與 `tests/round2-fixes.test.mjs` 兼六園雪吊視線測試全數通過。
  3. 側視截圖可見 `浅野川大橋` 呈現 3 個連續拱洞與兩座分水橋墩，橋面通行高度連續不卡住（不破壞既有 `river.heightAt`）。
- **對手機流暢度的影響**：
  - 減少一棟重複 `machiya`（實測減少之零件數於實作後統計，不寫未量測數值）；三連拱橋改用低段數靜態幾何體並隨第 3 項一併 `bake()`；`0` 新增貼圖、`0` 新增動態光源。

---

### 第 6 項：Day 2 名古屋站「在來線 11 番線」與 HC85 系特急ひだ 5 號可走進車廂

- **現在的樣子**：
  - Day 1（HARUKA）、Day 5（北陸新幹線 W7、特急雷鳥號）皆已採用 `buildWalkableTrainCabin()`，唯獨 `src/world/days/day2.js` 的 `d2_nagoya_hida`（第 123 行）仍擺放不可走入之舊式實心 `vehicle('hida')`，月台未標示 `11番線`，列車前後軌道區亦無防墜碰撞盒。
- **真實的樣子和來源**：
  - **09:39 特急ひだ 5 號**：JR 東海 2026-03-18 官方新聞稿（https://jr-central.co.jp/news/release/nws000001_00431.html ，已實連驗證）明載 **「ひだ 5 号（名古屋 9：39 発、飛騨古川 12：35 着）」**。
  - **名古屋站 11 番線**：JR 東海推し旅官方頁（https://recommend.jr-central.co.jp/oshi-tabi/nobunaga3rd/ ，已實連驗證）明載特急ひだ（如 7 號）於 **名古屋駅 11 番線** 發車；第三方時刻表 NAVITIME（https://www.navitime.co.jp/diagram/timetable?node=00008576&displayLine=00000028&updown=1 ）亦顯示 09:39 ひだ 5 號為 11 番線。（JR 東海官方名古屋站構內圖 `map.html` 為圖片檔，文字未明載 5 號月台番號，因此正式官方文字來源標記為部分佐證。）
  - **HC85 系設計與內裝設備**：JR 東海官方新聞稿（2019-10-28 https://jr-central.co.jp/news/release/nws002823.html 、2021-01-20 https://jr-central.co.jp/news/release/nws003106.html 、車輛編成 https://railway.jr-central.co.jp/train/express/detail_02_08/unit.html ，皆已實連驗證）明載：輕量不鏽鋼車體、象徵標誌為「飛騨紅葉與南紀海之赤青二色漸層＋三條流線」、**全車加大容量行李空間（荷物スペース）、全席插座、全彩液晶顯示器（LCD）車內資訊屏、雙層隔音地板**。
  - **未能確認**：上述官方文字新聞稿未明寫普通車座椅織布顏色色碼，亦未以文字專頁確認岐阜站進行方向轉換，標示「未能確認」。
- **要改哪個檔案**：
  - `src/world/cabins.js`（於 `trains` 塗裝表新增 `hida`，保留大型行李置放架與車內全彩資訊屏造型）
  - `src/world/days/day2.js`（`d2_nagoya_hida` 改呼叫 `buildWalkableTrainCabin()`，將既有互動 ID `d2_hida_arrival` 綁定於車內座位，補齊月台兩端軌道防墜 `solid()`，月台看板補註 `11番線`，並於末尾呼叫 `bake(platform)`）
- **驗收條件**：
  1. 比照 `tests/train-cabins.test.mjs`，玩家可自月台經 `+X` 車門走入玄關、沿中央走道至座位觸發 `d2_hida_arrival`，側牆、座椅排、前後端牆與軌道區皆正確阻擋穿牆／墜軌。
  2. 月台看板含 `11番線`、`09:39`、`ひだ5号`、`岐阜`。
- **對手機流暢度的影響**：
  - 與 Day 1 `d1_haruka_platform`、Day 5 兩列列車共用同一套低面數模板並加上 `bake(platform)`；`0` 新增貼圖、`0` 新增動態光源。基線參考（`docs/qa/round-2.md`，SwiftShader）：目前 `d2_nagoya_hida` 桌面 `0.256 / 0.203` FPS、手機 `0.351 / 0.280` FPS。

---

### 第 7 項：Day 1 `UNIQLO UMEDA` 店招／標題補全 ＋ Day 3 白川鄉南端往金澤站牌文字修正

- **現在的樣子**：
  - **Day 1 (`src/world/days/day1.js` 第 113、188 行)**：`umeda.js` 街口路標與客房門互動文字已寫明 `LINKS UMEDA 1・2F`，但 `d1_uniqlo_store` zone title 與 `walkInStore` 店招仍僅寫 `UNIQLO UMEDA｜21:00 閉店`，未補上 `LINKS UMEDA 1・2F` 與開場時間 `10:00`。
  - **Day 3 (`src/world/days/day3.js` 第 189 行)**：東側水渠小橋已修正為 `用水路の橋`（不再誤標相逢橋），但南端 `z = -66` 的往金澤站牌仍僅寫 `15:55 金澤駅`，未註明總站名 `白川郷バスターミナル` 與終點 `金沢駅西口`。
- **真實的樣子和來源**：
  - **UNIQLO UMEDA**：官方新聞稿（2025-10-31，https://www.uniqlo.com/jp/ja/news/topics/2025103101/ ，已實連驗證）明載 **「店舗名：UNIQLO UMEDA／営業時間：10:00～21:00／住所：大阪府大阪市北区大深町1番1号 LINKS UMEDA 1・2階」**。自ハートンホテル西梅田步行至此店之分鐘數：**未能確認**（官方未載明，不寫死分鐘數）。
  - **白川鄉往金澤高速巴士**：濃飛巴士官方時刻表（https://www.nouhibus.co.jp/route_bus/shirakawago/ ，已實連驗證）明載 **`白川郷（荻町）15:55 発 → 金沢駅西口 17:20 着`**（單程 ¥2,900、予約制），乘車總站為 **白川郷バスターミナル**。
- **要改哪個檔案**：
  - `src/world/days/day1.js`（更新 `d1_uniqlo_store` zone title 與 `walkInStore` 店招為 `UNIQLO UMEDA（LINKS UMEDA 1・2F）｜10:00–21:00`）
  - `src/world/days/day3.js`（**不移動任何碰撞盒或互動點座標**，僅將 `z = -66` 站牌文字改為 `白川郷バスターミナル\n15:55 金沢駅西口行`）
- **驗收條件**：
  1. `d1_uniqlo_store` 看板文字包含 `LINKS UMEDA` 與 `10:00`。
  2. `d3_shirakawago` 南端站牌包含 `白川郷バスターミナル` 與 `金沢駅西口`，且 `tests/shirakawago.test.mjs`（26 個碰撞盒、5 個互動點座標與城山雪坡曲線）100% 通過。
- **對手機流暢度的影響**：
  - 純看板文字更新，`0` 新增幾何體、`0` 新增貼圖、`0` 新增 Draw Calls。

---

### 第 8 項：Day 1 HARUKA 車門大步長（`100 ms`）移動回歸測試＋三項官方文字「未能確認」追蹤項

- **現在的樣子**：
  - `docs/qa/round-2.md`「測試限制」記錄：兩尺寸按鍵重玩以 `100 ms` 移動步長操作時，在 HARUKA 車門外未能走到座位 `7A`（改用 `20 ms` 步長或內建自動導航則皆可直達 `7A`），未能確認是否為遊戲缺陷。
  - 另有三項遊戲現況文字細節經 2026-12-29 實連查證仍**未能於官方文字頁面核實**：
    1. 金澤站北陸新幹線 11～14 番線「是否位於 3F」（`eki.jr-odekake.net/premises?id=0541449` 構內圖為圖片檔）。
    2. 高山濃飛巴士中心在 JR 高山站東口的「北側（左手）」或「南側（右手）」（官方頁面僅寫「東口」「JR高山駅横」）。
    3. 飛驒之里 2027 冬季點燈免費接駁車末班時間是否為 `19:50`（`https://hidanosato.com/news/guidance-2/` 已確認 1/9 起開催、高山站西口上車、定員 20 名，但時刻表僅為傳單圖檔）。
- **真實的樣子和來源**：
  - HARUKA 車門測試限制來源：`origin/codex/qa` `docs/qa/round-2.md`（commit `1d4b9d3`）。
  - 飛驒之里 2027 公告（已實連驗證）：https://hidanosato.com/news/guidance-2/
  - 高山濃飛巴士中心位置文字（已實連驗證）：https://www.nouhibus.co.jp/bustrip/jo0032/
  - 金澤站構內圖入口：https://eki.jr-odekake.net/premises?id=0541449（圖檔內容文字：**未能確認**）
- **要改哪個檔案**：
  - `tests/train-cabins.test.mjs` 或 `tests/controller.test.mjs`（新增 `dt = 0.1` 秒大步長連續移動從 `d1_haruka_platform` 月台經 `+X` 車門走向 `7A` 之回歸測試；僅在實測確實卡門時才最小化調整 `src/game/controller.js` 步長子分割或門寬碰撞盒）。三項未確認資訊於本輪**維持遊戲現況不擅自改動**，待人工檢視官方圖片／傳單後再勘誤。
- **驗收條件**：
  1. `dt = 0.1` 秒步長下從 `d1_haruka_platform` 月台手動前進＋左轉可順利進入車廂並觸發 `d1_haruka_board`（防止低幀率手機操作卡門）。
- **對手機流暢度的影響**：
  - 驗證低幀率（約 10 FPS／單幀 `100 ms`）手機裝置之實際走進車廂操作容錯；`0` 新增幾何體、`0` 新增貼圖、`0` 新增動態光源。

---

## 三、「不要改」清單

以下內容已經在最新 `origin/claude/project-thread-y2otzi`（`93fe5bd`）正確校準並受測試保護，或牽涉本機存檔／互動契約，**實作時請勿更動**：

1. **所有既有互動點 `id`、任務目標 `id`、前置／失效條件與踩雷 `id`（`src/game/campaign.js`、`src/game/pitfalls.js`、`src/ui/ritual.js`）**：
   - 包含既有全部 `d1_*`～`d7_*` 與第二輪新增之 `d5_walk_to_station`、`d6_metro_ride`，一律不得改名或刪除。
2. **本機存檔鍵名與待補齊資料結構（`src/game/pendingStore.js`、`src/main.js`）**：
   - `localStorage` 鍵名：`trip-game:pending:v1`、`trip-game:muted`、`trip-game:show-pending`、`trip-game:minimal`。
   - `IndexedDB`：`trip-game-pending`（version `1`）與 Store `images`。
   - `PENDING_ITEMS` 五組欄位與 `toWorldConfig()` 更新介面。
3. **Day 1 桃園 T1 1F→3F 手扶梯與 `levels.js` 共用架構（`src/world/taoyuan.js`、`src/world/airport.js`、`src/world/levels.js`）**：
   - `d1_tpe_checkin`（`y = 0`）→ 上行手扶梯 → `d1_tpe_security`（`y = 3.6`）已與樂桃官方指南一致且通過 `realism-round2.test.mjs`。
4. **Day 1 關西機場到達大廳 1F→2F→「先紅南海、後藍 JR」改札與 Blender 模型、HARUKA `:16/:46` 班次、17:55 入夜海灣天色、以及大阪 B2「24 番線」＋1F 西口／KITTE／哈頓西梅田方位**：
   - `src/world/kansai.js`、`src/world/kansaiModel.js`、`src/world/realViews.js`、`src/world/umekita.js`、`src/world/umeda.js` 及 `src/assets/kansai/kansai.glb`（**請勿把大阪 24 番線改回 21 番線**）。
5. **Day 2 高山站朝東配置、飛驒之里 4 盞動態燈與頂點烘培、Day 3 宮川朝市東岸過鍛冶橋回西岸巴士中心 4 番のりば、以及白川鄉 26 個碰撞盒與城山展望台高度曲線**：
   - 受 `tests/realism-round2.test.mjs`、`tests/shirakawago.test.mjs`、`tests/round2-fixes.test.mjs` 保護（`d2_hidanosato` 僅維持 4 盞動態燈、`d3_shirakawago` 不動任何碰撞盒與互動座標、`用水路の橋` 名稱保持不改回相逢橋）。
6. **Day 4 兼六園霞ヶ池與唐崎松雪吊雙視線淨空、石橋拱高 `0.9m` 與三棵松樹位置**：
   - `src/world/kanazawa.js`、`src/world/days/day4.js` 相關座標與 `tests/round2-fixes.test.mjs` 保護契約保持不變。
7. **Day 5 近江町市場與金澤站分離（含 `d5_omicho` 跳過早午餐導向車站修正）、15:19 はくたか563号 13 番線、敦賀站藍黃地面分流與雷鳥號轉乘改札列**：
   - **請勿把はくたか563号改回つるぎ**，並保留 `controller.js` 閘門開啟等待重尋路機制（已修復 `round-1.md` P2）。
8. **Day 6 梅田 M16 與心齋橋 M19 分離、箕面萱野北行終點、以及 4 mm 地板淨空保護**：
   - **請勿把箕面萱野改回千里中央**，保留 `tests/round2-fixes.test.mjs` 的 `d6_umeda`／`d6_osaka` 4 mm 淨空測試。
9. **全域畫質自動調速、抗鋸齒、`ctx.zone` 單區可見切換與 `round-1.md` 已修復之五項 UI／導航改動**：
   - 保留 `src/game/postfx.js`、`src/game/resolution.js`（先關後製失敗仍試降解析度）、`src/styles.css`、`src/ui/hud.js`、`src/world/index.js`（`z.root.visible = z === target`）及 `.github/workflows/browser-walk.yml`。
