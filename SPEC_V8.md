# 行前彩排遊戲 — 現場真實感與手機流暢度規格書（SPEC_V8）

- **日期**：2026-12-29（台北時間 UTC+8）
- **依據的分支與 commit**：
  - `origin/main` @ `3d699f5`（`3d699f5c6292a1a6b58ab8964b27e12966602c02`）
  - 最近更新的 `claude/` 分支：`origin/claude/project-thread-y2otzi` @ `40e020b`（`40e020bd5a615903b2d9aa34fd825cb04f06e207`，PR #5）
  - `origin/agy/spec`：新建首份規格（開自 `origin/main` @ `3d699f5`）
- **實測報告編號**：尚無（`origin/codex/qa` 分支與 `docs/qa/` 報告尚未建立）

---

## 一、七天遊戲場景與真實現場逐日比對

以下逐日核對 `origin/main`（`3d699f5`）與最新 `origin/claude/project-thread-y2otzi`（`40e020b`）的**路線順序、左右方位、樓層、招牌文字、距離感**五個面向，每項均附官方網址；官方公開網頁未明載之細節標示為「未能確認」。

### Day 1（桃園機場 T1 → 關西機場 T1 → 特急 HARUKA → JR 大阪站 B2/1F 西口 → 哈頓西梅田 → UNIQLO UMEDA）

| 場景（Zone ID） | 比對面向 | 遊戲現況（`main` / `claude/project-thread-y2otzi`） | 真實現場與距離／樓層／方位 | 判定 | 官方網址 |
|---|---|---|---|---|---|
| **桃園機場 T1 出境大廳**<br>`d1_tpe_hall` | 路線順序 | 車道下車進大廳 → 航空公司櫃檯報到託運 → 安檢與證照查驗 → 前往登機門 | 航廈車道下車 → 報到櫃檯託運 → 上樓通過安全檢查與出境證照查驗 → 登機長廊 | 順序正確 | https://www.taoyuan-airport.com/outbound |
| 同上 | **樓層／距離感** | 入口（`z=1`）、報到櫃檯（`z=-13`）與安檢口（`z=-23`）全部在同一平面 `y=0`，直線僅隔 10m，無任何上樓手扶梯或樓梯 | **第一航廈（T1）出境報到大廳位於 1F**，報到託運後須走至大廳兩側搭手扶梯／樓梯**上至 3F 出境層**進入中央安檢口與證照查驗（T2 才是 3F 報到） | **樓層與垂直距離不符（列入第 3 項）** | https://www.taoyuan-airport.com/allmap<br>https://www.taoyuan-airport.com/secuque |
| 同上 | 左右方位／招牌文字 | 左側牆面標示數字櫃檯 `5`～`10`，航班顯示板寫「櫃檯・登機門：以當日看板為準」 | T1 1F 報到櫃檯確採數字編號（1～12 號櫃檯）；特定班機當日實際使用之櫃檯與登機門號由現場 FIDS 動態指派（固定編號**未能確認**） | 正確 | https://www.taoyuan-airport.com/allmap |
| **桃園 T1 候機室與空橋登機**<br>`d1_tpe_flight` | 路線順序／樓層／方位 | 3F 候機室掃描登機證 → 走空橋由客機左舷前中段艙門進入 → 右轉客艙走道入座靠窗 `14A` | 3F 候機室驗票 → 下空橋斜坡接左舷艙門 → 右轉進入經濟艙走道入座 | 正確 | https://www.taoyuan-airport.com/outbound |
| **關西機場 T1 國際線入境**<br>`d1_kix_entry` | 路線順序 | Wing Shuttle 月台門下車 → 共同キオスク／入國審查 → 行李轉盤 → 稅關檢查 → 到達大廳出口 | 搭 Wing Shuttle 抵本館（或步入本館）→ 檢疫 → 入國審查（設共同キオスク）→ 手荷物受取所 → 稅關檢查 → 到着ロビー | 順序正確 | https://www.kansai-airport.or.jp/node/86 |
| 同上 | **樓層／招牌文字／距離感** | 全區鋪在同一平面 `y=0`，懸吊指標只寫水平距離 `① 入国審査 ↑ 8 m → ② 手荷物受取` | T1 本館**入國審查場位於 2F**，完成審查後須**搭手扶梯／樓梯下至 1F 手荷物受取所領取行李並通過 1F 稅關**，再步出 **1F 国際線到着ロビー** | **缺 2F→1F 下樓高差與樓層牌（列入第 3 項）** | https://www.kansai-airport.or.jp/node/86<br>https://www.kansai-airport.or.jp/map |
| **關西機場 T1 到達大廳 → 關西空港站 → HARUKA 月台**<br>`d1_kix_arrival`、`d1_haruka_platform` | 路線順序／左右方位／樓層／招牌 | 1F 到達口 → 右側磚紅牆手扶梯上 2F（`y=5`）→ 連絡空橋進車站 2F → **同側先經過紅色南海改札、再往前到藍色 JR 改札** → 下 1F **4 番線**走進 HARUKA 車廂 `4號車 7A`；`claude/project-thread-y2otzi` 已將 17:55 後海灣夜色校準為日落後深藍夜空 | 1F 到着ロビー → 上 2F 空橋往關西空港站 → 東側改札排成一列，由航廈走來先遇南海電鐵（紅橘）、再遇 JR 西日本（藍）→ 下 1F **4 番のりば**搭特急はるか（1 月大阪日落約 17:03，抵港已入夜） | **完全正確（列入「不要改」）** | https://www.kansai-airport.or.jp/map<br>https://www.kansai-airport.or.jp/access/from-airport/train |
| **JR 大阪站 B2 うめきた地下月台 → 1F 西口**<br>`d1_osaka_b2` | 樓層／方位／招牌 | `main` 原缺番線且直寫 `うめきた地下口｜1F西口へ`；**`claude/project-thread-y2otzi`（`src/world/umekita.js`）已依 2026 實景重建為 B2「24 番線（関空特急はるか 新大阪・京都方面）／23 番線（おおさか東線）」島式月台、黃色立柱導引牌、手扶梯接「西口連絡通路（改札内通路 B2 → 1F）」直達「1F 西口改札」閘門列與「KITTE大阪・JPタワー大阪 ↑」指標** | 關西機場開往大阪・京都方向之特急 HARUKA 停靠大阪站地下 **B2F 24 番のりば**；JR 西日本官方構內圖載明可經由**改札內連絡通路（B2F→B1F→1F）直通 1F「西口」改札**，出站正對 KITTE 大阪 | **`claude/project-thread-y2otzi` 已精準符合（列入「不要改」）** | https://eki.jr-odekake.net/premises?id=0610130<br>https://www.jr-odekake.net/station/img/premises/0610130.pdf |
| **JR 大阪站 1F 西口 → 哈頓西梅田 → UNIQLO UMEDA**<br>`d1_osaka_umeda`、`d1_hearton_room`、`d1_uniqlo_store` | 左右方位／招牌文字／距離感 | 1F 西口出站**左手邊為 `KITTE OSAKA`**（`claude` 分支已補齊 1F 店面雨庇與上層直條百葉）、**右手邊為 JR 高架橋墩**，直行過斑馬線即達**ハートンホテル西梅田**；惟往 UNIQLO 路標與房門僅寫 `UNIQLO 梅田 徒歩 5 分`，未標示所在百貨棟名，且客房內有 2 盞 `PointLight` | 西口出站左為 KITTE 大阪，過馬路步行約 3 分鐘抵ハートンホテル西梅田；西日本最大旗艦店 **`UNIQLO UMEDA`** 位於大阪站北東側 **`LINKS UMEDA 1階・2階`**（10:00–21:00），自 JR 大阪站御堂筋北口徒步 1 分鐘、自西梅田飯店穿過車站步行約 **8～10 分鐘** | 西口至飯店方位正確；**UNIQLO 棟名／步行時間與客房動態光源需調整（列入第 4、8 項）** | https://www.hearton.co.jp/access/nishiumeda<br>https://osaka.jp-kitte.jp/<br>https://map.uniqlo.com/jp/ja/detail/10101654 |

---

### Day 2（名古屋站轉乘 09:39 特急ひだ 5 號 → 12:14 高山 → 寄放行李 → 鍛冶橋・三町古街 → 16:30 味藏天國 → 飛驒之里點燈）

| 場景（Zone ID） | 比對面向 | 遊戲現況（`main` / `claude/project-thread-y2otzi`） | 真實現場與距離／樓層／方位 | 判定 | 官方網址 |
|---|---|---|---|---|---|
| **名古屋站轉乘月台**<br>`d2_nagoya_hida` | 樓層／招牌／車廂動線 | 看板寫 `新大阪 新幹線 → 名古屋 09:39 特急ひだ5号 / 岐阜（方向転換） → 12:14 高山`，未標示在來線月台番號；列車仍是不可進入的實心方塊，車頭尾外露軌道缺防墜碰撞 | 東海道新幹線（高架 14～17 番線）經新幹線乗換口轉 JR 東海地面在來線 **11 番線（部分班次 10 番線）** 搭乘 **HC85 系特急ひだ**（白底配朱紅與金橘線條，於岐阜站換向開往高山） | **缺 11 番線標示與可走進 HC85 車廂（列入第 6 項）** | https://railway.jr-central.co.jp/station-guide/shinkansen/nagoya/map.html |
| **高山站東口 → 味藏天國 → 鍛冶橋 → 三町古街**<br>`d2_takayama_town` | **左右方位／招牌／距離感** | 駅舎看板雖寫 `JR高山駅 東口（乗鞍口）｜右行 1〜3分 味蔵天国・隣 濃飛バスセンター 4番のりば`，但站前**左側（北鄰）完全沒有高山濃飛巴士中心建築**，且 `味藏天國` 被塞在駅舎右後方 `[-14, +1]`；站前與攤位共有 18 顆每幀運算的透明煙霧球 | JR 高山站橋上站房分**東口（乗鞍口）**與**西口（白川口）**。出東口面向東方（宮川方向）：**左手邊（北側緊鄰）即為「高山濃飛バスセンター」**，**右手邊（往南步行約 1 分鐘，花里町 4-308）為「味蔵天国」**，**正前方往東直行約 7～8 分鐘過宮川「鍛冶橋」後右轉（南側）進入「上三之町（古い町並）」** | **站前缺濃飛巴士中心且味藏天國相對方位失真（列入第 5 項）** | https://railway.jr-central.co.jp/station-guide/tokai/takayama/map.html<br>https://www.nouhibus.co.jp/highwaybus/<br>https://www.ja-hida.or.jp/store/detail/other_yakinikuhouse_ajikuratengoku |
| 同上（味藏天國候位） | 招牌文字 | 店頭機台標示 `EPARK 16:30 夕食発券機` | JA ひだ官網載明晚餐營業時間為 `17:00–21:30（L.O. 21:00）`（週二及第 2、4 週三公休，2027/1/9 週六正常營業）；現場傍晚候位機台實際開放抽號之精確時刻於官方網頁未記載（**未能確認**） | 營業時段相符 | https://www.ja-hida.or.jp/store/detail/other_yakinikuhouse_ajikuratengoku |
| **飛驒之里冬季夜間點燈**<br>`d2_hidanosato` | 路線／招牌／**手機效能** | 鏡池結冰倒映合掌屋點燈（`17:30 – 20:30`），園外設 `無料シャトル 最終 19:50` 與 `計程車招呼站`；但場景內同時掛載 **4 盞 `SpotLight`＋3 盞 `PointLight`（共 7 盞動態光源）**，手機 GPU 片段著色負擔極重 | 飛驒之里冬季點燈免費接駁車或路線巴士乘降處位於 **「高山駅西口（白川口）」** 或濃飛巴士中心（官方網頁以活動傳單圖片公告當季時刻表，純文字頁未載明 19:50 末班分秒，精確末班時刻**未能確認**） | **7 盞動態燈嚴重衝擊手機幀率，且站牌應補明西口方向（列入第 4 項）** | https://hidanosato.com/ |

---

### Day 3（高山宮川朝市 → 09:50 濃飛巴士往白川鄉 → 寄物櫃 → 城山展望台 → 合掌村 → 15:55 往金澤）

| 場景（Zone ID） | 比對面向 | 遊戲現況（`main` / `claude/project-thread-y2otzi`） | 真實現場與距離／樓層／方位 | 判定 | 官方網址 |
|---|---|---|---|---|---|
| **宮川朝市 → 高山濃飛巴士中心**<br>`d3_takayama_morning` | **左右方位／過橋動線／招牌** | 宮川河道畫在最西側 `x=-12`，朝市攤位在河東岸 `x=-6.5`，但玩家**不過河反而繼續往東跨斑馬線到 `x=+6`** 就抵達 `高山濃飛バスセンター｜予約制`，站牌亦未標示 `4番のりば` | 宮川朝市位於**宮川東岸（鍛冶橋～彌生橋之間）**；逛完前往高山濃飛巴士中心（位於 JR 高山站東口北鄰，即**宮川西側**）必須**往西跨過「鍛冶橋」直行約 10 分鐘（約 700m）**；往白川鄉・金澤高速巴士固定於 **「4 番のりば」** 發車 | **東西方位鏡像顛倒且缺過鍛冶橋與 4 番のりば標示（列入第 5 項）** | https://www.asaichi.net/<br>https://www.nouhibus.co.jp/bustrip/jo0032/ |
| **白川鄉合掌聚落與城山展望台**<br>`d3_shirakawago` | 路線順序／方位／招牌文字 | 北端巴士站下車 → 寄物櫃（旁設 `手荷物預かり所 08:00–17:00`）→ 和田家旁接駁小巴（`¥300`）或西側雪坡上城山展望台 → 合掌村散步 → **東側灌溉水渠 4m 小木橋寫 `相逢橋`** → 南端 `z=-66` 站牌寫 `15:55 金澤駅` | **白川郷バスターミナル**位於荻町北端（庄川東岸，設投幣寄物櫃與有人手荷物預かり所），往南不遠為**和田家**及展望台接駁巴士站；惟真實**であい橋（相逢橋）**是聚落**南西側跨越庄川主河道**通往せせらぎ公園停車場的 107m 吊橋，且回程往**金沢駅西口**高速巴士亦由北端**白川郷バスターミナル**發車 | 26 個碰撞盒與 5 個互動點座標受 `shirakawago.test.mjs` 鎖定**不可移動**；**僅修正小木橋誤標與巴士站牌文字（列入第 8 項與「不要改」）** | https://shirakawa-go.gr.jp/faq/5/<br>https://www.vill.shirakawa.lg.jp/1172.htm |

---

### Day 4（金澤：花戀和服 → 兼六園桂坂口・徽軫燈籠・唐崎松雪吊 → 淺野川大橋 → 東茶屋街 → 歸還和服）

| 場景（Zone ID） | 比對面向 | 遊戲現況（`main` / `claude/project-thread-y2otzi`） | 真實現場與距離／樓層／方位 | 判定 | 官方網址 |
|---|---|---|---|---|---|
| **花戀和服（著裝與返却）**<br>`d4_kanazawa` | **店面配置／招牌／距離感** | `[-6, -2]` 蓋了一棟 `花戀和服`（`d4_karen_kimono`），隔壁 `[-6, -8.6]` 又多蓋了**第二棟獨立町家** `花戀・返却處`（`d4_kimono_return`）；上方橫幅標示 `徒歩3分 兼六園桂坂口` | **金沢きもの花恋**（金澤市兼六元町 2-4，營業 `09:00–18:00`）是在**同一棟店舖**辦理報到著裝、隨身衣物寄放與當日返却；店址距兼六園桂坂口確為徒步約 3 分鐘（約 230m） | **同一家店拆成兩棟重複建築不符實況（列入第 7 項）** | https://www.kimono-karen.jp/access/<br>https://www.kimono-karen.jp/flow/ |
| **兼六園桂坂口 → 霞之池 → 唐崎松雪吊**<br>`d4_kanazawa` | 路線順序／左右方位 | 由桂坂口木門入園 → 經內橋亭與霞之池石橋 → 西北岸見徽軫燈籠（`[-4.65, -49]`）→ 池畔見唐崎松雪吊（`[0, -56]`）與雙人取景點 | 由桂坂口料金所上坡直抵霞ヶ池北岸，先見代表地標**徽軫灯籠**，池畔即為冬季施作雪吊的**唐崎松** | **完全正確（視線淨空列入「不要改」）** | https://kenrokuen.or.jp/highlight/ |
| **淺野川大橋 → 東茶屋街**<br>`d4_kanazawa` | 左右方位／橋樑造型／距離感 | 往東（`+X`）過 `浅野川大橋`（`x=9, z=-22`，目前為普通深灰平木橋）即進入東岸 `ひがし茶屋街`，路標未註明實際步行距離 | 從兼六元町／桂坂口往東北步行約 **12～15 分鐘（約 950m）**，跨越國登錄有形文化財**浅野川大橋**（白色三連拱橋配復古街燈）後進入東岸**ひがし茶屋街** | 東向過河方位正確；**橋樑白拱特徵與 12 分鐘距離感可強化（列入第 7 項）** | https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10003.html<br>https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10212.html |

---

### Day 5（近江町市場 → 金澤站鼓門・ICOCA 儲值・15:19 北陸新幹線 → 敦賀站 3F→2F→1F 轉乘雷鳥號 → 18:09 JR 大阪站）

| 場景（Zone ID） | 比對面向 | 遊戲現況（`main` / `claude/project-thread-y2otzi`） | 真實現場與距離／樓層／方位 | 判定 | 官方網址 |
|---|---|---|---|---|---|
| **近江町市場 → 金澤站鼓門 → 北陸新幹線月台**<br>`d5_kanazawa` | **距離感／樓層／招牌文字** | 近江町市場海鮮店（`z=-6.4`）距離金澤站東口地標「鼓門」（`z=-9`）**僅 2.6 公尺**；過 `[0, -18]` 新幹線改札後**沒有任何上樓階梯／手扶梯**，直接在 `y=0` 平地走進北陸新幹線車廂；看板只寫票種 `早特7` 而無列車名與月台番線 | 近江町市場（武藏ヶ辻）距金澤站兼六園口（東口）鼓門約 **1.0～1.1 公里（徒步約 15 分鐘／巴士約 5 分鐘）**；進金澤站穿過 1F/2F コンコース新幹線改札後，須**搭手扶梯上至 3F 高架月台（11～14 番のりば）** 搭往福井・敦賀方向之 **`つるぎ`／`はくたか`** | **市場緊貼鼓門且缺上 3F 高架新幹線月台動線（列入第 2 項）** | https://ohmicho-ichiba.com/<br>https://eki.jr-odekake.net/premises?id=0541449 |
| **敦賀站 3F 新幹線 → 2F 乗換改札 → 1F 特急雷鳥號**<br>`d5_tsuruga` | 樓層／左右方位／招牌文字 | 下行手扶梯（`3F → 2F`）→ 胡桃木弧梁大廳與三道黑色資訊梁 → 地面**藍帶往左 `サンダーバード（31～34 番）` 乗換改札列**（`claude/project-thread-y2otzi` 已補齊一整排自動改札機列）、**黃帶往右 `東口・西口` 一般出口陷阱** → 進站搭雷鳥號 `5號車 9D` | 敦賀站 **3F 新幹線月台（11～14 番）** 下手扶梯至 **2F 乗換コンコース**，通過整排 **のりかえ改札** 後下至 **1F 在來線特急月台（31～34 番，大阪方向多為 33・34 番）**，官方標準轉乘時間 8 分鐘（改札機精確總道數於官網構內圖**未能確認**） | **高度寫實正確（列入「不要改」）** | https://www.jr-odekake.net/railroad/tsuruga_norikae/<br>https://eki.jr-odekake.net/premises?id=0541413 |
| **JR 大阪站出站與精算**<br>`d5_osaka_arrival` | 路線順序／招牌文字 | 18:09 抵大阪站 → のりこし精算機確認／刷 ICOCA 出站扣款敦賀→大阪在來線區間 `¥2,310` | 特急サンダーバード停靠大阪站地上月台後下樓出改札，ICOCA 餘額不足時先於改札內**のりこし精算機**儲值精算再刷卡出站 | 正確 | https://eki.jr-odekake.net/premises?id=0610130 |

---

### Day 6（大阪：確認海遊館點檢連休公告 → 領取優惠券 → 藥妝消耗品與服飾分開採買 → 2026/11 新制免稅登記）

| 場景（Zone ID） | 比對面向 | 遊戲現況（`main` / `claude/project-thread-y2otzi`） | 真實現場與距離／樓層／方位 | 判定 | 官方網址 |
|---|---|---|---|---|---|
| **Osaka Metro 梅田站 → 心齋橋筋商店街 → 免稅櫃檯**<br>`d6_osaka` | **路線／距離感／招牌文字／室內外空間** | 1. 梅田站（`M16`）地下白磚柱通道在 `z=-11` **無縫接上虛構混名 `心斎橋・梅田アーケード商店街`**，沒搭地鐵就一步跨進心齋橋。<br>2. 御堂筋線發車螢幕仍顯示舊終點 **`千里中央`**。<br>3. 梅田地下通道裡直接立了一座巨大的**「海遊館」本館拱門（`z=-7.5`）**。<br>4. `2026.11〜 新免税（リファンド方式）` 結帳櫃檯（`z=-40`）露天擺在商店街路中央。 | 1. **梅田（`M16`）至心齋橋（`M19`）** 須搭御堂筋線（なかもず方面）3 站約 6 分鐘，出站直結**「心斎橋筋商店街」**。<br>2. 北大阪急行延伸開業後，御堂筋線北行終點已改為 **「箕面萱野（M06）」**。<br>3. **海遊館與天保山マーケットプレース於 2027/1/13（三）・1/14（四）因設施點檢連休 2 日**；站內應為休館告示牌與「往中央線・大阪港（海遊館方面）のりば」改札／通道入口，而非海遊館本體大門。<br>4. **2026/11/1 起實施リファンド方式（先付含稅價、上傳購入記錄、出境稅關確認後退稅）**，免稅手續設於店內或百貨室內免稅專櫃。 | **跨區混接、舊終點名、海遊館拱門錯置與露天免稅檯均需修正（列入第 1 項）** | https://subway.osakametro.co.jp/img/osakametro_rosenzu_20250404.pdf<br>https://www.kaiyukan.com/press/261223_newyear.pdf<br>https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00021.html |

---

### Day 7（關西機場 T1 4F 國際線出發：稅關免稅確認端末 → 報到託運 → 保安檢查・出境 → Gate 22 夜航返台）

| 場景（Zone ID） | 比對面向 | 遊戲現況（`main` / `claude/project-thread-y2otzi`） | 真實現場與距離／樓層／方位 | 判定 | 官方網址 |
|---|---|---|---|---|---|
| **關西機場 T1 4F 國際線出發大廳**<br>`d7_kix_hall` | 路線順序／左右方位／招牌 | Renzo Piano 非對稱弧形桁架與白色膜面屋頂、黑底黃字 `C`／`D` 報到島燈柱、左側先刷**税関電子退稅機台（託運前）** → 中央航空公司報到託運 → 中央後方 `国際線 保安検査場` | KIX T1 **4F 国際線出発フロア**設 `A`～`H` 字母報到島；2026/11 新制下旅客須**在託運行李前**先到 4F 出發大廳之**税関「免税手続端末」**刷護照確認（螢幕顯示確認結果），再辦理託運並由 4F 中央唯一國際線保安檢查口進場 | 動線與建築極寫實；**惟窗外停機坪與客機高度 `y=0` 與 4F 地板齊平，缺 4F 俯瞰機坪高差（列入第 7 項）** | https://www.kansai-airport.or.jp/tax-refund<br>https://www.kansai-airport.or.jp/flight/route/t1_dep |
| **Gate 22 候機室與返台夜航客艙**<br>`d7_return_cabin` | 路線順序／招牌 | `Gate 22` 黃字門號與 `19:55 台北 桃園 登機中` 螢幕 → 走玻璃空橋進夜航客艙入座 `14A` | T1 通過 4F 安檢與 3F 出國審查後前往南北翼登機門（如 22 號登機門）搭機返台 | 正確 | https://www.kansai-airport.or.jp/map |

---

## 二、最影響真實感與手機流暢度的 8 項規格（依重要性排序）

> 排序原則：目前 `origin/codex/qa` 尚無實測報告（無 P1 項目），故依**「現場空間認知失真程度」與「手機 GPU 幀率改善幅度」**由高至低排序。

---

### 第 1 項：Day 6 大阪跨區空間分離與 2026 實況校準（分離「梅田站 M16」與「心齋橋筋商店街」、更新北行終點「箕面萱野」、修正海遊館拱門與室內免稅專櫃）

- **現在的樣子**：
  - `src/world/osaka.js` 與 `src/world/days/day6.js` 在單一平面把「Osaka Metro 梅田站（`M16`）地下通道（`z = +8 .. -10`）」與「心齋橋筋拱廊（`z = -11 .. -61`）」直接連在一起，並在 `z = -12` 掛上虛構混名橫額 `心斎橋・梅田アーケード商店街`。
  - `osaka.js:85` 發車資訊螢幕寫著已於 2024 年退場的北行終點 `千里中央`。
  - `day6.js:35` 在梅田地下通道擺放 `aquarium()`（海遊館本館藍色拱門），且 `z = -40` 的 `d6_taxfree_register` 免稅櫃檯露天放在商店街路中央。
- **真實的樣子和來源**：
  - **梅田與心齋橋跨站關係**：從御堂筋線 `梅田駅（M16）` 搭往 `なかもず` 方向 3 站（約 6 分鐘）至 `心斎橋駅（M19）`，出改札經地下出口步上地面即為南北長約 580m 的 **`心斎橋筋商店街（SHINSAIBASHI-SUJI）`**；御堂筋線直通北大阪急行之北行終點為 **`箕面萱野（M06）`**（來源：https://subway.osakametro.co.jp/img/osakametro_rosenzu_20250404.pdf 、https://subway.osakametro.co.jp/station_guide/M/m16/map.php/1000 ）。
  - **海遊館點檢連休與乘車陷阱**：海遊館與天保山マーケットプレース於 **2027 年 1 月 13 日（三）、14 日（四）設施點檢休業 2 天**（來源：https://www.kaiyukan.com/press/261223_newyear.pdf ）；梅田站現場合理呈現為改札旁**「海遊館 1/13・1/14 施設点検休館のお知らせ」立牌（`d6_kaiyukan_notice`）**，而陷阱點（`d6_kaiyukan_trap`）應是**「往中央線乗換・大阪港（海遊館方面）改札口」**，而非海遊館本館大門。
  - **2026/11 新免稅櫃檯**：新制リファンド方式於店內或百貨室內免稅專櫃以含稅價結帳並登錄電子購入記錄（來源：https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00021.html ）。
- **要改哪個檔案**：
  - `src/world/osaka.js`（發車螢幕 `千里中央` 改為 `箕面萱野`；在 `z = -9.5 .. -12.5` 做出明確的「梅田 M16 → 御堂筋線 3 駅 6 分 → 心斎橋駅 M19 出口」門廊／地上出口過渡帶，拱廊入口橫額正名為 `心斎橋筋商店街　SHINSAIBASHI-SUJI`；在 `z = -37 .. -45` 為免稅結帳區補上百貨店內免稅廳天花、玻璃門框與背牆，使其成為室內專櫃而非路邊攤）
  - `src/world/days/day6.js`、`src/world/landmarks.js`（保留既有 5 個 `d6_*` 互動 ID 與座標相容性；將 `z = -7.5` 的 `aquarium()` 改為地鐵改札／連絡通道門廊造型並標示 `大阪港（海遊館方面）のりば｜中央線連絡`，旁邊 `notice()` 明示 `2027/1/13(水)・14(木) 海遊館 施設点検休館`）
- **驗收條件**：
  1. **看板文字斷言**：`d6_osaka` 內所有看板與 `boards()` 貼圖文字不含 `千里中央` 與 `心斎橋・梅田アーケード商店街`，且包含 `箕面萱野`、`心斎橋筋商店街`、`1/13`（或 `施設点検`）。
  2. **地板 4 mm 防閃爍回歸測試**：`tests/round2-fixes.test.mjs` 的 `Osaka floor faces with overlapping footprints have at least 4 mm clearance`（含 `地面鋪材` 數量、`倒影底色` 與 `y = 0.011 / 0.016` 間距）100% 通過。
  3. **走查與截圖比對**：`tests/walkthrough.test.mjs` Day 6 全程走通達 S 級；截圖可見梅田地下區、心齋橋筋拱廊入口與尾端室內免稅廳三段清楚分區。
- **對手機流暢度的影響**：
  - 全部結構寫入 `osaka.js` 既有的 `kit(group, '梅田與心齋橋')` 與 `boards(group, '大阪招牌')` 單一合批批次，**不增加任何 Draw Call 或新貼圖**，維持手機 60fps。

---

### 第 2 項：Day 5 金澤站空間距離與高架樓層真實化（拉開「近江町市場」與「鼓門」距離，補齊上「3F 北陸新幹線月台 11～14 番のりば」手扶梯與 `つるぎ` 標示）

- **現在的樣子**：
  - `src/world/days/day5.js` 的 `d5_kanazawa`（`minZ: -30, maxZ: 8`）將「近江町市場海鮮通り」攤位（`z = +2.2 .. -6.4`）擺在距離金澤站東口「鼓門」（`z = -9`）僅 **2.6 公尺**處。
  - 通過 `[0, -18]` 的 `d5_shinkansen_gate` 後沒有任何上樓動線，直接在 `y = 0` 平地走進北陸新幹線 W7 車廂（`[-10, -25]`）。
  - 站內橫幅與改札只寫票種 `15:19 北陸新幹線 早特7`，未標示 `3F 11～14番のりば` 與列車名 `つるぎ`。
- **真實的樣子和來源**：
  - **市場至金澤站距離**：近江町市場位於武藏ヶ辻，沿百萬石通往西北至金澤站兼六園口（東口・鼓門）約 **1.0～1.1 公里（徒步約 15 分鐘／巴士約 5 分鐘）**（來源：https://ohmicho-ichiba.com/ ）。
  - **金澤站樓層與番線**：由兼六園口穿過鼓門與玻璃巨蛋「もてなしドーム」進站，通過新幹線改札後須**搭手扶梯／樓梯上至 3F 高架新幹線月台（11～14 番のりば）** 搭乘往敦賀之北陸新幹線 **`つるぎ`**（來源：https://eki.jr-odekake.net/premises?id=0541449 ）。
- **要改哪個檔案**：
  - `src/world/days/day5.js`、`src/world/tsuruga.js`
  - *(測試相容提醒：`tests/world.test.mjs` 鎖定 `d5_shinkansen_gate` 閘門開啟前後對 `(0, -18)` 的通行狀態，因此**請保持鼓門在 `z = -9`、ICOCA 儲值機在 `[3.5, -13]`、新幹線改札在 `[0, -18, y = 0]` 原位不動**；改將 `maxZ` 往南延伸如 `maxZ: 24` 把近江町市場移至 `z = +14 .. +22`、中段 `z = +2 .. +10` 設「近江町市場（武蔵ヶ辻） → 金沢駅兼六園口（鼓門）徒歩約15分／バス5分」街道與もてなしドーム玻璃雨庇過渡帶；並將 `minZ` 往北延伸如 `minZ: -44`，於過改札後 `z = -20 .. -28` 設上行手扶梯爬升至 `y = 3.2` 的 3F 高架月台層放置 W7 車廂。若 W7 車廂 Z 座標隨月台後移，請在實作分支同步更新或保持與既有測試契約一致——注意**本規格分支不改 `tests/`**，由實作分支依既有車廂測試規範驗證。)*
- **驗收條件**：
  1. **市場與鼓門淨距斷言**：`d5_omicho_brunch` 互動點與 `tsuzumimon`（`z = -9`）中心距離 `>= 18m`，中間具清楚街區道路／玻璃雨庇空間轉換與步行時間路標。
  2. **3F 高架月台高差斷言**：通過 `[0, -18]` 新幹線改札（`y = 0`）後，經兩側具護欄碰撞盒之上行手扶梯爬升至 `y >= 3.0` 之 3F 高架月台，且玩家可由月台經 `+X` 車門走入 `7號車 12E` 入座（`world.getGroundHeight` 於車廂內回傳 3F 月台高度）。
  3. **看板文字斷言**：改札與月台看板包含 `3F`、`11〜14番`、`つるぎ`。
- **對手機流暢度的影響**：
  - 延伸之街道雨庇與 3F 手扶梯全部交由 `day5.js` 結尾既有的 `bake(kanazawa.group)` 靜態幾何合併，合批後 **Draw Calls 增加 <= 2**，手機完全順暢。

---

### 第 3 項：Day 1 桃園機場第一航廈（1F 報到 → 上 3F 出境安檢）與關西機場第一航廈（2F 入國審查 → 下 1F 行李轉盤・稅關）跨樓層高差補正

- **現在的樣子**：
  - **桃園機場 T1 (`src/world/airport.js` `buildTaoyuanHall`)**：車道入口（`z = 1`）、報到櫃檯（`z = -13`）與出境安檢・證照查驗（`z = -23`）全部鋪在同一平面 `y = 0`。
  - **關西機場 T1 入境 (`src/world/airport.js` `buildKansaiEntry`)**：Wing Shuttle 月台門（`z = 7`）、入國審查（`z = -10`）、行李轉盤（`z = -25`）與稅關（`z = -36`）全部鋪在同一平面 `y = 0`，頭頂指標只寫 `↑ 8 m`。
- **真實的樣子和來源**：
  - **桃園機場 T1 出境樓層**：第一航廈 **1F 為出境報到大廳**（1～12 號櫃檯），託運完成後須搭兩側手扶梯／樓梯**上至 3F 出境層**通過安全檢查與證照查驗（來源：https://www.taoyuan-airport.com/allmap 、https://www.taoyuan-airport.com/outbound ）。
  - **關西機場 T1 入境樓層**：國際線下機搭 Wing Shuttle 抵達本館後，先於 **2F 入國審查場**辦理共同キオスク與審查，再**搭手扶梯下至 1F 手荷物受取所**領取行李並通過 **1F 稅關檢查**進入 1F 到達大廳（來源：https://www.kansai-airport.or.jp/node/86 、https://www.kansai-airport.or.jp/map ）。
- **要改哪個檔案**：
  - `src/world/days/day1.js`（適度拉長 `d1_tpe_hall` 的 `minZ` 如 `-38` 與 `d1_kix_entry` 的 `minZ` 如 `-48` 以容納手扶梯斜坡與上下樓平台，並設定 `zone.setGroundHeight`）
  - `src/world/airport.js`、`src/world/taoyuan.js`（`buildTaoyuanHall`：1F 報到區維持 `y = 0`，在報到櫃檯後方設帶實體護欄の上行手扶梯升至 `y = 3.0` 的 3F 安檢與證照查驗層，補上 `1F 報到大廳 → ↑ 3F 出境安檢・證照查驗` 指標；`buildKansaiEntry`：將 Wing Shuttle 與 2F 入國審查設於 `y = 2.8`，過審查隔牆後設下行手扶梯降至 `y = 0` 的 1F 行李轉盤與稅關層，懸吊指標改標明 `【2F】① 入国審査 → ↓ 1F 手荷物受取・税関`）
- **驗收條件**：
  1. **桃園 T1 樓層高差測試**：`d1_tpe_checkin` 站立點地面高度 `y === 0`，`d1_tpe_security` 站立點地面高度 `y >= 2.8`；手扶梯兩側護欄與 3F 樓板邊緣皆有防墜 collider。
  2. **關西 T1 入境樓層高差測試**：`d1_kix_immigration` 站立點地面高度 `y >= 2.6`，`d1_kix_baggage` 與 `d1_kix_customs` 站立點地面高度 `y === 0`；`tests/walkthrough.test.mjs` Day 1（含走捷徑 `d1_skip_airport` 與完整通關兩條路徑）100% 走通。
- **對手機流暢度的影響**：
  - 兩處手扶梯與夾層樓板皆為純靜態方塊，直接併入 `buildTaoyuanHall` 與 `buildKansaiEntry` 末尾既有的 `bake(group)`，**0 新增動態物件、0 新增貼圖**，手機流暢度不受影響。

---

### 第 4 項：Day 2 飛驒之里夜間點燈與 Day 1 哈頓客房手機 GPU 多重動態光源與透明煙霧減負（並補明飛驒之里「高山駅西口（白川口）」接駁方向）

- **現在的樣子**：
  - `src/world/days/day2.js` 的 `d2_hidanosato`（第 154、164、178 行）與 `src/world/takayama.js` 的 `bonfire()`（第 296 行）在同一場景內同時啟用了 **4 盞 `SpotLight`（合掌屋投射燈）＋ 2 盞 `PointLight`（篝火）＋ 1 盞 `PointLight`（計程車）＝ 7 盞動態點／聚光源**（外加全域 `DirectionalLight` 與 `HemisphereLight`）。
  - `src/world/days/day1.js` 的 `heartonRoom`（第 127 行）亦額外掛了 **2 盞床頭 `PointLight`**；`day2.js` 的 `grill()`（第 21–32 行）為烤肉攤、雪燈與計程車排氣建立了 **24 顆獨立透明 `Mesh` 每幀執行 `tick`**。
  - 飛驒之里站牌僅寫 `無料シャトル 最終 19:50`，未如實標出回程停靠口為 `高山駅西口（白川口）`。
- **真實的樣子和來源**：
  - **手機 GPU 瓶頸原因**：Three.js `MeshStandardMaterial` 在同一 Zone 內每多一盞 `SpotLight` / `PointLight`，所有受光網格（含雪地大面積地板、山脊與上百棵杉林實例）的 Fragment Shader 都會多跑一次完整 PBR 光照迴圈，且切換進 `d2_hidanosato` 時會觸發整套 PBR Shader 重新編譯卡頓；搭配 `claude/project-thread-y2otzi` 新增的 `postfx.js` MSAA + Bloom 時，中低階手機在 Day 2 夜間極易掉幀觸發降畫質。
  - **飛驒之里接駁下車口**：飛驒之里交通與冬季點燈接駁乘降位於高山站西側／站前廣場體系（`takayama.js:312` 園內橫牌已寫 `高山駅西口`，園外站牌應一致標明 `高山駅西口（白川口）行`）（來源：https://hidanosato.com/ 、https://railway.jr-central.co.jp/station-guide/tokai/takayama/map.html ）。
- **要改哪個檔案**：
  - `src/world/days/day2.js`、`src/world/takayama.js`（移除合掌屋的 4 盞動態 `SpotLight` 與計程車的 `PointLight`：合掌屋茅草屋頂改在 `winterHouse()` 頂點／實例色直接烘焙下緣暖金受光漸層並保留既有的 `volumetricCone` 光束與雪地暖光貼片；篝火最多保留 1～2 盞低半徑 `PointLight` 或改用地面自發光暖光圈；將 `grill()` 的 24 顆煙霧球合併為單一 `InstancedMesh` 或降低更新頻率；園外 `d2_night_bus_trap` 站牌文字更新為 `無料シャトル｜高山駅西口行\n最終 19:50`）
  - `src/world/days/day1.js`（移除 `heartonRoom` 內 2 盞 `PointLight`，改由床頭燈罩 `amber` 自發光與床頭牆面／桌面柔和暖色幾何光暈表現）
- **驗收條件**：
  1. **動態光源數量斷言**：遍歷 `d1_hearton_room` 之 `isPointLight / isSpotLight` 數量為 `0`；遍歷 `d2_hidanosato` 之 `isSpotLight` 數量為 `0`、`isPointLight` 數量 `<= 2`。
  2. **飛驒之里保護區測試**：`tests/round2-fixes.test.mjs` 第 76 行 `Hida ridge triangles and forest clear the perimeter, snowbanks stay behind fence collision`（64 塊雪堤與山脊邊界）100% 通過。
  3. **視覺截圖比對**：`d2_hidanosato` 截圖中 4 棟合掌屋頂仍具鮮明暖金投射光感與光錐、池面維持暖光倒影，站牌清楚顯示 `高山駅西口`。
- **對手機流暢度的影響**：
  - **顯著提升手機 FPS 並消除切換卡頓**：消除 `d2_hidanosato` 的 4 盞 `SpotLight` + 1 盞 `PointLight` 與 `d1_hearton_room` 的 2 盞 `PointLight` 後，手機 GPU 在夜間雪景的每像素 PBR 光照計算量減少 **60% 以上**，且切換 Zone 時不再因燈數突增而觸發 WebGL Shader 重編譯卡頓，讓 `resolution.js` 能穩定維持 `effects: true` 與原生解析度 `scale: 1`。

---

### 第 5 項：Day 2 高山站東口（乗鞍口）與 Day 3 宮川朝市真實左右方位校準（補齊北鄰「高山濃飛巴士中心」、修正南側「味藏天國」方位，以及朝市東岸往西過「鍛冶橋」至「4 番のりば」）

- **現在的樣子**：
  - **Day 2 (`src/world/days/day2.js` `d2_takayama_town`)**：出高山站東口面向宮川（東方），駅舎看板雖寫 `隣 濃飛バスセンター 4番のりば`，但站前左側（北鄰）空無一物；`味藏天國` 被放在駅舎右後方 `[-14, +1]`，與從三町古街過鍛冶橋回站前的真實相對方位不合。
  - **Day 3 (`src/world/days/day3.js` `d3_takayama_morning`)**：宮川河道在最西側 `x = -12`，宮川朝市在 `x = -6.5`，玩家卻**不跨過宮川，反而往東（`+X`）過馬路到 `x = +6`** 抵達 `高山濃飛バスセンター`，與真實地理東西完全相反，且站牌缺少 `4番のりば` 標示。
- **真實的樣子和來源**：
  - **高山站東口（乗鞍口）左右地標**：JR 高山站設東口（乗鞍口）與西口（白川口）；步出**東口（乗鞍口）面向東方**：**左手邊（北側緊鄰）即為「高山濃飛バスセンター」**（白川鄉・金澤線於 **4 番のりば**上車），**右手邊（往南步行約 1 分鐘，花里町 4-308）為「味蔵天国」**，**正前方往東直行約 7～8 分鐘過宮川「鍛冶橋」進入東岸「上三之町」**（來源：https://railway.jr-central.co.jp/station-guide/tokai/takayama/map.html 、https://www.nouhibus.co.jp/bustrip/jo0032/ 、https://www.ja-hida.or.jp/store/detail/other_yakinikuhouse_ajikuratengoku ）。
  - **宮川朝市回濃飛巴士中心動線**：宮川朝市位於**宮川東岸（鍛冶橋～彌生橋間）**，逛完須**往西跨過「鍛冶橋」直行約 10 分鐘（約 700m）** 回到宮川西側、JR 高山站北鄰的**高山濃飛巴士中心 4 番のりば**（來源：https://www.asaichi.net/ 、https://www.nouhibus.co.jp/bustrip/jo0032/ ）。
- **要改哪個檔案**：
  - `src/world/days/day2.js`（於 `d2_takayama_town` 高山站東口北鄰補上精簡明確的 `高山濃飛バスセンター（④番 白川郷・金沢方面）` 候車雨庇地標，駅舎背面／跨線橋補上 `← 西口（白川口・飛騨の里バス）｜東口（乗鞍口） →` 指標，並微調 `味藏天國` 店面朝向與站前南側 1 分鐘街角視覺動線，保留既有互動點可達性）
  - `src/world/days/day3.js`（於 `d3_takayama_morning` 將東西方位反轉校準為真實地理：**東側（`+X`）為宮川東岸與宮川朝市白色帳篷攤列（`d3_miyagawa_market`）** → **中央跨越宮川「鍛冶橋」（可複用 `buildRiverBridge`）往西行（標示 `鍛冶橋 → JR高山駅・濃飛バスセンター 徒歩約10分`）** → **西側（`-X`）抵達高山濃飛巴士中心候車月台**，並將 `d3_bus_to_shirakawa` 站牌明確標為 `④番のりば｜09:50 白川郷（予約制）`、`d3_direct_kanazawa_trap` 標為 `④番のりば｜金沢直行（白川郷通過）`）
- **驗收條件**：
  1. **Day 3 真實東西過橋斷言**：在 `d3_takayama_morning` 中，`d3_miyagawa_market` 位於宮川河道東側（`x > riverX`），`d3_bus_to_shirakawa` 與 `d3_direct_kanazawa_trap` 位於宮川河道西側（`x < riverX`），兩區之間必須經由橋面跨越河道（河道本身具碰撞不可涉水直穿）。
  2. **Day 2 & Day 3 招牌與全程走查**：`d2_takayama_town` 可見濃飛巴士中心地標，`d3_takayama_morning` 站牌含 `4番`（或 `④番`），`tests/walkthrough.test.mjs` Day 2、Day 3 全程自動走與手動移動 100% 通過。
- **對手機流暢度的影響**：
  - 濃飛巴士中心雨庇與 `buildRiverBridge` 均為低面數方塊並透過 `kit()`／`bake()` 靜態合批，**Draw Calls 增加 <= 3**，手機維持滿幀。

---

### 第 6 項：Day 2 名古屋站「在來線 11 番線」轉乘指標與「HC85 系特急ひだ 5 號」可走進觀景車廂

- **現在的樣子**：
  - Day 1（HARUKA）與 Day 5（北陸新幹線 W7、特急雷鳥號）皆已採用 `buildWalkableTrainCabin` 讓玩家從車門走進玄關、經過大型行李架並找到指定席入座；唯獨 `src/world/days/day2.js` 的 `d2_nagoya_hida` 仍擺放不可進入的舊式實心車廂 `vehicle('hida')`，月台也未標示名古屋站在來線月台番號，且車廂前後軌道區缺少防墜碰撞盒。
- **真實的樣子和來源**：
  - 於 JR 名古屋站由東海道新幹線（高架 14～17 番線）經 **新幹線乗換口** 轉乘地面在來線 **11 番線（部分班次為 10 番線）**，搭乘 **09:39 發車之 HC85 系特急「ひだ 5 号」**（白色車身配朱紅、金橘色帶，大面積觀景窗，於岐阜站轉換行進方向，12:14 抵高山）（來源：https://railway.jr-central.co.jp/station-guide/shinkansen/nagoya/map.html ）。
- **要改哪個檔案**：
  - `src/world/cabins.js`（於 `trains` 塗裝表新增 `hida`：`HC85 系特急ひだ`，白底車身、朱紅與金橘腰帶、暖橘褐 2+2 座椅與大觀景窗）
  - `src/world/days/day2.js`（`d2_nagoya_hida` 改呼叫 `buildWalkableTrainCabin`，將既有互動 ID `d2_hida_arrival` 綁定於車內指定席靠窗座位如 `2號車 8D`；補齊列車頭尾兩端軌道防墜 `solid()`；月台看板更新為 `JR名古屋駅 在来線 11番線｜09:39 特急ひだ5号 高山行（新幹線乗換口連絡・岐阜駅で進行方向転換）`，並對月台靜態結構執行 `bake(platform)`）
- **驗收條件**：
  1. **可走進車廂與防穿牆驗證**：比照 `tests/train-cabins.test.mjs` 規範，玩家可從月台經 `+X` 車門走入玄關、沿中央走道抵達座位觸發 `d2_hida_arrival`，且車廂側牆、座椅排、前後端牆與月台外軌道區皆確實阻擋穿牆／墜軌。
  2. **看板文字檢查**：月台看板含 `11番線`、`09:39`、`ひだ5号`、`岐阜`。
- **對手機流暢度的影響**：
  - 與 Day 1 `d1_haruka_platform` 共用同一套低面數車廂組件並加上 `bake(platform)` 合批，單區 Draw Calls 控制在 **25 以下**，手機極為順暢。

---

### 第 7 項：Day 4 花戀和服單一町家店面整合與淺野川大橋三連白拱橋特徵 ＋ Day 7 關西機場 T1 4F 出發大廳俯瞰機坪高差校準

- **現在的樣子**：
  - **Day 4 (`src/world/days/day4.js`)**：`[-6, -2]` 蓋了一棟 `花戀和服`（`d4_karen_kimono`），隔壁 `[-6, -8.6]` 又蓋了第二棟獨立町家 `花戀・返却處`（`d4_kimono_return`）；東側 `浅野川大橋`（`x = 9, z = -22`）為深灰平木橋，路標未標示步行時間。
  - **Day 7 (`src/world/days/day7.js`、`src/world/kixReturn.js`)**：雖為 `4F International Departures`，但窗外停機坪柏油鋪在 `y = -0.14`、客機 `parkedAirliner()` 停在 `y = 0`，從 4F 大窗看出去飛機輪胎竟與 4F 地板同高；`d7_customs_kiosk` 旁可再補強 2026/11 新制 `免税手続端末` 確認狀態說明。
- **真實的樣子和來源**：
  - **金沢きもの花恋**（兼六元町 2-4，營業 09:00–18:00）著裝與返却均在**同一棟店舖**完成（來源：https://www.kimono-karen.jp/access/ 、https://www.kimono-karen.jp/flow/ ）；自兼六元町／桂坂口步行至東茶屋街約 **12～15 分鐘（約 950m）**，跨越的 **浅野川大橋** 為白色三連拱橋配復古路燈之國登錄有形文化財（來源：https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10003.html ）。
  - **關西機場 T1 4F 國際線出發大廳**位於航廈最高層（4F），窗外應向下俯瞰低處機坪（1F 地面層）停靠之客機機背、高聳尾翼與下傾延伸之空橋；4F 託運前須先至稅關 **免税手続端末** 掃描護照確認（來源：https://www.kansai-airport.or.jp/tax-refund 、https://www.kansai-airport.or.jp/flight/route/t1_dep ）。
- **要改哪個檔案**：
  - `src/world/days/day4.js`（移除第二棟重複町家，將 `d4_karen_kimono` 與 `d4_kimono_return` 整合在同一棟寬面金澤町家的左右雙入口：`受付・着付` 與 `当日返却口`，兩站立點維持相距 `>= 3.5m` 確保 `nearestInteractable` 判定互不干擾，並完整保留 `schedule` 動態價格／時段看板；為 `浅野川大橋` 補上淺灰白三連拱肋護欄與復古橋頭燈柱，路標更新為 `東茶屋街 → 浅野川大橋（徒歩約12分）`）
  - `src/world/days/day7.js`、`src/world/kixReturn.js`（將窗外停機坪柏油、機坪邊燈與 `parkedAirliner()` 整體下移至 `y ≈ -7.5`～`-8.5`，補上由航廈下傾連接客機前艙門的空橋視覺結構，營造真實 4F 居高俯瞰感；`d7_customs_kiosk` 上方或機台旁補註 `免税手続端末｜旅券読取 → 税関確認完了（託運前必辦）`）
- **驗收條件**：
  1. **Day 4 單一店面與動態看板測試**：`d4_kanazawa` 內 `花戀` 店舖建築合併為單一町家主體，`d4_karen_kimono` 與 `d4_kimono_return` 各自站立點之 `nearestInteractable` 精確命中對應互動點；`tests/world.test.mjs` 的和服動態價格／時段招牌測試與 `tests/round2-fixes.test.mjs` 的兼六園松葉雙視線淨空測試 100% 通過。
  2. **Day 7 4F 俯瞰高差測試**：`d7_kix_hall` 窗外客機底部世界 Y 座標 `<= -6`，截圖從 4F 大廳往外看呈現明顯向下俯瞰停機坪與機背的透視關係。
- **對手機流暢度的影響**：
  - Day 4 少蓋一棟重複町家可**減少約 120 個靜態網格零件**；Day 7 下移機坪與客機僅調整 Y 座標並合批一節靜態空橋，**0 新增貼圖、0 新增動態光源**，手機效能更輕快。

---

### 第 8 項：Day 1 `UNIQLO UMEDA`（`LINKS UMEDA 1F・2F`）棟名與步行時間校準 ＋ Day 3 白川鄉東側水渠小木橋誤標「相逢橋」與往金澤巴士站牌文字修正

- **現在的樣子**：
  - **Day 1 (`src/world/umeda.js`、`src/world/days/day1.js`)**：西梅田路口指標與哈頓客房門寫 `UNIQLO 梅田 徒歩 5 分`，`d1_uniqlo_store` 店招僅寫 `UNIQLO UMEDA｜21:00 閉店`，未標示該店位於 **`LINKS UMEDA 1F・2F`**（自西梅田飯店穿過大阪站實際步行約 8～10 分鐘）。
  - **Day 3 (`src/world/days/day3.js`)**：白川鄉東側（`x = 13, z = -40`）跨越 3m 小灌溉水渠的木板橋被掛上 `相逢橋` 招牌（真實「であい橋／相逢橋」是南西側跨越庄川主河道的 107m 大吊橋）；南端 `z = -66` 站牌僅寫 `15:55 金澤駅`，未註明真實乘車點為 `白川郷バスターミナル → 金沢駅西口`。
- **真實的樣子和來源**：
  - **UNIQLO UMEDA**：位於大阪市北區大深町 1-1 **`LINKS UMEDA 1階・2階`**（營業 `10:00–21:00`），自 JR 大阪站御堂筋北口徒步 1 分鐘，自西梅田ハートンホテル步行約 8～10 分鐘（來源：https://map.uniqlo.com/jp/ja/detail/10101654 ）。
  - **白川鄉であい橋與巴士總站**：であい橋為荻町南西側跨庄川接せせらぎ公園駐車場之全長 107m 吊橋；往金澤駅西口高速巴士統一於北端**白川郷バスターミナル**發車（來源：https://www.vill.shirakawa.lg.jp/1172.htm 、https://shirakawa-go.gr.jp/faq/5/ ）。
- **要改哪個檔案**：
  - `src/world/umeda.js`、`src/world/days/day1.js`（街口路標、客房門描述與店招補明 `UNIQLO UMEDA（LINKS UMEDA 1F・2F）｜10:00–21:00` 與西梅田出發 `徒歩約 8〜10 分`）
  - `src/world/days/day3.js`（**絕不移動任何碰撞盒或互動點座標**！僅將 `x = 13, z = -40` 東側水渠木橋招牌改為 `荻町水路橋` 避免誤認成庄川であい橋，並將 `d3_bus_to_kanazawa` 站牌文字補充為 `白川郷バスターミナル\n15:55 金沢駅西口行`）
- **驗收條件**：
  1. **白川鄉零幾何變動回歸測試**：`tests/shirakawago.test.mjs`（鎖定 26 個碰撞盒、5 個互動點座標與城山雪坡曲線）與 `tests/round2-fixes.test.mjs`（8 棟旋轉合掌造屋簷與西側杉木邊界）100% 原樣通過，且場景內東側小水溝橋不再誤標為 `相逢橋`。
  2. **UNIQLO 看板檢查**：`d1_osaka_umeda` 與 `d1_uniqlo_store` 看板文字包含 `LINKS UMEDA`。
- **對手機流暢度的影響**：
  - 純文字看板內容更新，**0 新增幾何體、0 新增 Draw Call**，對手機效能零負擔。

---

## 三、「不要改」清單（已正確校準、影響本機存檔或鎖定互動 ID 之保護區）

以下項目已經與真實現場一致，或直接影響玩家存檔、狀態機計分與自動化回歸測試契約，**實作時請勿修改**：

1. **所有既有互動點 `id`、任務目標 `id`、前置／失效條件與踩雷 `id`（`src/game/campaign.js`、`src/game/pitfalls.js`、`src/ui/ritual.js`）**：
   - 七天全部既有 63 個 `d1_*` ～ `d7_*` 互動點 ID、`DAYS[1..7].objectives`、`NEEDS`、`EXPIRES`、`REPEATABLE` 與 `PITFALLS` 扣分規則一律不可改名或刪除，確保儀式動畫與 S～C 級評分完全相容。
2. **本機存檔鍵名與待補齊資料結構（`src/game/pendingStore.js`、`src/main.js`）**：
   - `localStorage` 鍵名：`trip-game:pending:v1`、`trip-game:muted`、`trip-game:show-pending`、`trip-game:minimal`。
   - `IndexedDB` 資料庫名 `trip-game-pending`（version `1`）與 Store `images`。
   - `PENDING_ITEMS` 五組欄位（`takayamaHotel`、`kanazawaHotel`、`osakaBayHotel`、`kimonoTime`、`kimonoPrice`）及 `toWorldConfig()` 對 3D 招牌之動態更新介面。
3. **關西機場 T1 到達大廳 1F → 2F 連絡空橋 → 關西空港站「先紅南海、後藍 JR」改札與 Blender 模型（`d1_kix_arrival`、`d1_haruka_platform`）**：
   - `src/world/kansai.js`、`src/world/kansaiModel.js`、`src/world/realViews.js` 與 `src/assets/kansai/kansai.glb` 的 1F→2F 手扶梯、同側先遇南海改札（`d1_wrong_train_trap`）再遇 JR 改札（`d1_haruka_gate`）、3 處「📷 看實景」錨點與 1F 4 番線 HARUKA 可走進車廂，以及 `claude/project-thread-y2otzi` 校準之 17:55 入夜海灣天色，均已完全正確。
4. **`claude/project-thread-y2otzi` 已完成的 JR 大阪站 B2「24 番線」→ 改札內連絡通路 → 1F「西口改札」與畫質自動調速架構（`src/world/umekita.js`、`src/game/postfx.js`、`src/game/resolution.js`、`src/world/companion.js`）**：
   - 關西機場開抵大阪之 HARUKA 停靠 **B2F 24 番のりば**（23 番為おおさか東線），經改札內西口連絡通路直上 **1F 西口改札** 並以整排自動改札機呈現，完全符合 JR 西日本官方時刻表與構內圖（**請勿把 24 番線改回 21 番線**）；`postfx.js`（觸控裝置 2x MSAA＋1/4 解析度 Bloom＋Shader 失敗直繪保底）與 `resolution.js`（手機掉幀時先關光暈再降解析度）亦請完整保留。
5. **JR 大阪站 1F 西口 → 左手 `KITTE OSAKA` → 右手 JR 高架橋墩 → 正面過斑馬線至ハートンホテル西梅田的建築方位（`src/world/umeda.js`）**：
   - 西口、KITTE 大阪（含 `claude` 分支已做好的 1F 店面雨庇與百葉立面）、JR 高架與哈頓西梅田的相對方位，以及外圍立面不投射陰影（`world.test.mjs` 保護）皆已正確，請勿更動建築位置。
6. **白川鄉合掌聚落（`d3_shirakawago`）的全部 26 個碰撞盒、5 個互動點座標、出生點與城山展望台雪坡高度曲線（`src/world/days/day3.js`、`src/world/shirakawago.js`）**：
   - 受 `tests/shirakawago.test.mjs` 與 `tests/round2-fixes.test.mjs` 嚴格鎖定，**請勿移動 `d3_shirakawago` 內任何碰撞盒、合掌造位置或互動點座標**（僅依第 8 項調整兩處純文字招牌）。
7. **兼六園霞之池石橋拱高、三棵松樹座標與唐崎松雪吊雙視線淨空（`d4_kanazawa` 庭園段）**：
   - 石橋拱頂高度 `0.9m`、松樹 `x = -9, 0, 9`、樹冠 `min.y > 2.15` 及 `d4_kenrokuen_yukitsuri`／`d4_photo_spot` 望向 `[0, -56]` 唐崎松之無遮擋視線（`tests/round2-fixes.test.mjs` 保護）已精確校準，請勿更動。
8. **敦賀站轉乘大廳（`d5_tsuruga`）胡桃木拱梁結構、外牆視線淨空、藍黃地面分流色帶與整排乗換改札列**：
   - 3F→2F→1F 指標、藍帶（サンダーバード 31～34 番）與黃帶（東口・西口一般出口）分流、`claude/project-thread-y2otzi` 新增之 `乗換改札列` 與雷鳥號可走進車廂均已到位並受 `round2-fixes.test.mjs`、`realism-round1.test.mjs`、`train-cabins.test.mjs` 保護，請保持不動。
