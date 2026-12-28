# 關西機場 T1 到達大廳 → JR 改札：擬真試作

先只做這一段（`d1_kix_arrival`），看過覺得夠像，再決定要不要套用到其他天。

## 要解決的問題
舊版一出到達大廳就在月台旁，地板白得像雪地，牆面和椅子是單色，人物是大頭娃娃比例。

## 路線與依據

| 段落 | 場景 | 依據 |
|---|---|---|
| 到達大廳 1F | 磚紅大板牆、桁架天窗、藍色空調塔、黃色燈頭、淺灰拋光磚與導盲帶 | [2025 年照片](https://commons.wikimedia.org/wiki/File:KIX_Level_1_Arrival_Lobby_Atrium_2025.JPG)、[2018 年照片](https://commons.wikimedia.org/wiki/File:KIX_T1_Arrival.jpg) |
| 手扶梯 1F → 2F | 磚紅牆旁並排兩座，實際走上去 | [2008 年照片](https://commons.wikimedia.org/wiki/File:Kansai_International_Airport_Escalator_01.JPG)（較舊） |
| 2F 連絡通路 | 玻璃側牆的通道 | [機場 FAQ：車站與 T1 2F 直結](https://www.kansai-airport.or.jp/faq/101)（只讀到搜尋摘要）；外觀沒有照片，屬推測 |
| 關西空港站 2F | 改札都在右側，先南海（紅）、後 JR（藍，GATE A／B）；售票處在左側；月台在 1F | [JR 構內圖 2025-03-15](https://eki.jr-odekake.net/premises/0622602_8f02dfc2-8d5c-4f53-ab76-4a33728b7ca6.pdf)、[南海構內圖 2019-03-29](https://www.nankai.co.jp/sites/default/files/imce/pdf/library/traffic/jikoku/pdf/kansaiairport/kansaiairport_190329.pdf)、[2026 年 6 月照片](https://commons.wikimedia.org/wiki/Category:2026_at_Kansai-Airport_Station) |
| HARUKA 月台 | 改札內指標寫 3・4，往 1F | [JR のりば案内](https://eki.jr-odekake.net/premises?id=0622602)：はるか 4番のりば |

## 未能確認
- 平面圖沒有標尺寸：樓高、寬度與步行距離是目測，並縮短成約 70 公尺。
- 到達口與手扶梯的左右位置、便利商店和案內櫃檯的位置、連絡通路外觀、T1 內指標的實際字樣。機場官網拒絕自動讀取，樓層圖沒看到。
- 2027/1/8 當天的看板與施工狀況。
- Google 地圖各點有沒有室內街景。

## 做法
- 場景在 `src/world/kansai.js`；人物在 `src/world/people.js`（約 7.5 頭身）。
- 旅伴只在標記 `realistic` 的區域換成真人比例；`light` 也只影響這一區。Day 2–7 不變。
- 「看實景」（`V` 或按鈕）只在三個容易迷路的點出現，資料在 `src/world/realViews.js`。只放連結，按了才開新分頁；照片裡有路人，所以不收進遊戲。
- 任務、時間和計分不變；搭南海的踩雷點改在紅色改札，HARUKA 改在 JR GATE B。

## 第二版模型（2026-12-27）
- 設備移到 `src/world/kansaiProps.js`：改札機、售票機、路燈、空調塔、手推車、候機椅、資訊牆、商店、數位看板、圍欄。同材質的零件合併成一個 mesh。
- 地板倒影是程式畫的環境貼圖，不是即時鏡面；接觸陰影是半透明漸層面。
- GATE A／B 改成嵌在弧形燈箱下緣；菱形天窗有折面、白色中脊和人字肋。
- 大廳攤位、布旗、花台與改札內的樓梯口護欄、燈箱：照片看得到這類物件，確切位置與數量未能確認。
- 售票處依 2026 年 6 月照片（N13P_09）加上螢幕列、時鐘、高窗與紅色圍欄；螢幕只有色塊。盡頭玻璃門、寄物櫃檯與到達口門後通道的外觀未能確認。
- 商店內部、資訊牆的夜景與路線圖、數位看板畫面是示意圖，不是現場內容。
- 這一區的燈光設定在 `day1.js` 的 `light`。

## 第三版模型：Blender（2026-12-28）
- 用 Blender 5.3.1 重建整段場景並預先烘好光影，建模程式在 `tools/kansai/`，成品在 `src/assets/kansai/`。
- 依 [2025 年大廳照片](https://commons.wikimedia.org/wiki/File:KIX_Level_1_Arrival_Lobby_Atrium_2025.JPG)補上斜向大樓梯、左側灰色樓板層、白色鋼桁架與百葉天窗、白底展售台、黃色燈頭、藍色立柱；Lawson 有真的店內空間。
- 依 2026 年 6 月照片（N13P_09、N13P_11）重做售票牆（上排燈箱、紅藍橫條、斜螢幕、售票機）與 GATE B（機身、翼門、QR 地貼、綠色售票機）；依 [2026 年 dllu 照片](https://commons.wikimedia.org/wiki/File:Kansai_Airport_Station_concourse_JR_West_and_Nankai_2026_06_21_dllu.jpg)重做折面天窗；依 [2018 年照片](https://commons.wikimedia.org/wiki/File:Kansai_Airport_Station_Entrance_2018_08_02.jpg)重做弧形看板。
- 抵達時間是 18:35，天窗和窗外改成夜色；照片裡的天窗是白天。
- 地板倒影是把模型上下翻一份放在半透明地板下，所以倒影裡沒有路人。
- 模型還在下載或載入失敗時，顯示第二版的程式場景；路線、碰撞和互動點相同。
- 仍是示意或未能確認：海報與廣告（原創示意畫）、螢幕內容、攤位與店面的數量和位置、連絡通路外觀、改札內樓梯口的樣子、盡頭玻璃門與寄物櫃檯、斜向大樓梯和手扶梯的相對位置。大廳手扶梯的方向沿用原本路線，和照片的視角相反。

### 第二輪（2026-12-28）
- 車站牆面改成灰色金屬板、天花改成深灰平板加圓形筒燈，依 [2026 年 6 月售票處照片 N13P_09](https://commons.wikimedia.org/wiki/Category:2026_at_Kansai-Airport_Station)。閘門側的天花在 [2018 年](https://commons.wikimedia.org/wiki/File:Kansai_Airport_Station_Entrance_2018_08_02.jpg)和 [2026 年 dllu 照片](https://commons.wikimedia.org/wiki/File:Kansai_Airport_Station_concourse_JR_West_and_Nankai_2026_06_21_dllu.jpg)也是同一種深灰，近看有很細的橫紋，所以平板上留了極淡的細紋。
- 售票處補三面黃底立牌、紅色圍欄、立牌、白色櫃台、側門與告示；地上補橫過深色帶的導盲磚。
- GATE B 補欄杆前的兩台綠色售票機、告示、運行情報螢幕、白板、電梯吊牌和落地海報架。內容都是原創示意，螢幕不是即時資料。
- 大廳往左補玻璃電梯塔、橫跨走道的指標、燈箱和旗子，都在可走範圍外；指標上的文字和位置是示意。
- 路人加多：走動的和路線旁的人放在 `TRAVELLERS`，遠處站著的放在 `CROWDS`，每一群合併成一次繪製（`src/world/crowd.js`）。

## 驗收條件
1. 用玩家的碰撞規則，從到達口經手扶梯走到 JR 改札；不能從 1F 跨上 2F，也不會從平台掉下去。
2. 從航廈走來先經過南海，再到 JR，兩者同側。
3. 看實景的三個點都走得到，離開範圍按鈕消失；沒按之前沒有外部請求。
4. 離開這一區後，燈光和旅伴恢復原樣。
5. Day 1 最佳路線仍是 S、100 分、20:36 結束。
