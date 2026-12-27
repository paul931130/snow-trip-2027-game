// 「看實景」的對照資料。照片只放連結、不放進遊戲：畫面裡有路人，授權也要求標示作者。
const commons = (file, label, note) => ({ label, note: `${note}（Wikimedia Commons，CC BY-SA）`, url: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file) })
// Google 地圖網址格式：https://developers.google.com/maps/documentation/urls/get-started
const maps = (query, label) => ({ label, note: '看地點照片；有街景的位置可從地圖切換', url: 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(query) })
const JR_PLAN = { label: 'JR 西日本 關西空港站構內圖', note: '官方平面圖 PDF，2025 年 3 月 15 日版', url: 'https://eki.jr-odekake.net/premises/0622602_8f02dfc2-8d5c-4f53-ab76-4a33728b7ca6.pdf' }
const TKDOWS = 'JP_日本_Japan_大阪_Osaka_關西國際_Kansai_International_Airport_機鐵站_railway_station_June_2026_N13P_'

// at 是區域座標 [x, z]
export const KANSAI_VIEWS = [
  {
    id: 'kix_lobby', at: [9, 0], radius: 11, short: '到達大廳 1F', title: '到達大廳 1F：車站在 2F',
    cues: ['到達大廳在 1F，JR 和南海的改札都在 2F，要先往上走。', '找磚紅色大牆旁的手扶梯，跟著「鉄道 Railways」指標。', '從這裡看不到月台，沒看到電車是正常的。'],
    links: [
      commons('KIX_Level_1_Arrival_Lobby_Atrium_2025.JPG', '到達大廳俯瞰', '2025 年，Fotointheworld 攝'),
      commons('Kansai_International_Airport_Escalator_01.JPG', '磚紅牆旁的手扶梯', '2008 年，Hide-sp 攝，較舊'),
      maps('関西国際空港 第1ターミナル', 'Google 地圖：關西機場第一航廈')]
  },
  {
    id: 'kix_station', at: [0, -33], radius: 8, short: '車站入口', title: '進車站：先看到的紅色不是我們的',
    cues: ['從航廈走進車站，改札都在右手邊。', '先經過紅色「NANKAI 南海」，那是往難波。', '不要停，沿著同一條看板再往前，變成藍色才是 JR。'],
    links: [
      commons('Kansai_Airport_Station_Entrance_2018_08_02.jpg', '紅色南海在前、藍色 JR 在後', '2018 年，SH6188 攝'),
      commons('Kansai_Airport_Station_concourse_JR_West_and_Nankai_2026_06_21_dllu.jpg', '從 JR 側回看航廈', '2026 年 6 月，dllu 攝'),
      JR_PLAN,
      maps('関西空港駅', 'Google 地圖：關西空港站')]
  },
  {
    id: 'kix_jr_gate', at: [2, -56], radius: 8.5, short: 'JR 改札', title: 'JR 改札：認藍色和 JR 線のりば',
    cues: ['看板是藍色，寫「JR線のりば」「京都・新大阪・大阪」。', '入口有 A、B 兩個 GATE，都是 JR。', '還沒有車票就先到對面：綠色是 JR 售票機和みどりの窓口。', 'HARUKA 在 1F 的 4 號月台，過了改札再往下。'],
    links: [
      commons(TKDOWS + '11.jpg', 'JR 改札 GATE B 正面', '2026 年 6 月，TKdows 攝'),
      commons(TKDOWS + '09.jpg', '對面的南海與 JR 售票處', '2026 年 6 月，TKdows 攝'),
      JR_PLAN,
      maps('関西空港駅 JR', 'Google 地圖：JR 關西空港站')]
  }
]
