// 踩雷點資料：title 給摘要卡，tip 是真實行程要帶走的提醒。
// severity：critical 會影響整趟；major 會打亂當天；minor 小損失；reminder 行前待辦。
export const SEVERITY_POINTS = { critical: 15, major: 9, minor: 4, reminder: 2 }
export const SEVERITY_LABEL = { critical: '重大', major: '嚴重', minor: '輕微', reminder: '待辦提醒' }

export const PITFALLS = {
  d1_powerbank_checked: {
    day: 1, severity: 'minor', title: '行動電源放進託運行李',
    tip: '行動電源只能隨身攜帶。出門前就從大行李拿出來，每人最多 2 個，機上不要使用；細節以航空公司規定為準。'
  },
  d1_vjw_unprepared: {
    day: 1, severity: 'minor', title: '入境前沒填好 Visit Japan Web',
    tip: '出發前兩人各自填好入境與海關資料，把 QR code 截圖存在手機，沒有網路也能出示。'
  },
  d1_wrong_train: {
    day: 1, severity: 'major', title: '在關西機場搭成往難波的南海電鐵',
    tip: '哈頓西梅田在大阪站旁。從航廈走進車站會先看到紅色的南海改札，那是往難波、不到梅田；再往前走，藍色看板才是「JR」，搭「特急 HARUKA（はるか）」。'
  },
  d1_shopping_with_luggage: {
    day: 1, severity: 'minor', title: '拖著大行李逛梅田',
    tip: '先到哈頓西梅田 Check-in 放行李再出門採買，體力差很多。'
  },
  missing_winter_gear: {
    day: 1, severity: 'major', title: '防寒四件沒買齊就進雪國',
    tip: '發熱衣、毛帽、手套圍巾、羊毛襪要在 1/8 晚上買齊；隔天一早就往高山，路上沒有時間補買。UNIQLO 21:00 打烊，要留時間結帳。'
  },
  d2_late_ajikura: {
    day: 2, severity: 'major', title: '味藏天國整理券太晚領',
    tip: '16:15–16:35 之間到店門口，趕上 16:30 發券。老街設個 16:10 的手機鬧鐘。'
  },
  d2_missed_lightup: {
    day: 2, severity: 'major', title: '錯過飛驒之里點燈入場',
    tip: '點燈是 17:30–20:30。晚餐拖太久就先去看點燈，回來再補吃。'
  },
  d2_night_bus: {
    day: 2, severity: 'major', title: '錯過 19:50 免費夜間接駁車',
    tip: '免費夜間接駁車末班 19:50，錯過就搭計程車。離開前先請櫃台叫車，或存好當地計程車行的電話。'
  },
  d3_missed_0950: {
    day: 3, severity: 'critical', title: '朝市逛過頭，錯過 09:50 巴士',
    tip: '朝市只排快逛，09:35 前回到濃飛巴士中心。後面的展望台與 15:55 巴士都靠這一班。'
  },
  d3_direct_kanazawa: {
    day: 3, severity: 'major', title: '排到直達金澤、不停白川鄉的班次',
    tip: '上車前確認站牌與車頭都寫「白川郷」，時間是 09:50，並把車票給司機看一次。'
  },
  d3_luggage_on_slope: {
    day: 3, severity: 'major', title: '拖著行李箱爬展望台雪坡',
    tip: '10:40 下車第一件事就是寄行李。寄物櫃滿了就問巴士總站的手荷物預かり所（08:00–17:00）。'
  },
  d3_missed_1555: {
    day: 3, severity: 'critical', title: '太晚回站，趕不上 15:55 往金澤巴士',
    tip: '15:30 開始往回走，15:45 前領好行李到月台。這班是預約制，錯過不保證有下一班的位子。'
  },
  d4_kimono_unconfirmed: {
    day: 4, severity: 'reminder', title: '花戀和服的時段或金額還沒拍板',
    tip: '出發前向店家確認 09:00 或 10:30，以及含攝影的雙人總額，再填進待補齊任務卡。'
  },
  d4_innerwear_exposed: {
    day: 4, severity: 'minor', title: '高領發熱衣從和服領口露出來',
    tip: '1/11 穿大圓領或 V 領發熱衣，照片才不會露出內搭。'
  },
  d4_thin_shoes: {
    day: 4, severity: 'major', title: '雪地穿薄底草履',
    tip: '請店家換防滑草履加厚足袋，兼六園的石板與拱橋結冰時很滑。'
  },
  d4_late_return: {
    day: 4, severity: 'minor', title: '超過和服歸還時間',
    tip: '著裝時就問清楚最晚歸還時間，並預留從兼六園走回店裡的時間。遊戲以 17:00 模擬。'
  },
  d5_icoca_short: {
    day: 5, severity: 'major', title: 'ICOCA 餘額不足 ¥2,310 被閘門擋下',
    tip: '兩張卡都要各自有 ¥2,310 以上。提早在金澤站的儲值機各加一次，大阪出站才扣敦賀至大阪的運賃，餘額不足需在改札內精算機補儲值。'
  },
  d5_wrong_exit: {
    day: 5, severity: 'major', title: '在敦賀走到一般出口',
    tip: '敦賀下新幹線後跟著「在來線特急・サンダーバード」走轉乘改札，不要走東口或西口出站。'
  },
  d6_kaiyukan_closed: {
    day: 6, severity: 'major', title: '休館日跑去海遊館',
    tip: '2027/1/13–1/14 海遊館年度設施點檢連休兩天，改排購物。'
  },
  d6_mixed_checkout: {
    day: 6, severity: 'major', title: '消耗品和衣服混在同一筆結帳',
    tip: '還是分兩筆結，收據、分裝和海關查驗都清楚。注意：2026/11/1 起日本免稅改成先付含稅價、出境經海關確認後才退稅，密封袋規定已取消，若在日本用掉消耗品，同張收據整筆都不能退。以店家當天說明為準。'
  },
  d6_coupons_unused: {
    day: 6, severity: 'minor', title: '優惠券沒用完就結帳',
    tip: '梅田券、藥妝券、電器券先截圖放同一個相簿，結帳前一次拿出來；有些券不能和免稅並用，先問店員。'
  },
  d7_baggage_before_customs: {
    day: 7, severity: 'critical', title: '行李先託運，才去刷海關退稅機台',
    tip: '順序是「海關機台 → 託運 → 安檢」。2026/11/1 起改成退稅制，沒完成海關確認就拿不到退稅；機台判定要查驗時，商品必須還在手上。'
  }
}
