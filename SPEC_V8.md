# 雪國雙人行前彩排 3D — 第二輪現場真實感與手機流暢度規格書（SPEC_V8）

- **規格日期**：2026-12-29
- **基準版本**：`origin/main` @ `3d699f5`（2026-12-28 20:30，`v7.0-day1` 完成後狀態）
- **規格分支**：`agy/spec-v8`
- **目標**：在完全保留既有遊戲狀態機、互動 ID、存檔相容性與手機 60fps 效能的前提下，修正七天場景中與真實現場不符的**樓層高差、左右方位、跨區距離感與官方指標文字**，讓玩家走過一遍就能建立真實現場的空間記憶。

---

## 一、七天遊戲場景 vs. 真實現場逐日比對總表

以下依 **Day 1 ～ Day 7** 逐段比對「路線順序、左右方位、樓層、招牌文字、距離感」五個維度，並附官方來源網址；官方公開頁面未明載之細節標註為「未能確認」。

### Day 1（1/8 桃園機場 T1 → 關西機場 T1 → JR 特急 HARUKA → 大阪站梅北地下／西口 → 哈頓西梅田 → UNIQLO UMEDA）

| 段落（Zone ID） | 比對維度 | 遊戲目前表現 | 真實現場狀況 | 判定 | 官方來源 |
|---|---|---|---|---|---|
| **桃園機場第一航廈出境**<br>`d1_tpe_hall` | 路線順序 | 航廈外下車處 → 航空公司報到託運 → 安檢與證照查驗 → 登機門 | 車道下車進入報到大廳 → 報到託運 → 上樓通過出境安檢與證照查驗 → 登機長廊 | 一致 | https://www.taoyuan-airport.com/outbound |
| 同上 | **樓層** | 入口（`z=1`）、報到櫃檯（`z=-13`）、安檢口（`z=-23`）全部在同一平面 `y=0`，無上樓動線 | **第一航廈（T1）報到大廳在 1F**，報到託運後須由大廳南北兩側手扶梯／樓梯**上至 3F 出境層**辦理安檢與證照查驗（T2 才是 3F 報到） | **不符（優先項 #3）** | https://www.taoyuan-airport.com/selfcheckin?t=2<br>https://www.taoyuan-airport.com/allmap |
| 同上 | 左右方位／招牌／距離感 | 左側牆面標示數字櫃檯 `5`～`10`，中央航班看板標示「櫃檯・登機門：以當日看板為準」；報到至安檢僅相距 10m | T1 1F 報到櫃檯採數字編號（1～12 號櫃檯），安檢位於 3F 中央區；報到完需步行至兩側上樓再進 3F 安檢口 | 櫃檯編號一致，缺上 3F 轉折距離感 | https://www.taoyuan-airport.com/allmap |
| **桃園 T1 候機室與登機**<br>`d1_tpe_flight` | 路線順序／方位／樓層 | 3F 候機室登機門櫃檯掃描登機證 → 走玻璃空橋接客機左舷 **L2 艙門** → 右轉入經濟艙走道找靠窗 `14A` | 3F 候機室驗票下空橋坡道 → 由客機左舷前中段艙門登機 → 右轉進客艙走道找座位 | 一致（單層機型多由 L1 登機，廣體機常見 L2，屬合理模擬） | https://www.taoyuan-airport.com/outbound |
| **關西機場 T1 國際線入境**<br>`d1_kix_entry` | 路線順序 | Wing Shuttle 月台門下車 → 共同自助機（キオスク）＆入國審查 → 行李轉盤 → 海關檢查 → 到達大廳門 | 國際線下機搭 Wing Shuttle（或步入本館）→ 檢疫 → 入國審查（設共同キオスク）→ 手荷物受取 → 稅關檢查 → 到着ロビー | 順序一致 | https://www.kansai-airport.or.jp/node/86<br>https://www.kansai-airport.or.jp/notices/4273 |
| 同上 | **樓層／招牌／距離感** | 全區為 `y=0` 平地，懸吊指標僅寫水平距離 `① 入国審査 ↑ 8 m → ② 手荷物受取`、`② 手荷物受取 ↖ 8 m → ③ 税関` | T1 本館**入國審查場位於 2F**，審查完須**下手扶梯／樓梯至 1F 手荷物受取場與稅關檢查場**，再走出 **1F 国際線到着ロビー** | **樓層不符（優先項 #7）** | https://www.kansai-airport.or.jp/node/86<br>https://www.kansai-airport.or.jp/faq/556 |
| **關西機場 T1 到達大廳 → 關西空港站 JR 改札 → 月台**<br>`d1_kix_arrival`、`d1_haruka_platform` | 路線順序／左右方位／樓層／招牌 | 1F 到達口（`y=0`）→ 右側磚紅牆手扶梯上 2F（`y=5`）→ 連絡空橋進車站 2F → **同側（右側）先遇紅色南海改札、再往前到藍色 JR 改札（GATE A/B）** → 進站下 1F **4 番のりば**走進 HARUKA 車廂入座（`:16`、`:46` 發車） | 1F 到着口出大廳 → 手扶梯上 2F 連絡橋往關西空港站 → 改札同在東側，從航廈走過去先經過紅色南海電鐵改札、再往前為藍色 JR 改札 → 下 1F **4 番のりば**搭特急はるか | **完全一致（列入「不要改」）** | https://eki.jr-odekake.net/premises/0622602_8f02dfc2-8d5c-4f53-ab76-4a33728b7ca6.pdf<br>https://www.kansai-airport.or.jp/access/to-airport/train |
| **JR 大阪站梅北地下月台**<br>`d1_osaka_b2` | **樓層／招牌／路線** | 從 B2 月台（`y=0`）搭一段手扶梯到 `y=3` 即刷 `うめきた地下口｜1F西口へ` 出站，月台牌寫 `エスカレーターで 1F 西口へ ↑`，未標月台番號 | 大阪站地下月台位於 **B2F（21～24 番のりば）**，上一層手扶梯為 **B1F「うめきた地下口」改札**；往西口可走 **B1F 改札內連絡通路直通 1F「西口」改札**，或出 B1F うめきた地下口再上 1F | **樓層跳階（優先項 #7）** | https://www.jr-odekake.net/station/img/premises/0610130.pdf<br>https://eki.jr-odekake.net/premises?id=0610130 |
| **JR 大阪站 1F 西口 → 哈頓西梅田 → UNIQLO UMEDA**<br>`d1_osaka_umeda`、`d1_uniqlo_store` | 左右方位／招牌／距離感 | 1F 西口出來**左手邊為 KITTE 大阪（JP タワー大阪）**、**右手邊為 JR 高架橋墩**，直行過斑馬線即達**ハートンホテル西梅田**；但往 UNIQLO 路標寫 `UNIQLO 梅田 徒歩 5 分 ▶`，店面未標示所在大樓 | 西口出站左手邊確為 KITTE 大阪，直行過馬路徒步約 3 分鐘即達ハートンホテル西梅田；西日本最大旗艦店 **`UNIQLO UMEDA`** 位於大阪站北東側 **`LINKS UMEDA` 1F・2F**（10:00–21:00），從西梅田飯店步行實際約 **8～10 分鐘**（自 JR 大阪站御堂筋北口則為徒步 1 分鐘） | 西口至飯店完全一致；UNIQLO 棟名與步行時間需校準（優先項 #7） | https://www.hearton.co.jp/assets/pdf/print_nishi-umeda.pdf<br>https://osaka.jp-kitte.jp/shop/page.jsp?id=2<br>https://map.uniqlo.com/jp/ja/detail/119006 |

---

### Day 2（1/9 名古屋轉乘 09:39 特急ひだ 5 號 → 12:14 高山 → 住宿寄行李 → 鍛冶橋・三町古街 → 16:30 味藏天國 → 飛驒之里點燈＆19:50 免費接駁）

| 段落（Zone ID） | 比對維度 | 遊戲目前表現 | 真實現場狀況 | 判定 | 官方來源 |
|---|---|---|---|---|---|
| **名古屋站轉乘月台**<br>`d2_nagoya_hida` | **樓層／招牌／車廂體驗** | 月台看板寫 `新大阪 新幹線 → 名古屋 09:39 特急ひだ5号 / 岐阜（方向転換） → 12:14 高山`，未標月台番線；列車為不可進入的舊式車外方塊 | 東海道新幹線（高架月台 14～17 番線）經新幹線乗換口轉 JR 東海在來線地面 **11 番線（部分班次 10 番線）** 搭 **HC85 系特急ひだ**（白底朱紅金橘帶，岐阜站換向） | **缺 11 番線標示與可走進 HC85 車廂（優先項 #6）** | https://railway.jr-central.co.jp/station-guide/shinkansen/nagoya/map.html |
| **高山站前 → 味藏天國 → 鍛冶橋 → 三町古街**<br>`d2_takayama_town` | **左右方位／地標／距離感** | 玩家在 `[-6, 4]` 面向 `-Z`，駅舎看板寫 `JR高山駅 東口（乗鞍口）｜右行 1〜3分 味蔵天国・隣 濃飛バスセンター 4番のりば`，但現場**完全沒有濃飛巴士中心建築**，且味藏天國被放在駅舎右後方 `[-14, +1]`，與往東過 `鍛冶橋`（`x=2, z=-14`）入 `三町古街`（`x=8.7..19`）的方位扭曲 | 高山站 2F 自由通路分**東口（乗鞍口）**與**西口（白川口）**。出東口面向東方（宮川方向）：**左手邊（北鄰）緊接「高山濃飛バスセンター」**，**右手邊（往南徒步 1 分，花里町 4-308）為「焼肉ハウス 味蔵天国」**，**正前方往東直行約 7～8 分鐘過宮川「鍛冶橋」後右手邊（南側）進入「古い町並（上三之町）」** | **站前左右地標缺漏且味藏天國相對方位失真（優先項 #4）** | https://railway.jr-central.co.jp/station-guide/tokai/takayama/map.html<br>https://www.ajikura.jp/access<br>https://www.hidatakayama.or.jp/spot/index.html |
| 同上（味藏天國發券） | 招牌文字／時刻 | 店頭機台標示 `EPARK 16:30 夕食発券機` | 官網載明餐廳晚間營業 `17:00–21:30（L.O. 21:00）`（週二與第 2、4 週三公休；2027/1/9 為週六正常營業）；現場傍晚候位機台確切開放發券時刻於官網未公開文字記載（**未能確認**） | 餐廳時段一致；16:30 發券時刻屬合理行前排隊模擬 | https://www.ja-hida.or.jp/store/detail/other_yakinikuhouse_ajikuratengoku |
| **飛驒之里夜間點燈**<br>`d2_hidanosato` | 路線／招牌／接駁下車口 | 鏡池（五阿彌池）結冰倒映合掌屋點燈（`17:30 – 20:30`），園外並排 `無料シャトル 最終 19:50` 站牌與 `計程車招呼站`；回程訊息寫「從高山站西口回到住宿」 | 2027/1/9（六）起冬季點燈開催，免費夜間接駁巴士乘降處確為 **「高山駅 西口（白川口）」（官方明載非東口濃飛巴士中心）**；官網以傳單圖片公告時刻表，純文字頁未列出 19:50 末班數字（精確末班時刻**未能確認**） | 點燈與西口乘降一致（站牌可補註 `高山駅西口（白川口）行`） | https://hidanosato.com/news/guidance-2/<br>https://www.hidatakayama.or.jp/event/detail_2012.html |

---

### Day 3（1/10 高山宮川朝市 → 09:50 濃飛巴士往白川鄉 → 寄物櫃 → 城山展望台 → 合掌村 → 15:55 往金澤）

| 段落（Zone ID） | 比對維度 | 遊戲目前表現 | 真實現場狀況 | 判定 | 官方來源 |
|---|---|---|---|---|---|
| **宮川朝市 → 高山濃飛巴士中心**<br>`d3_takayama_morning` | **左右方位／過橋關係／招牌** | 宮川河道在最西側 `x=-12`，朝市攤位在 `x=-6.5`，不過河直接往東跨過 `10m` 斑馬線到東側 `x=+6` 就是 `高山濃飛バスセンター｜予約制`，且站牌未標幾番のりば | 宮川朝市位於**宮川東岸（鍛冶橋～彌生橋間）**；逛完回高山濃飛巴士中心（位於高山站東口北鄰，即**宮川西側**）必須**往西過鍛冶橋走約 10 分鐘（約 700m）**；往白川鄉・金澤高速巴士固定在 **「4 番のりば」** 上車 | **東西方位完全鏡像顛倒且缺過橋與 4 番のりば標示（優先項 #5）** | https://www.hidatakayama.or.jp/spot/detail_1127.html<br>https://www.asaichi.net/information/pdf/asaichipanfu-omote.pdf<br>https://www.nouhibus.co.jp/route_bus/shirakawago/ |
| **白川鄉合掌聚落與城山展望台**<br>`d3_shirakawago` | 路線順序／方位／招牌／距離感 | 北端巴士站下車 → 寄物櫃（旁設 `手荷物預かり所 08:00–17:00`）→ 和田家旁展望台接駁小巴（¥300）或左側雪坡上城山展望台 → 逛合掌村 → 東側水渠小木橋寫 `相逢橋` → 南端 `z=-66` 站牌搭 `15:55 金澤駅`（旁立金澤住宿模型） | **白川郷バスターミナル**確在荻町北端（庄川東岸，設コインロッカー與有人手荷物預かり），往南步行 3 分鐘為**和田家**與旁邊展望台接駁小巴站；惟真實**であい橋（相逢橋）**是聚落**南西側**跨庄川往せせらぎ公園停車場的 107m 吊橋，且回程 15:55 往**金沢駅西口**巴士也是在**北端同一座白川郷バスターミナル**發車 | 碰撞盒與互動點座標受 `shirakawago.test.mjs` 鎖定**不可移動**；僅應修正東側小水路橋與南端站牌文字避免誤導 | https://shirakawa-go.gr.jp/access/<br>https://shirakawa-go.gr.jp/faq/5/<br>https://www.vill.shirakawa.lg.jp/1172.htm<br>https://www.hokutetsu.co.jp/highway-bus/takayama/ |

---

### Day 4（1/11 金澤：花戀和服 → 兼六園桂坂口・徽軫燈籠・唐崎松雪吊 → 淺野川大橋 → 東茶屋街 → 歸還和服）

| 段落（Zone ID） | 比對維度 | 遊戲目前表現 | 真實現場狀況 | 判定 | 官方來源 |
|---|---|---|---|---|---|
| **花戀和服（著裝與歸還）**<br>`d4_kanazawa` | **店面配置／招牌／距離感** | `[-6, -2]` 有一棟 `花戀和服`（著裝），隔壁 `[-6, -8.6]` 又蓋了**第二棟獨立町家** `花戀・返却處`（歸還）；上方橫幅寫 `花戀（兼六元町） → 徒歩3分 兼六園桂坂口` | **金沢きもの花恋**（金澤市兼六元町 2-4，營業 09:00–18:00）為**同一間町家店舖**完成著裝、寄放衣物與返却，至兼六園桂坂口確為徒步約 3 分鐘（約 230m） | **借還拆成兩棟重複建築不合現場（優先項 #8）** | https://www.kimono-karen.jp/access/<br>https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_50257.html |
| **兼六園桂坂口 → 霞之池 → 唐崎松雪吊**<br>`d4_kanazawa` | 路線順序／方位 | 桂坂口入園 → 內橋亭・霞之池石橋 → 右前方（西側）見徽軫燈籠（`[-4.65, -49]`）→ 池畔正中見唐崎松雪吊（`[0, -56]`）與雙人取景點 | 由桂坂口料金所上坡直達霞ヶ池北岸，先見代表景觀**徽軫灯籠**，同池畔東側即為園內枝ぶり第一的**唐崎松雪吊** | 一致（視線淨空受測試保護，列入「不要改」） | https://kenrokuen.or.jp/highlight/ |
| **淺野川大橋 → 東茶屋街**<br>`d4_kanazawa` | 方位／橋樑外觀／距離感 | 從兼六元町／桂坂口往東（`+X`）過 `浅野川大橋`（`x=9, z=-22`，簡單深灰木平橋）即達 `ひがし茶屋街`（`x=15.8..25`），無步行距離提示 | 從兼六園桂坂口／兼六元町往東北步行約 **12～15 分鐘（約 950m）** 跨淺野川（國登錄有形文化財**浅野川大橋**為白色三連拱橋配復古路燈，上游側另有木造風步行橋**梅ノ橋**）進入東岸**ひがし茶屋街** | 東向過河方位正確，橋樑造型與 12 分鐘距離標示可強化（優先項 #8） | https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10212.html<br>https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10003.html |

---

### Day 5（1/12 近江町市場 → 金澤站鼓門・ICOCA 儲值・15:19 北陸新幹線 → 敦賀站 3F→2F→1F 轉乘雷鳥號 → 18:09 JR 大阪站）

| 段落（Zone ID） | 比對維度 | 遊戲目前表現 | 真實現場狀況 | 判定 | 官方來源 |
|---|---|---|---|---|---|
| **近江町市場 → 金澤站鼓門 → 北陸新幹線**<br>`d5_kanazawa` | **距離感／樓層／招牌** | 近江町海鮮攤位（`z=+2.2..-6.4`）直接擺在**鼓門（`z=-9`）正前方 2.6m**；過鼓門走 9m 到新幹線改札（`z=-18, y=0`），過改札無手扶梯直接在同一平面 `y=0` 踏入北陸新幹線 W7 車廂；看板僅寫 `15:19 北陸新幹線 早特7` | 1. **近江町市場（武藏ヶ辻）距金澤站兼六園口（東口）鼓門約 1.0～1.1 km（徒步約 15 分鐘／巴士約 5 分鐘）**，絕非緊貼鼓門。<br>2. **金澤站北陸新幹線月台（11～14 番のりば）位於 3F 高架層**，從コンコース改札進站後必須搭手扶梯／樓梯上 **3F 高架月台**登車（往敦賀班次列車名為 **`つるぎ`**／**`はくたか`**） | **市場與車站零距離貼合且缺上 3F 高架月台樓層（優先項 #2）** | https://ohmicho-ichiba.com/<br>https://www.kanazawa-kankoukyoukai.or.jp/omicho<br>https://eki.jr-odekake.net/premises?id=0541449 |
| **敦賀站轉乘大廳**<br>`d5_tsuruga` | 樓層標示／左右分流／招牌 | 胡桃木弧梁挑高大廳、右側 3F 下行手扶梯意象、頭頂黑梁與地面**藍色色帶往左前方 `2F のりかえ改札 → 1F 特急サンダーバード 33・34番（標準乗換 8分）`**，**黃色色帶往右前方 `東口・西口 一般出口`（陷阱）**，過改札進雷鳥號 5 號車 9D | 敦賀站實際為 **3F 新幹線月台（11～14 番）→ 下長手扶梯至 2F 乗換コンコース過「在来線乗換改札」→ 再下 1F 在来線特急月台（サンダーバード為 33・34 番のりば）**，與東口・西口出口改札嚴格分流 | 導引色帶、番線與分流邏輯已高度還原（外牆與車廂座標受測試保護，列入「不要改」） | https://www.jr-odekake.net/railroad/tsuruga_norikae/<br>https://eki.jr-odekake.net/premises?id=0541413 |
| **JR 大阪站出站**<br>`d5_osaka_arrival` | 樓層／方位／招牌 | 18:09 抵達後走向 `中央口` 改札（左標 `中央南口 ←`、右標 `中央北口 →`、旁設 `のりこし精算機`），刷 ICOCA 扣敦賀→大阪普通運賃 ¥2,310 | 雷鳥號停靠大阪站 2F 高架月台，下至 1F **中央口**コンコース出站，改札內設自動精算機可補儲值 ICOCA | 一致 | https://eki.jr-odekake.net/premises?id=0610130 |

---

### Day 6（1/13 大阪：確認海遊館點檢連休公告 → 領取優惠券 → 藥妝消耗品與冬衣採買 → 2026/11 新制分開免稅結帳）

| 段落（Zone ID） | 比對維度 | 遊戲目前表現 | 真實現場狀況 | 判定 | 官方來源 |
|---|---|---|---|---|---|
| **Osaka Metro 梅田站 → 海遊館公告 → 心齋橋筋商店街 → 免稅櫃檯**<br>`d6_osaka` | **跨區地理／樓層／招牌** | 單一 `54m` 平地同時塞入：<br>1. `z=+8..-10`：御堂筋線 **M16 梅田駅** B1F 白磚地下通道，卻在通道內 `z=-7.5` 擺放**海遊館實體藍鯨拱門**，且發車螢幕寫舊終點 **`千里中央`**。<br>2. `z=-11..-36`：**無搭車也無上樓**，跨一步直接變成南區 1F 地上 **`心斎橋・梅田アーケード商店街`**。<br>3. `z=-40`：在露天拱廊街尾直接擺設免稅結帳櫃檯 | 1. **梅田駅（M16，北區 B1F）與心齋橋筋商店街（M19 心齋橋駅，中央區 1F 地上南北約 580m 拱廊）相距 3 站約 4 km（御堂筋線約 6 分鐘）**，絕非同一條街；且御堂筋線北行直通終點自 2024/3 起已改為 **「箕面萱野」**。<br>2. **海遊館**位於港區（中央線 **大阪港駅 C11**，距梅田約 25～30 分鐘），**2027/1/13（三）・1/14（四）確為年度設施點檢連休 2 日**；梅田站內只會有地鐵休館公告海報與往中央線乘車口，不會有海遊館本館拱門。<br>3. **2026/11/1 リファンド方式新免稅**：店內付**含稅價（税込）**並由店舖傳送購入記錄至國稅廳系統，免稅手續於店內或百貨室內免稅專櫃辦理 | **四地合一空間錯置最嚴重＋御堂筋線終點過時（優先項 #1）** | https://subway.osakametro.co.jp/station_guide/m/m16/<br>https://www.shinsaibashi.or.jp/access/<br>https://www.kaiyukan.com/press/261223_newyear.pdf<br>https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00021.html |

---

### Day 7（1/14 關西機場 T1 4F 國際線出發：稅關退稅確認機台 → 報到託運 → 保安檢查・出境 → Gate 22 返台）

| 段落（Zone ID） | 比對維度 | 遊戲目前表現 | 真實現場狀況 | 判定 | 官方來源 |
|---|---|---|---|---|---|
| **關西機場 T1 4F 國際線出發大廳**<br>`d7_kix_hall` | 路線順序／方位／招牌 | 4F 大廳先至左前方 `海關電子退稅機台`（`d7_customs_kiosk`）刷兩人護照 → 中央 `C/D` 島報到託運（`d7_baggage_drop`）→ 後方 `国際線 保安検査場`（`d7_security_boarding`） | 2026/11 リファンド方式下，須在**託運行李前**於 **T1 4F 保安檢查前「免税手続端末（税関確認）」**（或連專用 Wi-Fi 以 VJW）完成持出確認（**GREEN＝税関確認完了 → チェックイン・手荷物預けへ**；RED 須向稅關職員出示實物），再去 A～H 報到島託運與進 4F 中央國際線保安檢查場 | 順序與防踩雷核心完全正確 | https://www.kansai-airport.or.jp/tax-refund<br>https://www.kansai-airport.or.jp/flight/route/t1_dep<br>https://www.nta.go.jp/publication/pamph/shohi/menzei/201805/format/002.htm |
| 同上（窗外停機坪） | **樓層高差感** | 大廳掛牌寫 `4F International Departures`，但落地窗外停機坪鋪在 `y=-0.14`、客機停在 `y=0`，**飛機輪胎與 4F 大廳地板等高**，看起來像在 1F 地面層 | KIX T1 國際線出發大廳位於 **4F 高樓層**，落地窗外應**向下俯瞰**低一層以上的停機坪與空橋高度之客機機背／尾翼 | **窗外機坪缺少 4F 俯瞰高差（優先項 #8）** | https://www.kansai-airport.or.jp/flight/route/t1_dep |
| **Gate 22 登機與夜航返台**<br>`d7_return_cabin` | 路線／招牌 | 候機室顯示 `Gate 22｜19:55 台北 桃園` → 掃描登機證 → 玻璃空橋進 L2 艙門入座 `14A` | KIX T1 新國際線出發區本館確設 **22 番登機門**（不需搭已廢止之舊出境 Wing Shuttle），實際登機門以當日航班看板為準 | 一致 | https://www.kansai-airport.or.jp/flight/route/t1_dep |

---

## 二、第二輪最影響真實感的 8 項修正規格（依重要性排序）

### 第 1 項：Day 6 大阪跨區空間拆解與 2026 實況校準（分離「Osaka Metro 梅田站 B1F」與「心齋橋筋商店街 1F／室內免稅專櫃」，修正海遊館拱門與御堂筋線終點）

- **現在的樣子**：
  - `src/world/days/day6.js` 僅有單一區域 `d6_osaka`（`minZ: -46, maxZ: 8`），`src/world/osaka.js` 在 `z = -11` 把 **Osaka Metro 御堂筋線梅田駅（M16）B1F 地下道** 與 **4 公里外的心齋橋筋 1F 地上拱廊** 直接無縫拼接成虛構名稱 `心斎橋・梅田アーケード商店街`。
  - 梅田地下通道中央 `x = -4, z = -7.5` 立了一座海遊館實體藍鯨拱門（`aquarium()`），彷彿走過去就是海遊館大門；且 `src/world/osaka.js:85` 月台發車螢幕寫已廢止的舊北行終點 `千里中央`。
  - `z = -40` 的免稅結帳櫃檯（`d6_taxfree_register`）直接裸露擺在商店街露天拱廊路中央。
- **真實的樣子和來源**：
  - **梅田（M16）與心齋橋（M19）分離**：從梅田搭 Osaka Metro 御堂筋線（なかもず方面）3 站約 6 分鐘抵達心齋橋站，出站直結南北約 580m 的「心斎橋筋商店街」；御堂筋線北行直通北大阪急行線自 2024 年 3 月 23 日延伸開業後，官方終點標示已全面改為 **「箕面萱野（M06）」**（來源：https://subway.osakametro.co.jp/station_guide/m/m16/ 、https://www.shinsaibashi.or.jp/access/ ）。
  - **海遊館休館公告與乘車陷阱**：海遊館與天保山マーケットプレース於 **2027 年 1 月 13 日（三）、14 日（四）因年度設施點檢連休 2 天**（來源：https://www.kaiyukan.com/press/261223_newyear.pdf ）；在梅田站內合理的現場呈現是**改札口旁的「海遊館 1/13・1/14 施設点検休館のお知らせ」官方風格告示立牌（`d6_kaiyukan_notice`）**，而陷阱點（`d6_kaiyukan_trap`）應是**「往中央線・大阪港（海遊館方面）改札／乘車口」**，而非把海遊館本館拱門搬進梅田站。
  - **2026/11/1 リファンド方式免稅專櫃**：新制於店內或百貨室內免稅櫃檯以含稅價（税込）結帳並上傳電子購入記錄（來源：https://www.mlit.go.jp/kankocho/tax-free/page01_000001_00021.html ），櫃檯應位於有清楚室內天花與專櫃背牆的**免稅服務空間**（可作為拱廊尾端走入的百貨店內免稅廳或獨立室內區）。
- **要改哪個檔案**：
  - `src/world/days/day6.js`
  - `src/world/osaka.js`
  - `src/world/landmarks.js`（若將 `aquarium()` 改為 Metro 往大阪港／海遊館方面改札口或觀光燈箱門廊）
  - *(註：若採用「保留 `d6_osaka` 作為梅田站 B1F 區＋新增獨立心齋橋筋商店街區 `d6_shinsaibashi`」的雙區拆法，才需在 `src/world/days/day6.js` 新增無扣分過場或沿用不改 `campaign.js` 的區域內分段；**若為遵守「不改 `campaign.js` 既有互動 ID」**，可在不新增 `campaign.js` handler 的前提下，於 `d6_osaka` 內把 `z = +8..-9` 明確做成「Osaka Metro 梅田→心斎橋 地下改札連絡口（含地上出口階梯／門廊過渡）」、`z = -13..-35` 正名為真實「心斎橋筋商店街 SHINSAIBASHI-SUJI」並在 `z = -37..-45` 圍出室內百貨「TAX REFUND 免税カウンター」廳，或若第二輪允許新增純 `REPEATABLE` 過場 ID 則拆為兩獨立 Zone——建議優先採用**不變動既有 5 個 `d6_*` 互動 ID** 的做法。)*
- **驗收條件**：
  1. **招牌文字檢查**：場景內所有 Canvas 看板不得再出現 `千里中央` 與虛構混名 `心斎橋・梅田アーケード商店街`；御堂筋線發車螢幕須顯示 `なかもず` 與 `箕面萱野`，拱廊入口正名為 `心斎橋筋商店街　SHINSAIBASHI-SUJI`。
  2. **海遊館陷阱視覺檢查**：`d6_kaiyukan_trap` 標示為地鐵往 `大阪港（海遊館方面）のりば／中央線連絡` 入口，旁邊 `d6_kaiyukan_notice` 清楚標示 `2027/1/13(水)・14(木) 施設点検休館`。
  3. **地板防閃爍檢查**：`tests/round2-fixes.test.mjs` 的 `Osaka floor faces with overlapping footprints have at least 4 mm clearance` 必須 100% 原樣通過（所有重疊地板面 Y 軸間距 `>= 4 mm`）。
  4. **全程可走性**：`tests/walkthrough.test.mjs` Day 6 真實移動規則從出生點依序走到 5 個互動點並取得 S 級。
- **對手機流暢度的影響**：
  - **零新增 Draw Call 負擔**：沿用 `osaka.js` 既有的 `kit(group, ...)` 與 `boards(group, ...)` 單次合批架構（所有靜態結構合併為 1～2 個 `InstancedMesh`、所有看板共用導引牌批次，並維持 `finish({ mirror: true })` 單層鏡面倒影，不新增動態 `PointLight` 或即時反射 RenderTarget），手機 GPU frame time 維持與現況相同或更低。

---

### 第 2 項：Day 5 金澤站距離與樓層真實化（分離「近江町市場」與「鼓門」，補齊上「3F 北陸新幹線高架月台 11～14 番のりば」動線與列車名標示）

- **現在的樣子**：
  - `src/world/days/day5.js` 的 `d5_kanazawa`（`minZ: -30, maxZ: 8`）將「近江町市場海鮮通り」6 間海鮮店擺在 `z = +2.2 .. -6.4`，距離 `z = -9` 的金澤站地標「鼓門（`tsuzumimon()`）」僅 **2.6 公尺**。
  - 穿過鼓門後在 `z = -18, y = 0` 通過 `d5_shinkansen_gate`，沒有任何樓梯或手扶梯高差，直接在 `y = 0` 左轉走進 `x = -10, z = -25` 的北陸新幹線車廂。
  - 橫幅與改札僅寫 `15:19 北陸新幹線 早特7`，缺少實際月台番號與列車名稱。
- **真實的樣子和來源**：
  - **市場至車站距離**：近江町市場位於武藏ヶ辻，沿百萬石通往西北至 JR 金澤站兼六園口（東口）鼓門約 **1.0～1.1 公里（徒步約 15 分鐘／北鐵巴士約 5 分鐘）**（來源：https://ohmicho-ichiba.com/ 、https://www.kanazawa-kankoukyoukai.or.jp/omicho ）。
  - **金澤站樓層與番線**：穿過 1F 兼六園口（東口）鼓門與玻璃巨蛋「もてなしドーム」進入站內コンコース後，通過新幹線改札須**搭手扶梯／樓梯上至 3F 高架月台（11～14 番のりば）** 搭乘往福井・敦賀方向的北陸新幹線（列車名 **`つるぎ`／`はくたか`**；「WEB早特7／eチケット」為票種名）（來源：https://eki.jr-odekake.net/premises?id=0541449 ）。
- **要改哪個檔案**：
  - `src/world/days/day5.js`
  - `src/world/tsuruga.js`（`marketArcade` 與金澤站穿堂細節）
  - `tests/train-cabins.test.mjs`、`tests/world.test.mjs`（若金澤站延伸 `minZ` 或將新幹線月台抬升至高架層 `y = 3.2`，同步更新 `d5_kanazawa` 車廂中心座標／高度斷言；注意 `world.test.mjs:156,316` 檢查 `free(w, 0, -18)` 為 `d5_shinkansen_gate` 閘門開啟解鎖位置，**請保持 `d5_shinkansen_gate` 位於 `[0, -18]`、平面 `y = 0` 不動**！）
- **驗收條件**：
  1. **市場與鼓門空間區隔**：將 `d5_kanazawa` 縱深向 `+Z` 適度拉開（例如 `maxZ: 24`，市場拱廊設於 `z = +14 .. +22`，中段 `z = +2 .. +11` 設「武蔵ヶ辻・近江町市場 → 金沢駅兼六園口（東口・鼓門）徒歩約15分／バス5分」街道過渡帶與もてなしドーム玻璃雨庇，鼓門維持在 `z = -9`、新幹線改札維持在 `[0, -18, y = 0]`，使 `world.test.mjs:156,316` 完全相容）。
  2. **上 3F 高架月台體驗**：過 `[0, -18]` 新幹線改札後（`z < -19.5`），設可走式上行手扶梯（兩側具實體護欄 collider，步階平滑爬升至 `y = 3.0`～`3.2` 的 3F 高架月台層），將 `buildWalkableTrainCabin`（北陸新幹線 W7 `7號車 12E`）置於 3F 高架月台層（或延伸 `minZ: -44` 容納手扶梯與高架月台），支援 `setGroundHeight` 讓玩家與 A* 自動走平順爬上 3F 月台並從 `+X` 車門走進 `12E` 座位。
  3. **官方番線與列車名標示**：改札與月台看板標明 `北陸新幹線（3F 11〜14番のりば）｜15:19 つるぎ 敦賀行（新幹線eチケット）`。
- **對手機流暢度的影響**：
  - 上行手扶梯踏階與護欄全部納入 `day5.js` 末尾既有的 `bake(kanazawa.group)` 靜態幾何合批，僅增加約 40 個靜態方塊實例（合批後 **0 額外 Draw Call**），不影響手機 60fps。

---

### 第 3 項：Day 1 桃園機場第一航廈（T1）真實樓層動線（1F 出境報到大廳 → 兩側／中央上行手扶梯 → 3F 出境安檢與證照查驗）

- **現在的樣子**：
  - `src/world/days/day1.js` 的 `d1_tpe_hall`（`minZ: -31, maxZ: 11.5`）與 `src/world/airport.js` 的 `buildTaoyuanHall()` 將車道入口（`z = 1`）、報到櫃檯（`z = -13`）與出境安檢・證照查驗（`z = -23`）全部放在同一樓層 `y = 0`，兩者直線僅隔 10 公尺，沒有任何 `1F → 3F` 樓層高差或手扶梯。
- **真實的樣子和來源**：
  - 桃園國際機場**第一航廈（T1）**的航空公司**報到大廳位於 1 樓（1F）**（有別於第二航廈的 3F 報到大廳）；旅客在 1F 完成報到與行李託運後，必須搭手扶梯／樓梯**上至 3 樓（3F）出境大廳**通過安全檢查與內政部移民署證照查驗，再進入 3F 登機門候機區（來源：https://www.taoyuan-airport.com/selfcheckin?t=2 、https://www.taoyuan-airport.com/allmap 、https://www.taoyuan-airport.com/outbound ）。
- **要改哪個檔案**：
  - `src/world/days/day1.js`（放寬 `d1_tpe_hall` 的 `minZ` 至約 `-42` 以容納 1F→3F 上行手扶梯與 3F 安檢平台）
  - `src/world/airport.js`（`buildTaoyuanHall` 加入 `setGroundHeight`、上行手扶梯與兩側實體防墜護欄 collider、3F 樓層門楣）
  - `src/world/taoyuan.js`（`departureHall` 延伸斜百葉天花高度與 `1F 報到大廳 Check-in` → `↑ 3F 出境安檢・證照查驗 Departures (3F)` 導引牌）
- **驗收條件**：
  1. **高差斷言**：`d1_tpe_checkin` 站立點地面高度為 `y = 0`（1F），`d1_tpe_security` 站立點地面高度為 `y >= 3.0`（3F）；兩層樓板邊緣具備完整護欄 collider（不可從 1F 直接跳上 3F，亦不可從 3F 平台邊緣墜落，與關西機場 1F→2F 手扶梯測試標準一致）。
  2. **手扶梯側壁防穿模**：手扶梯左右兩側全程設實體側板 collider，僅上下兩端開口可進出，A* 自動走（`🚶 自動走`）與 `walkthrough.test.mjs` 從 `d1_tpe_checkin` 可零卡點爬升至 `d1_tpe_security`。
  3. **招牌文字檢查**：1F 報到區與手扶梯口明確標示 `1F 報到大廳` 與 `3F 出境安檢・證照查驗 Security & Passport Control ↑`。
- **對手機流暢度的影響**：
  - 桃園 T1 大廳已使用 `taoyuan.js` 的 `kit()` 批次建模與 `baffles()` 單一 `InstancedMesh` 百葉天花；延伸 10m 縱深與一座靜態烘焙手扶梯僅增加 < 500 個三角形，且注意 1F `mirror: true` 地板倒影僅套用在 `y = 0` 平面、3F 平台使用不透明石材地板（不重複建立第二層鏡面倒影），**手機 GPU 負載幾乎零增加**。

---

### 第 4 項：Day 2 高山站前真實左右方位校準（東口／乗鞍口北鄰「高山濃飛巴士中心」、南側「味藏天國」、東向「鍛冶橋 → 上三之町」與西口／白川口標示）

- **現在的樣子**：
  - `src/world/days/day2.js` 的 `d2_takayama_town` 中，駅舎設於 `[-8, +4]`，招牌寫 `JR高山駅 東口（乗鞍口）｜右行 1〜3分 味蔵天国・隣 濃飛バスセンター 4番のりば（白川郷）`，但場景裡**完全沒有「高山濃飛バスセンター」建築與綠字招牌**。
  - 味藏天國被放在駅舎右後方 `[-14, +1]`（與出生點 `[-6, +4]` 幾乎平行偏後），導致「走出東口往右（南）1 分鐘到味藏天國、左手邊（北鄰）是濃飛巴士中心、正前方往東過鍛冶橋進上三之町」的真實十字方位關係無法辨識，也缺少通往夜間免費接駁車下車處「白川口（西口）」的自由通路指標。
- **真實的樣子和來源**：
  - JR 高山站橋上站房連接東西兩口：**東口（乗鞍口）** 與 **西口（白川口）**（來源：https://railway.jr-central.co.jp/station-guide/tokai/takayama/map.html ）。
  - 走出 **東口（乗鞍口）** 面向東方（宮川方向）時：
    - **左手邊（北鄰）**緊鄰白川鄉高速巴士發車點 **「高山濃飛バスセンター」**（花里町 6-125）（來源：https://www.hidatakayama.or.jp/spot/detail_1003.html ）。
    - **右手邊（南側）**沿站前通往南步行約 1 分鐘即達 **「焼肉ハウス 味蔵天国」**（花里町 4-308，官網明載「JR高山駅から南へ徒歩1分、四角い大きな看板が目印」）（來源：https://www.ajikura.jp/access ）。
    - **正前方（東向）**直行約 7～8 分鐘跨越宮川 **「鍛冶橋」**，過橋後南側即進入 **「古い町並（上三之町）」**（來源：https://www.hidatakayama.or.jp/spot/index.html ）。
    - **西口（白川口）**則是晚間「飛驒之里冬季點燈免費接駁巴士」的實際上下車處（官方明載非東口濃飛巴士中心）（來源：https://hidanosato.com/news/guidance-2/ ）。
- **要改哪個檔案**：
  - `src/world/days/day2.js`
  - `src/world/takayama.js`（若需微調站前道路鋪面）
- **驗收條件**：
  1. **方位幾何斷言**：以高山站東口出生點為基準（建議將東口設於西側面向 `+X` 東方，或在維持北向 `-Z` 為南向動線時明確把駅舎東口朝向宮川／鍛冶橋 `+X` 側）：站在東口面向鍛冶橋（宮川）時，**左手側（北側）可見「高山濃飛バスセンター（4番のりば：白川郷・金沢）」外觀與招牌**，**右手側（南側，往 `-Z` 步行 1 分鐘處）為「味蔵天国」與四角大看板＋EPARK 發券機（`d2_ajikura_ticket`）**，**正前方往東跨越「鍛冶橋・宮川」進入東岸「古い町並・上三之町」（`d2_sanmachi_stroll`）**。
  2. **西口標示同步**：高山站體補上 `← 西口（白川口｜飛騨の里無料シャトル乗降口） ／ 東口（乗鞍口） →` 指標，且 `d2_hidanosato` 的免費接駁站牌補註 `高山駅西口（白川口）行`。
  3. **既有黃昏與降雪測試相容**：`world.test.mjs:388-399`（Day 2 雪花粒子落下、18:15 黃昏日照減弱與 `18:15.*候位 7 組` 動態招牌）與 `world.test.mjs:111`（`takayamaHotel` 即時改名）必須全數通過。
- **對手機流暢度的影響**：
  - 新增的濃飛巴士中心站房外殼屬不可進入之背景立面，直接以 `box()` 建模交由 `world/index.js` 的自動 `batch()` 合併進 `InstancedMesh`（不新增動態光源與獨立材質貼圖），對手機 FPS 零負面影響。

---

### 第 5 項：Day 3 高山宮川朝市 → 濃飛巴士中心東西方位鏡像修正與「4 番のりば」月台標示

- **現在的樣子**：
  - `src/world/days/day3.js` 的 `morning()`（`d3_takayama_morning`）把宮川河道放在最西側 `x = -12`、朝市攤位放在 `x = -6.5`，玩家完全不用過橋，直接往東走 10 公尺過馬路到 `x = +6` 就是 `高山濃飛バスセンター`，且巴士站牌只寫 `金澤直達｜不停白川鄉` 與 `09:50 白川郷`，未標示濃飛巴士中心月台編號。
- **真實的樣子和來源**：
  - **宮川朝市位於宮川東岸**（鍛冶橋～彌生橋之間河畔道路）；而 **JR 高山站與高山濃飛巴士中心位於宮川西側**（相距約 700m，徒步約 10 分鐘）（來源：https://www.hidatakayama.or.jp/spot/detail_1127.html 、https://www.asaichi.net/information/pdf/asaichipanfu-omote.pdf ）。因此早上逛完宮川朝市趕 09:50 巴士時，真實動線是**從宮川東岸朝市往西過「鍛冶橋」，直行回到高山站東口北鄰的「高山濃飛バスセンター」**。
  - 在高山濃飛巴士中心，往 **白川鄉・金澤・富山線** 均於 **「4 番のりば」** 乘車（同一月台有停白川鄉與直達金澤班次，故現場核對時刻與行先格外關鍵）（來源：https://www.nouhibus.co.jp/route_bus/shirakawago/ 、https://www.hokutetsu.co.jp/highway-bus/takayama/ ）。
- **要改哪個檔案**：
  - `src/world/days/day3.js`（僅改 `morning()` 的 `d3_takayama_morning` 區域與 `d3_shirakawago` 的純文字看板；**嚴禁動到 `d3_shirakawago` 的任何碰撞盒與互動點座標**！）
  - `src/world/shirakawago.js`（若 `marketScenery` 背景山景需配合東西鏡像調整，注意不可影響 `d3_shirakawago` 共用函式）
- **驗收條件**：
  1. **東西方位與過橋斷言**：在 `d3_takayama_morning` 中，**朝市攤位（`d3_miyagawa_market`）位於宮川東岸（`x > 0` 側）**，中間設跨越宮川的 **「鍛冶橋」**（可使用既有的 `buildRiverBridge`），**西岸（`x < 0` 側）為「高山濃飛バスセンター（徒歩約 10 分）」**，讓玩家體驗從東岸朝市過鍛冶橋往西趕回巴士中心的真實方向感。
  2. **4 番のりば標示**：濃飛巴士中心月台與站牌明確標示 `高山濃飛バスセンター 4番のりば（白川郷・金沢方面｜予約制）`；並於 `d3_shirakawago` 在**不改變任何 collider 與互動點座標**的前提下，將 `x=13, z=-40` 小水路橋文字改為 `荻町水路橋（であい橋は集落南西）`、南端 `z=-66` 站牌文字標明 `15:55 金沢駅西口行（白川郷バスターミナルのりば）`。
  3. **白川鄉鎖定測試零回歸**：`tests/shirakawago.test.mjs` 三項鎖定測試與 `tests/round2-fixes.test.mjs` 合掌屋／杉木測試 100% 原樣通過。
- **對手機流暢度的影響**：
  - `d3_takayama_morning` 與 `d3_shirakawago` 相距 `260m`，`buildRiverBridge` 為既有輕量靜態木橋元件（無透明水體 shader 或即時反射），攤位與巴士數量不變，手機渲染開銷不變。

---

### 第 6 項：Day 2 名古屋站「11 番線」轉乘指標與「HC85 系特急ひだ 5 號」可走進觀景車廂

- **現在的樣子**：
  - `src/world/days/day2.js` 的 `d2_nagoya_hida` 是全遊戲四段 JR 特急／新幹線（HARUKA、ひだ、北陸新幹線 W7、サンダーバード）中，**唯一還使用舊版車外方塊 `vehicle('hida')`、無法走進車廂找座位**的車站，且看板未標示名古屋站高山本線特急月台 **「11 番線」**。
- **真實的樣子和來源**：
  - 在 JR 名古屋站從東海道新幹線（14～17 番線）經「新幹線北乗換口／南乗換口」進入在來線改札內後，往高山的特急「ひだ」主要於地面 **11 番線（部分班次 10 番線）** 發車，全面採用 **HC85 系ハイブリッド車両**（亮白車體配飛驒朱紅與金橘漸層色帶、車內設大型荷物置場與秋葉暖色系絨布指定席）（來源：https://railway.jr-central.co.jp/station-guide/shinkansen/nagoya/map.html ）。
- **要改哪個檔案**：
  - `src/world/cabins.js`（於 `trains` 字典新增 `hida` 塗裝：`HC85 特急ひだ`，白底 `0xf8fafc`、朱紅帶 `0xc93b2b`、金橘飾條 `0xf09a36`、暖褐橘座椅 `0x8f432b`）
  - `src/world/days/day2.js`（`d2_nagoya_hida` 改用 `buildWalkableTrainCabin`，保留互動 ID `d2_hida_arrival` 綁定在指定席靠窗座位如 `2號車 8D`，並補齊軌道防墜 collider 與 `JR名古屋駅 在来線 11番線｜09:39 特急ひだ5号 高山行（岐阜駅で進行方向転換）` 看板）
  - `tests/train-cabins.test.mjs`（將 `d2_nagoya_hida` 加入可走進車廂巡迴測試清單）
- **驗收條件**：
  1. **車廂通行測試**：`tests/train-cabins.test.mjs` 對 `d2_nagoya_hida` 驗證從月台經 `+X` 開啟車門走入玄關、經過大型行李置放架、沿中央走道抵達指定席座位觸發 `d2_hida_arrival`，且車廂側壁、端壁與座椅碰撞皆確實阻擋穿牆。
  2. **月台防墜與看板**：月台邊緣（車門開口以外之軌道區）具完整阻擋 collider，看板包含 `11番線`、`09:39`、`特急ひだ5号`、`岐阜`。
- **對手機流暢度的影響**：
  - `buildWalkableTrainCabin` 與 Day 1 `d1_haruka_platform` 完全共用同一套幾何結構，並可加上 `bake(platform)` 合批月台頂棚與車體靜態零件，Draw Calls 低於 25，手機完全流暢。

---

### 第 7 項：Day 1 關西機場 T1 入境（2F→1F）與 JR 大阪站梅北地下（B2F 21 番月台 → B1F うめきた地下口／1F 西口連絡 → LINKS UMEDA `UNIQLO UMEDA`）樓層與路標精準化

- **現在的樣子**：
  - **關西機場 T1 入境 (`src/world/airport.js` `buildKansaiEntry`)**：全區 `y = 0` 平地，頭頂指標只寫 `① 入国審査 ↑ 8 m → ② 手荷物受取` 等室內公尺數，沒有 `2F → 1F` 下樓高差與樓層標示。
  - **JR 大阪站地下月台 (`src/world/days/day1.js` `umekita`)**：B2 月台未標 `21番のりば`，一段手扶梯上去直接寫 `うめきた地下口｜1F西口へ`（跳過真實位於 **B1F** 的うめきた地下口改札與通往 **1F 西口** 的改札內連絡通路說明）。
  - **UNIQLO 梅田指標 (`src/world/umeda.js`、`src/world/days/day1.js`)**：西梅田路標與房門寫 `UNIQLO 梅田 徒歩 5 分`，未標示該旗艦店位於大阪站北東側的 **`LINKS UMEDA 1F・2F`**（實際自哈頓西梅田步行約 8～10 分鐘）。
- **真實的樣子和來源**：
  - **KIX T1 國際線入境樓層**：Wing Shuttle 下車後於本館 **2F 入國審查場**辦理共同キオスク／審查，隨後**下手扶梯至 1F 手荷物受取場領行李並過 1F 稅關**，直出 **1F 国際線到着ロビー**（來源：https://www.kansai-airport.or.jp/node/86 、https://www.kansai-airport.or.jp/faq/556 ）。
  - **JR 大阪站梅北地下樓層**：地下月台為 **B2F（21～24 番のりば）**，上一層為 **B1F「うめきた地下口」改札**；JR 西日本官方構內圖標明可由 B1F 改札內連絡通路直通 **1F「西口」改札**（或由うめきた地下口出站上 1F 往西口／KITTE 大阪）（來源：https://www.jr-odekake.net/station/img/premises/0610130.pdf ）。
  - **UNIQLO UMEDA**：正式店名為 `UNIQLO UMEDA（ユニクロ UMEDA）`，位於 `LINKS UMEDA 1階・2階`，營業時間 `10:00–21:00`（來源：https://map.uniqlo.com/jp/ja/detail/119006 ）。
- **要改哪個檔案**：
  - `src/world/airport.js`（`buildKansaiEntry`：將 `z > -13` 的 Wing Shuttle 與 2F 入國審查區設於上層 `y = 2.6`～`3.0`，審查隔牆後設一段帶兩側實體護欄的下行手扶梯降至 `y = 0` 的 1F 行李轉盤與海關區，並更新懸吊指標為 `【2F】① 入国審査 Immigration → ↓ エスカレーターで 1F 手荷物受取へ`、`【1F】② 手荷物受取 Baggage → ③ 税関 Customs → 1F 到着ロビー`）
  - `src/world/days/day1.js`（`umekita` 補上 `B2F 21番のりば` 月台標示與 `【B1F】うめきた地下口改札（西口 1F・KITTE大阪方面 連絡）` 精確樓層牌；`uniqlo` 店招與說明補上 `UNIQLO UMEDA（LINKS UMEDA 1F・2F）｜10:00–21:00`）
  - `src/world/umeda.js`（街口指標改為 `UNIQLO UMEDA（LINKS UMEDA 1F・2F） 徒歩約8〜10分 ▶`）
- **驗收條件**：
  1. **KIX 入境高差斷言**：`d1_kix_immigration` 位於 2F 上層（`y >= 2.5`），`d1_kix_baggage` 與 `d1_kix_customs` 位於 1F 下層（`y === 0`），中間下行手扶梯具雙側護欄 collider 與上層防墜欄杆，`walkthrough.test.mjs` 全程走通。
  2. **大阪站與 UNIQLO 看板斷言**：`d1_osaka_b2` 看板含 `21番`、`B2`、`B1`、`うめきた地下口`、`1F 西口`；`d1_uniqlo_store` 與 `d1_osaka_umeda` 指標含 `LINKS UMEDA`。
- **對手機流暢度的影響**：
  - `buildKansaiEntry` 與 `umekita` 原本即在結尾呼叫 `bake(group)`；新增一段靜態烘焙手扶梯與調整幾面 `DynamicSign` 文字，**0 新增貼圖檔案、0 新增動態光源**，手機記憶體與幀率完全不變。

---

### 第 8 項：Day 4 花戀和服單一町家店面整合與淺野川大橋拱橋特徵 ＋ Day 7 關西機場 4F 出發大廳俯瞰機坪高差校準

- **現在的樣子**：
  - **Day 4 (`src/world/days/day4.js`)**：`[-6, -2]` 放了一棟 `花戀和服`（著裝 `d4_karen_kimono`），旁邊 `[-6, -8.6]` 又多放了第二棟獨立町家 `花戀・返却處`（歸還 `d4_kimono_return`）；東側 `x = 9, z = -22` 的 `浅野川大橋` 為普通深灰平木橋，且無往東茶屋街實際步行距離標示。
  - **Day 7 (`src/world/days/day7.js`、`src/world/kixReturn.js`)**：大廳雖標示 `4F International Departures`，但窗外停機坪（`z = -49`）鋪在 `y = -0.14`、客機停在 `y = 0`，導致站在 4F 窗前看出去，飛機輪胎與 4F 地板等高；退稅機台導引尚未標出官方 `GREEN（税関確認完了）／RED（現品確認）` 與 `A–H` 報到島全貌。
- **真實的樣子和來源**：
  - **金沢きもの花恋**（兼六元町 2-4，09:00–18:00）著裝與返却皆在同一棟金澤町家店舖（來源：https://www.kimono-karen.jp/access/ ）；從兼六元町／桂坂口前往東茶屋街實際步行約 **12～15 分鐘（約 950m）**，跨越的 **浅野川大橋** 為國登錄有形文化財之白色三連拱橋配復古路燈（來源：https://www.kanazawa-kankoukyoukai.or.jp/spot/detail_10003.html ）。
  - **關西機場 T1 4F 國際線出發大廳**位於航廈最高層（4F），透過玻璃帷幕向下俯瞰低處停機坪與空橋連接的客機機背與垂直尾翼；4F 保安檢查前之 **免税手続端末** 顯示 `GREEN：税関確認完了 → チェックイン・手荷物預けへ`（來源：https://www.kansai-airport.or.jp/tax-refund 、https://www.kansai-airport.or.jp/flight/route/t1_dep ）。
- **要改哪個檔案**：
  - `src/world/days/day4.js`（移除第二棟重複的町家模型，將 `d4_karen_kimono` 與 `d4_kimono_return` 整合於同一棟寬面金澤町家的左右雙暖簾入口：`受付・着付` 與 `返却口`，保持兩互動點站立點相距 `>= 3.5m` 互不干擾 `nearestInteractable`；為 `浅野川大橋` 補上淺灰白拱肋護欄與復古橋頭燈柱，路標更新為 `東茶屋街 → 浅野川大橋（徒歩約12分）`）
  - `src/world/days/day7.js`、`src/world/kixReturn.js`（將窗外停機坪柏油、標線燈與 `parkedAirliner()` 整體下移約 `7.5m`～`9m` 並微調距離，使玩家從 4F 帷幕窗俯瞰機身與高聳尾翼，同時補上空橋自航廈伸向機艙門的視覺連接；退稅導引牌補上 `免税手続端末｜GREEN：税関確認完了 → チェックインへ`）
- **驗收條件**：
  1. **Day 4 單一店面與互動分離檢查**：場景內名稱含 `花戀` 的町家主建築僅為 1 棟（或相連一體店面），在 `d4_karen_kimono` 站立點面向店面時 `nearestInteractable` 為 `d4_karen_kimono`，在 `d4_kimono_return` 站立點面向返却口時 `nearestInteractable` 為 `d4_kimono_return`；且 `world.test.mjs:118`（`10:30\n雙人總額.*12,345` 動態招牌）與 `round2-fixes.test.mjs:97`（兼六園松葉視線淨空）100% 通過。
  2. **Day 7 4F 俯瞰高差檢查**：`d7_kix_hall` 內 `airliner-exterior` 的世界 Y 座標顯著低於 4F 地板（例如機輪最低點 `y <= -6`、垂直尾翼頂端高於窗台視平線），截圖可清楚看出 4F 居高俯瞰停機坪的空間感。
- **對手機流暢度的影響**：
  - Day 4 少蓋一棟重複町家反而**減少約 120 個靜態網格零件**（並維持 `fuse()` 合併）；Day 7 下移停機坪與客機僅改變 `position.y` 常數，**0 新增幾何體、0 新增 Draw Call**，手機效能只增不減。

---

## 三、全案手機流暢度共同規範（實作必守）

第二輪所有場景修改必須同時滿足以下手機 WebGL 效能紅線：

1. **靜態幾何全面合批**：凡新增之手扶梯踏階、護欄、站房立面、拱橋欄杆與室內專櫃，必須透過 `fitout.js` 的 `kit()`／`bake()` 或 `world/index.js` 的自動 `batch()` 合併為 `InstancedMesh`／單一 `BufferGeometry`；單一活動 Zone 內可見 Draw Calls 控制在 **60 以下**（室內小區 30 以下）。
2. **禁止新增動態投影光源**：全場景僅使用 `world/index.js` 既有的單一 `DirectionalLight`（隨 `setZone` 移動陰影視錐）與 `HemisphereLight`；建築外牆與遠景一律標記 `castShadow = false`（或 `userData.unshaded = true`），室內燈具氣氛一律使用 `glow()` 自發光材質或烘焙頂點色，不新增會觸發多Pass陰影的 `SpotLight` / `PointLight`。
3. **重疊地板面 4 mm 間距鐵律**：任何鋪在地面上的導盲磚、色帶、地毯、陰影貼片或分區地坪，只要 X-Z 範圍有重疊，Y 座標差距必須 **`>= 0.004` 公尺（4 mm）**，防止手機 16/24-bit Depth Buffer 發生遠距 Z-fighting 閃爍。
4. **零資源洩漏**：所有自建 `BufferGeometry`、`Material`、`DataTexture`／`CanvasTexture` 必須掛入 `zone.group` 子樹（由 `disposeTree` 統一釋放），合併過的中間幾何體須當場 `.dispose()`，確保 `world.test.mjs` 的 `resources.size === 0` 測試在 7 天全部通過。

---

## 四、「不要改」清單（已校準正確、影響存檔或鎖定互動 ID 之保護區）

以下部分已經與真實現場校準完畢，或直接關係到玩家本機存檔、狀態機計分與回歸測試契約，**第二輪實作請勿修改**：

1. **所有既有互動點 `id`、任務目標 `id` 與踩雷 `id`（`src/game/campaign.js`、`src/game/pitfalls.js`、`src/ui/ritual.js`）**：
   - 七天全部既有 63 個 `d1_*` ～ `d7_*` 互動點 ID、`DAYS[1..7].objectives` ID、`NEEDS` 前置條件、`EXPIRES` 失效條件與 `PITFALLS` 扣分權重均不可改名或刪除，確保狀態機、儀式動畫 `ritualFor()` 與 S～C 級評分完全相容。
2. **本機存檔 Key 與待補齊資料結構（`src/game/pendingStore.js`、`src/main.js`）**：
   - `localStorage` 鍵名：`trip-game:pending:v1`、`trip-game:muted`、`trip-game:show-pending`、`trip-game:minimal`。
   - `IndexedDB` 資料庫與 Store 名稱：`trip-game-pending`（version `1`）及 `images`。
   - `PENDING_ITEMS` 五大鍵名（`takayamaHotel`、`kanazawaHotel`、`osakaBayHotel`、`kimonoTime`、`kimonoPrice`）與 `toWorldConfig()` 對 3D 動態招牌的即時連動介面。
3. **關西機場 T1 到達大廳 1F → 2F 連絡通路 → 關西空港站改札與 Blender 模型（`d1_kix_arrival`：`src/world/kansai.js`、`src/world/kansaiModel.js`、`src/world/realViews.js`、`src/assets/kansai/*`）**：
   - 1F 到達口 → 右側磚紅大牆手扶梯上 2F（`y = 5`）→ 空橋進車站 → **同側先經過紅色南海電鐵改札（`d1_wrong_train_trap`）、再往前到藍色 JR 西日本改札（`d1_haruka_gate`）**，以及 3 個「📷 看實景」觸發點（`kix_lobby`、`kix_station`、`kix_jr_gate`）與 `kansai.glb` 模型碰撞淨空，皆已完全符合官方構內圖並受 `world.test.mjs`、`kansaiModel.test.mjs` 保護。
4. **JR 大阪站 1F 西口 → 左手 KITTE 大阪 → 右手 JR 高架 → 正面過斑馬線至哈頓西梅田的空間方位（`d1_osaka_umeda`：`src/world/umeda.js`）**：
   - 西口、KITTE 大阪、JR 高架橋墩與ハートンホテル西梅田的左右／正面相對方位，以及四周街廓立面不投射陰影（`world.test.mjs:493`）均已正確，請勿變動建築方位（僅依第 7 項更新往 UNIQLO 路標文字即可）。
5. **白川鄉合掌聚落（`d3_shirakawago`）之出生點、邊界、5 個互動點座標、26 個碰撞盒與城山雪坡高度曲線（`src/world/days/day3.js`、`src/world/shirakawago.js`）**：
   - `tests/shirakawago.test.mjs` 已鎖定 `d3_shirakawago` 與 `b6ec0b2` 完全相同的 26 組碰撞盒座標、5 個互動點座標及 `6 * t^2 * (3 - 2t)` 雪坡曲線，`tests/round2-fixes.test.mjs` 亦鎖定 8 棟旋轉合掌造屋簷範圍與西側杉木邊界；**請勿移動 `d3_shirakawago` 內任何碰撞盒或互動點位置**。
6. **兼六園霞之池石橋拱高、唐崎松雪吊繩索與雙視線淨空（`d4_kanazawa` 庭園段：`src/world/days/day4.js`、`src/world/kanazawa.js`）**：
   - 石橋拱頂高度 `0.9m`、三棵松樹位置（`x = -9, 0, 9`）、松葉樹冠 `min.y > 2.15` 且不遮擋 `d4_kenrokuen_yukitsuri` 與 `d4_photo_spot` 望向唐崎松之視線射線（`round2-fixes.test.mjs:97`、`world.test.mjs:369`）已精確校準，請勿更動。
7. **飛驒之里夜間點燈（`d2_hidanosato`）外圍山脊／杉林淨空與 64 塊雪堤碰撞包覆，以及敦賀站轉乘大廳（`d5_tsuruga`）外牆視線淨空與藍黃分流方向**：
   - 飛驒之里山脊與雪堤受 `round2-fixes.test.mjs:76` 保護；敦賀站胡桃木拱梁大廳外牆淨空、藍帶（サンダーバード 33・34 番）與黃帶（東口・西口一般出口）分流及雷鳥號車門位置受 `round2-fixes.test.mjs:130` 與 `train-cabins.test.mjs` 保護，請保持原結構不動。
8. **時刻表與票價核心數值（`SPEC.md` 既有基準）**：
   - HARUKA 每小時 `:16`／`:46` 發車（47 分鐘抵大阪）、09:39 特急ひだ 5 號（12:14 抵高山）、飛驒之里 19:50 末班免費接駁、09:50 高山往白川鄉／15:55 白川鄉往金澤巴士、15:19 北陸新幹線至敦賀轉雷鳥號（18:09 抵大阪、ICOCA 扣款 `¥2,310`）、19:55 關西返桃園班機等核心數值均維持不變。
