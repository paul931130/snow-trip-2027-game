// 7 日行程狀態機：不碰 DOM、不用亂數與系統時間，同樣的操作一定得到同樣的結果。
// 店內消費、候補班次與體力數值都是遊戲模擬值；行程表上的時刻與 ICOCA ¥2,310 依 SPEC.md。
import { PITFALLS, SEVERITY_POINTS } from './pitfalls.js'
import { defaultPending, displayValue, isResolved, kimonoSlot, listItems, mergePending } from './pendingStore.js'

export const ICOCA_FARE = 2310
export const ICOCA_DEFAULT = 1200
const ICOCA_LIMIT = 20000
const TOP_UPS = [500, 1000, 2000, 3000]
const SKIP_POINTS = 3
const START_YEN = 100000
const GEAR_KEYS = ['thermal', 'beanie', 'scarfGloves', 'socks']

const AIRPORT = ['d1_tpe_checkin', 'd1_tpe_security', 'd1_tpe_gate_scan', 'd1_board_plane', 'd1_kix_immigration', 'd1_kix_baggage', 'd1_kix_customs']
const GEAR_STOPS = ['d1_gear_thermal', 'd1_gear_beanie', 'd1_gear_scarf_gloves', 'd1_gear_socks']
const GEAR_TIME = 10
const UNIQLO_CLOSE = 21 * 60
const LAST_SHUTTLE = '19:50'
const HARUKA_MINUTES = [16, 46]

export const REALITY_CHECKS = {
  1: ['起飛前 2–3 小時到桃園機場，行動電源放隨身行李；報到櫃檯和登機門以當日看板為準。出發前填好 Visit Japan Web 並截圖 QR code。',
    'HARUKA 每小時 :16、:46 發車，約 47 分鐘到大阪站 B2 梅北地下月台 24 番線，走改札內通道往 1F 西口，經 KITTE 步行約 3 分鐘到哈頓。', '梅田 UNIQLO 預計 21:00 打烊，先放行李再集中採買，當天確認分店時間。'],
  2: ['新大阪搭新幹線到名古屋，轉 09:39 ひだ 5 號，岐阜換向後往高山。', '味藏天國預留 16:30 到店看 EPARK 發券情況，飛驒之里冬季點燈 2027/1/9 開始，免費夜間接駁車末班 19:50 回高山站西口，提早排隊，客滿或錯過就搭計程車。'],
  3: ['09:50 往白川鄉、15:55 往金澤都先訂位，寄物櫃滿可問手荷物預かり所。', '冬季先確認步道開放狀態，優先搭和田家旁接駁小巴（成人單程 ¥300，現金），注意午休與停駛公告。'],
  4: ['2027/1/11 是成人の日，為和服著裝和攝影預留排隊時間。', '花戀兼六元町到兼六園桂坂口步行約 3 分鐘，先拍雪吊，再過淺野川大橋逛東茶屋街。'],
  5: ['在金澤刷綁定新幹線 eチケット 的 ICOCA，敦賀從 3F 下到 2F 乘換改札，再下 1F 搭雷鳥。', '本行程另付敦賀至大阪普通運賃，大阪出站每張卡預留 ¥2,310，不足先到精算機加值。'],
  6: ['海遊館 2027/1/13–1/14 年度設施點檢連休兩天。', '2026/11/1 起採リファンド方式，店內付含稅價，無需密封袋。同筆有商品未帶出境，整筆無法退稅，消耗品和衣服分開結帳。'],
  7: ['託運前帶護照與退稅商品到海關機台，綠燈免驗，紅燈出示實物。', '完成海關手續後再託運、安檢與出境，登機門以當日航班看板為準。']
}

export const DAYS = [null,
  { date: '1/8（五）', city: '桃園 → 大阪', title: '桃園出發、抵達關西＆梅田防寒採買', start: '12:00', temperature: 6, weather: '晴',
    objectives: [['d1_tpe_checkin', '桃園機場報到、託運行李'], ['d1_tpe_security', '搭手扶梯到 3 樓，通過安檢與證照查驗'],
      ['d1_tpe_gate_scan', '登機門掃描登機證'], ['d1_board_plane', '走空橋進 L2 艙門，入座 14A'], ['d1_kix_immigration', '關西機場入境審查'],
      ['d1_kix_baggage', '領取託運行李'], ['d1_kix_customs', '通過海關，前往到達大廳'],
      ['d1_haruka_gate', '過 JR 改札下 4 番線月台'], ['d1_haruka_board', '搭 JR 特急 HARUKA 往大阪'],
      ['d1_osaka_umekita_exit', '搭手扶梯，走改札內通道從 1F 西口出站'], ['d1_hotel_hearton', '哈頓西梅田入住、放行李'],
      ['d1_gear_thermal', '買發熱衣'], ['d1_gear_beanie', '買毛帽'], ['d1_gear_scarf_gloves', '買手套圍巾'],
      ['d1_gear_socks', '買羊毛襪'], ['d1_sleep_finish', '回房休息']] },
  { date: '1/9（六）', city: '高山', title: '味藏天國整理券＆飛驒之里點燈', start: '08:00', temperature: -2, weather: '雪',
    objectives: [['d2_hida_arrival', '12:14 抵達高山'], ['d2_takayama_hotel', '高山住宿寄放行李'],
      ['d2_sanmachi_stroll', '逛三町古街'], ['d2_ajikura_ticket', '16:30 領味藏天國整理券'],
      ['d2_hidanosato_lightup', '飛驒之里點燈（17:30–20:30）'], ['d2_taxi_return', '19:50 免費夜間接駁車回高山，計程車備案']] },
  { date: '1/10（日）', city: '白川鄉 → 金澤', title: '朝市、展望台與 15:55 巴士', start: '08:30', temperature: -4, weather: '雪',
    objectives: [['d3_miyagawa_market', '宮川朝市快速逛'], ['d3_bus_to_shirakawa', '搭 09:50 巴士往白川鄉'],
      ['d3_coin_locker', '先寄放行李'], ['d3_observatory_view', '上城山展望台'], ['d3_gassho_village', '逛合掌村'],
      ['d3_bus_to_kanazawa', '領行李，搭 15:55 巴士往金澤']] },
  { date: '1/11（一）', city: '金澤', title: '花戀和服、東茶屋街與兼六園雪吊', start: '08:30', temperature: 1, weather: '小雪',
    objectives: [['d4_karen_kimono', '花戀和服著裝'],
      ['d4_kenrokuen_yukitsuri', '看兼六園雪吊'], ['d4_photo_spot', '拍雙人照'], ['d4_higashi_chaya', '逛東茶屋街'], ['d4_kimono_return', '歸還和服']] },
  { date: '1/12（二）', city: '金澤 → 大阪', title: '近江町早午餐與敦賀轉乘', start: '10:00', temperature: 4, weather: '陰',
    objectives: [['d5_omicho_brunch', '近江町市場早午餐'], ['d5_icoca_charger', '兩張 ICOCA 都儲到 ¥2,310 以上'],
      ['d5_shinkansen_gate', '通過金澤站新幹線改札'], ['d5_shinkansen_train', '搭手扶梯上月台，登上 15:19 はくたか563号'],
      ['d5_tsuruga_thunderbird', '通過敦賀站轉乘改札'], ['d5_thunderbird_train', '搭雷鳥號，18:09 抵大阪'], ['d5_osaka_exit_gate', '大阪出站刷 ICOCA 扣 ¥2,310']] },
  { date: '1/13（三）', city: '大阪', title: '優惠券與分開結帳', start: '10:30', temperature: 7, weather: '晴',
    objectives: [['d6_coupon_counter', '領齊優惠券'], ['d6_pick_consumables', '挑選消耗品'], ['d6_pick_clothes', '挑選衣服'],
      ['d6_taxfree_register', '分開結帳並套用優惠券']] },
  { date: '1/14（四）', city: '關西機場 → 桃園', title: '託運前先刷海關退稅機台', start: '16:30', temperature: 8, weather: '晴',
    objectives: [['d7_customs_kiosk', '海關機台刷兩人護照'], ['d7_baggage_drop', '託運行李、領登機證'],
      ['d7_security_boarding', '通過安檢與出境審查'], ['d7_kix_gate_scan', 'Gate 22 掃描登機證'], ['d7_return_flight', '登機入座 14A，搭 19:55 班機']] }
].map((d, i) => d && { day: i, ...d, objectives: d.objectives.map(([id, label]) => ({ id, label })) })

// 前置條件：全部完成（或已錯過）才會觸發互動點。
const NEEDS = {
  d1_tpe_security: [['d1_tpe_checkin'], '還沒報到、託運行李，先去報到櫃檯。'],
  d1_tpe_gate_scan: [['d1_tpe_security'], '先通過安檢與證照查驗，才能前往登機門。'],
  d1_board_plane: [['d1_tpe_gate_scan'], '進空橋前先在登機門櫃檯掃描登機證。'],
  d1_kix_immigration: [['d1_board_plane'], '先搭機抵達關西機場。'],
  d1_kix_baggage: [['d1_kix_immigration'], '先完成入境審查，才能去領行李。'],
  d1_kix_customs: [['d1_kix_baggage'], '行李還在轉盤上，領完再過海關。'],
  d1_wrong_train_trap: [['d1_kix_customs'], '先完成入境手續，才會走到車站。'],
  d1_haruka_board: [['d1_haruka_gate'], '先過 JR 藍色改札，下到 4 番線月台。'],
  d1_haruka_gate: [['d1_kix_customs'], '先完成入境手續，才會走到車站。'],
  d3_shuttle_bus: [['d3_bus_to_shirakawa'], '先搭巴士到白川鄉。'],
  d5_shinkansen_train: [['d5_shinkansen_gate'], '先通過金澤站新幹線改札。'],
  d5_thunderbird_train: [['d5_tsuruga_thunderbird'], '先通過敦賀站轉乘改札。'],
  d5_osaka_exit_gate: [['d5_thunderbird_train'], '先在敦賀轉乘雷鳥。'],
  d7_kix_gate_scan: [['d7_security_boarding'], '請先通過安檢與出境審查。'],
  d7_return_flight: [['d7_kix_gate_scan'], '進空橋前先在 Gate 22 掃描登機證。'],
  d1_osaka_umekita_exit: [['d1_haruka_board'], '先搭 HARUKA 到大阪站。'],
  d1_leave_room: [['d1_hotel_hearton'], '先到哈頓西梅田辦理入住。'],
  d1_hotel_hearton: [['d1_osaka_umekita_exit'], '先從大阪站西口出站。'],
  d1_go_uniqlo_street: [['d1_osaka_umekita_exit'], '先從大阪站西口出站。'],
  d1_return_hotel: [['d1_osaka_umekita_exit'], '先從大阪站西口出站。'],
  d1_gear_thermal: [['d1_osaka_umekita_exit'], '先從大阪站西口出站。'],
  d1_gear_beanie: [['d1_osaka_umekita_exit'], '先從大阪站西口出站。'],
  d1_gear_scarf_gloves: [['d1_osaka_umekita_exit'], '先從大阪站西口出站。'],
  d1_gear_socks: [['d1_osaka_umekita_exit'], '先從大阪站西口出站。'],
  d1_sleep_finish: [['d1_haruka_board', 'd1_hotel_hearton'], '先到哈頓西梅田辦理入住，才有房間可以休息。'],
  d2_takayama_hotel: [['d2_hida_arrival'], '先在高山站下車。'],
  d2_sanmachi_stroll: [['d2_hida_arrival'], '先在高山站下車。'],
  d2_ajikura_ticket: [['d2_sanmachi_stroll'], '16:30 才開始發整理券，先去三町古街逛逛。'],
  d2_hidanosato_lightup: [['d2_ajikura_ticket'], '點燈 17:30 才開始，先處理味藏天國的晚餐。'],
  d2_night_bus_trap: [['d2_hidanosato_lightup'], '這裡是回程的巴士站牌。先去看點燈，回程方式晚點再決定。'],
  d2_taxi_return: [['d2_hidanosato_lightup'], '還沒看飛驒之里點燈，先別急著回去。'],
  d3_coin_locker: [['d3_bus_to_shirakawa'], '寄物櫃在白川鄉，先搭巴士過去。'],
  d3_observatory_view: [['d3_bus_to_shirakawa'], '展望台在白川鄉，先搭巴士過去。'],
  d3_gassho_village: [['d3_observatory_view'], '趁體力還好先上展望台，再回來慢慢逛合掌村。'],
  d3_bus_to_kanazawa: [['d3_gassho_village'], '往金澤的巴士是 15:55，先把展望台和合掌村逛完。'],
  d4_higashi_chaya: [['d4_karen_kimono'], '先到花戀換好和服，再去東茶屋街。'],
  d4_kenrokuen_yukitsuri: [['d4_karen_kimono'], '先到花戀換好和服，再去兼六園。'],
  d4_photo_spot: [['d4_karen_kimono', 'd4_kenrokuen_yukitsuri'], '先換好和服、看過雪吊，再來找拍照角度。'],
  d4_kimono_return: [['d4_karen_kimono', 'd4_higashi_chaya', 'd4_kenrokuen_yukitsuri', 'd4_photo_spot'],
    '歸還前先確認：東茶屋街、兼六園雪吊和雙人照都完成了嗎？'],
  d5_tsuruga_wrong_exit: [['d5_shinkansen_train'], '先從金澤刷進新幹線改札，搭到敦賀。'],
  d5_tsuruga_thunderbird: [['d5_shinkansen_train'], '先從金澤刷進新幹線改札，搭到敦賀。'],
  d6_taxfree_register: [['d6_pick_consumables', 'd6_pick_clothes'], '消耗品和衣服都挑好，再來結帳。'],
  d7_security_boarding: [['d7_baggage_drop'], '還沒託運行李、領登機證，不能進安檢。']
}
// 陷阱過了這個階段就不再有意義。
const EXPIRES = { d1_skip_airport: 'd1_kix_customs', d3_shuttle_bus: 'd3_observatory_view', d5_icoca_charger: 'd5_shinkansen_gate', d5_tsuruga_wrong_exit: 'd5_tsuruga_thunderbird', d1_wrong_train_trap: 'd1_haruka_gate', d3_direct_kanazawa_trap: 'd3_bus_to_shirakawa' }
const REPEATABLE = new Set(['d1_leave_room', 'd1_go_uniqlo_street', 'd1_return_hotel',
  'd3_coin_locker', 'd5_walk_to_station', 'd5_icoca_charger', 'd6_kaiyukan_notice', 'd6_metro_ride'])

const minutes = text => Number(text.slice(0, 2)) * 60 + Number(text.slice(3))
const clockText = value => {
  const n = ((value % 1440) + 1440) % 1440
  return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0')
}
const money = n => '¥' + n.toLocaleString('en-US')
const clamp = (v, max) => Math.max(0, Math.min(max, v))
const total = list => list.reduce((sum, n) => sum + n, 0)
// 只要踩到「重大」等級，最高就是 B。
const grade = (score, critical) => {
  if (score >= 85 && !critical) return score >= 98 ? 'S' : 'A'
  return score >= 65 ? 'B' : 'C'
}

function gearSet(base, override) {
  const gear = Object.fromEntries(GEAR_KEYS.map(k => [k, base]))
  if (typeof override === 'boolean') for (const k of GEAR_KEYS) gear[k] = override
  else for (const k of GEAR_KEYS) if (override && k in override) gear[k] = !!override[k]
  return gear
}

/**
 * options:
 *   pendingStore  createPendingStore() 的結果；修改會即時反映。
 *   pendingConfig 沒有 store 時的待補齊資料（patch 或 toWorldConfig 形狀）。
 *   day           指定時直接進入該日的單日排練；省略則從 Day 1 連續闖關。
 *   initial       起始值覆寫 { winterGear, icocaBalance, yen, stamina, warmth }
 */
export function createCampaign({ pendingStore = null, pendingConfig = {}, day, mutePendingReminders = false, initial = {} } = {}) {
  let localPending = mergePending(defaultPending(), pendingConfig)
  let s
  let checkpoint // 當天開始前的狀態，供「重玩本關」還原
  const pending = () => pendingStore ? pendingStore.get() : localPending
  const hotel = key => mutePendingReminders && !isResolved(pending(), key) ? '住宿處' : displayValue(pending(), key)

  // ---------- 狀態工具 ----------
  const did = id => s.done.includes(id)
  const skipped = id => s.skipped.includes(id)
  const passed = id => did(id) || s.missed.includes(id)
  const complete = id => { if (!did(id)) s.done.push(id) }
  const skip = id => { if (!did(id) && !s.missed.includes(id) && !skipped(id)) s.skipped.push(id) }
  const missingGear = () => GEAR_KEYS.filter(k => !s.winterGear[k]).length
  const warmthMax = () => 100 - 10 * missingGear()
  const snowy = () => s.day >= 2 && s.day <= 4
  const record = id => {
    if (!s.pitfalls.some(p => p.id === id)) s.pitfalls.push({ id, day: s.day, clock: clockText(s.clock) })
  }
  const until = time => { s.clock = Math.max(s.clock, minutes(time)) }

  /** 花時間的行動：推進時鐘、增減體力與保暖；雪國裝備不足會額外流失。 */
  function step(duration, stamina = 0, warmth = 0) {
    s.touched = true
    s.clock += duration
    if (snowy()) {
      const missing = missingGear()
      stamina -= 2 * missing
      warmth -= 2 + 4 * missing
      s.cold = missing > 0
    }
    s.stamina = clamp(s.stamina + stamina, 100)
    s.warmth = clamp(s.warmth + warmth, warmthMax())
  }
  /** 先付現金，不足的部分刷卡。 */
  function pay(amount) {
    const cash = Math.min(s.yen, amount)
    s.yen -= cash
    s.cardSpent += amount - cash
  }
  /** Day 4 還沒開始行動時，起點時間跟著待補齊卡的和服時段走（提前 30 分鐘）。 */
  function sync() {
    if (s.day !== 4 || s.touched) return
    const slot = kimonoSlot(pending())
    s.clock = s.dayStart = slot ? Math.max(0, minutes(slot) - 30) : minutes(DAYS[4].start)
  }

  // ---------- 回傳格式 ----------
  const outcome = (type, title, message, companionSay, sound, visualUpdates = {}, extra = {}) =>
    ({ type, title, message, companionSay, sound, visualUpdates, modalSpec: null, ...extra })
  const toast = (...args) => outcome('toast', ...args)
  const refuse = message => toast('現在還不行', message, '', 'error', {}, { error: true })
  const info = (title, message, say = '') => toast(title, message, say, 'click')
  const marked = (id, more) => ({ [id]: { completed: true, ...more } })
  function modal(modalSpec, message, say, sound = 'click', extra = {}) {
    s.modal = modalSpec
    return outcome('modal', modalSpec.title, message, say, sound, {}, { ...extra, modalSpec: structuredClone(modalSpec) })
  }
  /** 單選 modal：每個 action 都是一個送出按鈕。 */
  const choices = (id, title, options) => ({
    id, title, fields: [],
    actions: options.map(([value, label, hint = '']) => ({ value, label, hint }))
  })
  function fall(id, message, say, sound = 'warning', visualUpdates = {}, extra = {}) {
    record(id)
    const { title, severity, tip } = PITFALLS[id]
    return toast(title, message, say, sound, visualUpdates, { pitfall: id, severity, tip, ...extra })
  }

  // ---------- 結算 ----------
  const describe = p => ({ ...p, title: PITFALLS[p.id].title, tip: PITFALLS[p.id].tip, severity: PITFALLS[p.id].severity })
  function score(pitfalls, skipped) {
    const value = Math.max(0, 100 - total(pitfalls.map(p => SEVERITY_POINTS[p.severity])) - SKIP_POINTS * skipped)
    return { score: value, grade: grade(value, pitfalls.some(p => p.severity === 'critical')) }
  }
  // 回程只算一項目標。指南針優先指向接駁站，逾時或選搭計程車就改指車站旁的招呼站。
  function dayObjectives() {
    const { objectives } = DAYS[s.day]
    if (s.day !== 2 || did('d2_taxi_return')) return objectives
    const shuttle = did('d2_night_bus_trap') || s.clock <= minutes(LAST_SHUTTLE)
    return objectives.map(o => o.id !== 'd2_taxi_return' ? o : shuttle
      ? { ...o, id: 'd2_night_bus_trap' }
      : { ...o, label: '已過 19:50，搭計程車回住宿' })
  }
  function closeDay() {
    const hits = s.pitfalls.filter(p => p.day === s.day).map(describe)
    // 可略過的活動必須實際做過，才有機會避開對應的風險。
    const avoided = Object.keys(PITFALLS).filter(id => {
      if (PITFALLS[id].day !== s.day || s.pitfalls.some(p => p.id === id)) return false
      switch (id) {
        case 'd4_kimono_unconfirmed': return !mutePendingReminders
        case 'd1_powerbank_checked': return did('d1_tpe_checkin')
        case 'd1_vjw_unprepared': return did('d1_kix_immigration')
        case 'd1_shopping_with_luggage': return s.done.some(task => task.startsWith('d1_gear_'))
        case 'd3_missed_0950': return did('d3_miyagawa_market')
        case 'd6_kaiyukan_closed': return did('d6_kaiyukan_notice')
        default: return true
      }
    })
    s.avoided.push(...avoided)
    const skipped = dayObjectives().map(o => o.id).filter(id => !passed(id))
    s.reports[s.day] = {
      day: s.day, date: DAYS[s.day].date, title: DAYS[s.day].title, ...score(hits, skipped.length),
      realityChecks: REALITY_CHECKS[s.day], pitfalls: hits, avoided, skipped, clock: clockText(s.clock)
    }
    s.dayDone = true
    return s.reports[s.day]
  }
  function tripReport() {
    const played = Object.values(s.reports)
    const pitfalls = s.pitfalls.map(describe)
    return structuredClone({
      mode: s.mode, ...score(pitfalls, total(played.map(r => r.skipped.length))),
      days: DAYS.slice(1).map(d => s.reports[d.day] ??
        { day: d.day, date: d.date, title: d.title, grade: null, score: null, pitfalls: [], avoided: [], skipped: [] }),
      pitfalls, avoided: s.avoided.map(id => describe({ id, day: PITFALLS[id].day })),
      realityChecks: played.flatMap(r => r.realityChecks),
      pendingRemindersMuted: mutePendingReminders,
      pendingItems: listItems(pending()).filter(i => !i.resolved),
      yen: s.yen, cardSpent: s.cardSpent, icocaBalance: s.icocaBalance, stamina: s.stamina, warmth: s.warmth
    })
  }
  function finish(id, message, say, sound = 'success') {
    complete(id)
    const report = closeDay()
    return outcome('dayComplete', `Day ${s.day} 完成｜評價 ${report.grade}`, message, say, sound, marked(id),
      { report: structuredClone(report) })
  }

  // ---------- 開始某一天 ----------
  function begin(dayNumber) {
    checkpoint = { day: dayNumber, state: structuredClone(s) }
    const previous = s.day
    Object.assign(s, {
      day: dayNumber, clock: minutes(DAYS[dayNumber].start), touched: false, dayDone: false, done: [], missed: [], skipped: [], modal: null,
      // 金澤與大阪灣都住兩晚，Day 4／Day 6 行李留在住宿。
      luggageStored: dayNumber === 4 || dayNumber === 6,
      slopeWarned: false, wearingKimono: false, coupons: [], customsScanned: false, queue: 8
    })
    s.dayStart = s.clock
    if (previous) { // 睡一晚
      s.stamina = clamp(s.stamina + 45, 100)
      s.warmth = clamp(s.warmth + 30, warmthMax())
    }
    if (snowy() && missingGear()) record('missing_winter_gear')
    if (dayNumber === 5) {
      if (s.icocaBalance >= ICOCA_FARE) complete('d5_icoca_charger')
    }
    sync()
  }
  function reset(mode, dayNumber, overrides = {}) {
    s = {
      mode, day: 0, winterGear: gearSet(dayNumber > 1, overrides.winterGear), stamina: overrides.stamina ?? 100,
      warmth: 0, icocaBalance: overrides.icocaBalance ?? ICOCA_DEFAULT, yen: overrides.yen ?? START_YEN, cardSpent: 0,
      pitfalls: [], avoided: [], reports: {}, cold: false
    }
    s.warmth = clamp(overrides.warmth ?? 100, warmthMax())
    begin(dayNumber)
  }

  // ---------- 互動點 ----------
  /** 21:00 前結不完帳的裝備就買不到了；回傳要接在訊息後面的提醒。 */
  function closeStore() {
    const left = GEAR_STOPS.filter(id => !passed(id))
    if (!left.length || s.clock + GEAR_TIME <= UNIQLO_CLOSE) return ''
    s.missed.push(...left)
    return ` UNIQLO 21:00 打烊，剩下 ${left.length} 項來不及買了。`
  }
  const gear = (key, label, price) => id => {
    const heavy = !s.luggageStored
    s.winterGear[key] = true
    pay(price)
    step(GEAR_TIME, heavy ? -10 : -5, 10)
    complete(id)
    const visual = marked(id, { purchased: true })
    const closed = closeStore()
    const message = `買好兩人份的${label}，保暖上限提高到 ${warmthMax()}。` + closed
    if (heavy) return fall('d1_shopping_with_luggage', message + '但拖著大行李逛街，體力消耗加倍。',
      '行李好重……先去哈頓西梅田放行李好不好？', 'warning', visual)
    return toast(label + '入手', message, closed ? '店員在播晚安曲了……先回飯店吧。' : missingGear() ? '還有防寒裝備沒買齊，繼續逛！' : '四件都齊了，明天不怕冷！', 'pickup', visual)
  }

  const HANDLERS = {
    // Day 1
    d1_tpe_checkin(id) {
      return modal(choices(id, '報到託運：行動電源放哪裡？', [
        ['carry', '拿出來放隨身行李', '要先翻一下行李箱'],
        ['checked', '留在大行李箱一起託運', '塞得好好的，不用重收']
      ]), '櫃檯準備收行李了。地勤問：「行李裡有行動電源或鋰電池嗎？」', '我的好像塞在行李箱最裡面……')
    },
    d1_tpe_security(id) {
      step(30, -4)
      complete(id)
      return toast('安檢與證照查驗完成', '隨身液體、筆電和行動電源都檢查完，護照也查驗了。登機門以當日看板為準。',
        '進管制區了，去登機門吧！', 'scan', marked(id), { nextZone: 'd1_tpe_flight' })
    },
    d1_tpe_gate_scan(id) {
      complete(id)
      return toast('登機證掃描完成', '登機門驗票通過！走進玻璃空橋，從客機 L2 側面艙門登機。',
        '走空橋囉！進機艙往右找 14A。', 'scan', marked(id))
    },
    d1_board_plane(id) {
      step(0)
      until('17:55')
      complete(id)
      return toast('座位 14A，準備起飛', '14:40 起飛，17:55 抵達關西機場。', '下飛機先跟著「入国審査」走！', 'flight', marked(id),
        { nextZone: 'd1_kix_entry', ride: { label: '14:40 桃園機場 TPE ✈ 17:55 關西機場 KIX', scene: 'flight' } })
    },
    d1_kix_immigration(id) {
      return modal(choices(id, '入境審查：Visit Japan Web 準備好了嗎？', [
        ['ready', '出示事先截圖的 QR code', '兩人各一組'],
        ['unready', '還沒填，現場連網補填', '排隊時間會變長']
      ]), '共同自助機要掃描護照和 QR code，每個人都要有自己的一組。', '我的 QR code 有截圖，你的呢？')
    },
    d1_kix_baggage(id) {
      step(10, -2)
      s.luggageStored = false
      complete(id)
      return toast('領到行李了', '兩個行李箱都到齊，核對過行李條。', '接下來過海關！', 'pickup', marked(id))
    },
    d1_kix_customs(id) {
      step(5)
      complete(id)
      return toast('海關通關完成', `${clockText(s.clock)} 走進到達大廳，正式入境日本。`, '到日本了！去找 JR 的 HARUKA。', 'scan', marked(id),
        { nextZone: 'd1_kix_arrival' })
    },
    /** 重玩用：略過的步驟記為錯過，不扣分，也不算避開踩雷。 */
    d1_skip_airport(id) {
      s.touched = true
      s.missed.push(...AIRPORT.filter(step => !passed(step)))
      s.luggageStored = false
      until('18:35')
      complete(id)
      return toast('略過機場流程', '直接來到關西機場到達大廳，18:35，行李已經領好。', '找 JR 的 HARUKA！', 'flight', marked(id),
        { nextZone: 'd1_kix_arrival', ride: { label: '桃園機場 TPE ✈ 關西機場 KIX（略過機場流程）', scene: 'flight' } })
    },
    d1_haruka_gate(id) {
      complete(id)
      return toast('通過 JR 藍色改札', '搭手扶梯下到 4 番線月台，走到 HARUKA 車門旁上車。', '找藍白色的 HARUKA！',
        'gate_open', marked(id, { open: true }), { nextZone: 'd1_haruka_platform' })
    },
    d1_haruka_board(id) {
      const wait = Math.min(...HARUKA_MINUTES.map(m => (m - s.clock % 60 + 60) % 60))
      const departs = clockText(s.clock + wait)
      step(wait + 47, -5)
      complete(id)
      const late = closeStore()
      return toast(`搭上 ${departs} 的 HARUKA`, `${clockText(s.clock)} 抵達大阪站 B2 梅北地下月台，往 1F 西口。${late}`,
        late ? '店都要關了，先去飯店吧。' : s.clock >= minutes('20:00') ? 'UNIQLO 21:00 就打烊，動作要快！' : '先去飯店放行李，UNIQLO 21:00 打烊！', 'train', marked(id),
        { nextZone: 'd1_osaka_b2', ride: { label: `${departs} 關西空港 → ${clockText(s.clock)} 大阪駅 B2 梅北地下月台｜HARUKA 47 分鐘`, scene: 'city' } })
    },
    d1_wrong_train_trap(id) {
      step(40, -12)
      complete(id)
      return fall('d1_wrong_train', '這是往難波的南海電鐵，發現後折返，多花了 40 分鐘。', '我們要找的是 JR 的 HARUKA 啦！')
    },
    d1_osaka_umekita_exit(id) {
      complete(id)
      return toast('大阪站西口出站', '月台在 B2，走改札內通道就到 1F 西口，不用先出梅北地下口。', '過斑馬線就到哈頓西梅田了！',
        'gate_open', marked(id, { open: true }), { nextZone: 'd1_osaka_umeda' })
    },
    d1_hotel_hearton(id) {
      step(15, 5)
      s.luggageStored = true
      complete(id)
      const late = closeStore()
      return toast('哈頓西梅田入住完成', '大行李放進房間，走路恢復正常速度。' + late, late ? '只好明天忍一下了……' : '輕鬆多了！去買發熱衣、毛帽、手套圍巾和羊毛襪吧。', 'chime', marked(id),
        { nextZone: 'd1_hearton_room' })
    },
    d1_leave_room() {
      return toast('前往 UNIQLO', '搭電梯下樓，走到 LINKS UMEDA 1、2 樓的 UNIQLO UMEDA。', '', 'click', {}, { nextZone: 'd1_uniqlo_store' })
    },
    d1_go_uniqlo_street() {
      return toast('前往 UNIQLO', '跨過大馬路走到 LINKS UMEDA 裡的 UNIQLO UMEDA（拖著行李走比較吃力！）。', '', 'click', {}, { nextZone: 'd1_uniqlo_store' })
    },
    d1_return_hotel() {
      const checkedIn = did('d1_hotel_hearton')
      return toast('返回哈頓西梅田', checkedIn ? '搭電梯回到雙人客房。' : '回到飯店門口，先去櫃檯辦理入住。', '', 'click', {},
        { nextZone: checkedIn ? 'd1_hearton_room' : 'd1_osaka_umeda' })
    },
    d1_gear_thermal: gear('thermal', '發熱衣', 5000),
    d1_gear_beanie: gear('beanie', '毛帽', 3000),
    d1_gear_scarf_gloves: gear('scarfGloves', '手套圍巾', 5000),
    d1_gear_socks: gear('socks', '羊毛襪', 2000),
    d1_sleep_finish(id) {
      const missing = missingGear()
      if (missing) record('missing_winter_gear')
      s.touched = true
      return finish(id, missing ? `防寒裝備還缺 ${missing} 項，接下來三天在雪國會持續失溫。` : '防寒四件買齊，早點休息，明天前往高山。',
        missing ? '總覺得漏買了什麼……明天會不會很冷？' : '裝備齊全！晚安，明天見。', missing ? 'warning' : 'success')
    },

    // Day 2
    d2_hida_arrival(id) {
      step(0, -5)
      until('12:14')
      complete(id)
      return toast('12:14 抵達高山', '新幹線轉特急飛驒號，準時到站。', '好多雪！先去住宿寄放行李。', 'train', marked(id),
        { nextZone: 'd2_takayama_town', ride: { label: '新大阪新幹線 → 名古屋 09:39 特急ひだ5号（岐阜站換向）→ 12:14 高山', scene: 'snow' } })
    },
    d2_takayama_hotel(id) {
      step(20, 5, 4)
      s.luggageStored = true
      complete(id)
      const named = mutePendingReminders || isResolved(pending(), 'takayamaHotel')
      return toast('行李寄放完成', `${hotel('takayamaHotel')}：行李已寄放。${named ? '' : '住宿名稱還沒填，記得補進待補齊任務卡。'}`,
        '記得 16:30 要領味藏天國的整理券！', 'chime', marked(id))
    },
    d2_sanmachi_stroll: id => modal(choices(id, '三町古街怎麼逛？', [
      ['quick', '逛到 16:20 就去排隊', '趕上 16:30 發券'],
      ['linger', '每間都逛，逛到 16:55', '可能錯過發券'],
      ['cancel', '先不逛']
    ]), '酒藏、煎餅、飛驒牛串都好香。味藏天國 16:30 發整理券。', '要不要先設個 16:10 的鬧鐘？'),
    d2_ajikura_ticket(id) {
      const late = s.clock > minutes('16:45')
      return modal(choices(id, '味藏天國｜16:30 EPARK 整理券', late
        ? [['wait', '等最後一輪（約 20:45 吃完）', '會錯過點燈入場'], ['skip', '放棄晚餐，先去看點燈', '路上買點東西吃'], ['cancel', '先離開']]
        : [['take', '領 16:30 整理券（2 位）', '吃飛驒牛晚餐'], ['cancel', '先離開']]),
      `現在 ${clockText(s.clock)}，前面有 ${s.queue} 組。` + (late ? '熱門時段已經額滿，只剩最後一輪候位。' : '還在頭批名單內。'),
      late ? '太晚來了……點燈只到 20:30 耶。' : '趕上了！快按「領整理券」。')
    },
    d2_hidanosato_lightup(id) {
      if (s.clock > minutes('20:30')) {
        step(20, -8, -6)
        s.missed.push(id)
        return fall('d2_missed_lightup', '點燈入場到 20:30 為止，抵達時已經結束。', '燈都關了……下次先看點燈再吃飯。')
      }
      step(20)
      until('17:50')
      step(75, -8, -6) // 看點燈 70 分鐘，步行 5 分鐘到站牌
      complete(id)
      return toast('飛驒之里點燈', '暖黃燈光打在合掌屋的雪頂上，倒映在結冰的水池。', '免費接駁車末班 19:50，趕不上就搭計程車！', 'chime', marked(id))
    },
    d2_night_bus_trap(id) {
      if (s.clock > minutes(LAST_SHUTTLE)) {
        step(30, -15, -25)
        s.missed.push(id)
        return fall('d2_night_bus', '19:50 免費接駁末班車已開走，在雪地白等 30 分鐘，改搭計程車回住宿。', '好冷……旁邊就有計程車！')
      }
      until(LAST_SHUTTLE)
      step(15, 0, 10)
      s.luggageStored = true
      const result = finish(id, `搭上 19:50 免費夜間接駁車（¥0），從高山站西口回到${hotel('takayamaHotel')}。`, '明天 09:50 要搭巴士，早點休息吧！')
      result.ride = { label: '19:50 飛驒之里 → 高山站西口｜免費夜間接駁車 ¥0', scene: 'snow' }
      return result
    },
    d2_taxi_return(id) {
      step(15, 0, 10)
      pay(3000)
      s.luggageStored = true
      return finish(id, `搭計程車平安回到${hotel('takayamaHotel')}。`, '明天朝市只能快逛，09:50 要上車喔。')
    },

    // Day 3
    d3_miyagawa_market: id => modal(choices(id, '宮川朝市逛多久？', [
      ['quick', '快速逛，09:20 離開', '趕上 09:50 巴士'], ['linger', '慢慢逛到 10:00', '會錯過巴士'], ['cancel', '先不逛']
    ]), '蘋果、漬物、熱牛奶……攤位沿著河邊排開。巴士 09:50 發車。', '快逛就好，巴士不等人！'),
    d3_direct_kanazawa_trap(id) {
      step(10, -10)
      complete(id)
      return fall('d3_direct_kanazawa', '這班直達金澤、不停白川鄉。上車前驗票被司機攔下，趕緊換月台。', '站牌要有「白川郷」才對！')
    },
    d3_bus_to_shirakawa(id) {
      const missed = s.clock > minutes('09:50')
      if (missed) step(110, -15)
      else { step(0, -3); until('10:40') }
      skip('d3_miyagawa_market')
      complete(id)
      const travel = { nextZone: 'd3_shirakawago', ride: { label: missed ? '候補巴士 → 白川鄉' : '09:50 濃飛巴士（預約制）→ 10:40 白川鄉', scene: 'snow' } }
      if (missed) return fall('d3_missed_0950', `錯過 09:50，改等候補班次，${clockText(s.clock)} 才到白川鄉。`,
        '時間少了好多，15:55 的車一定要趕上！', 'warning', marked(id), travel)
      return toast('10:40 抵達白川鄉', '09:50 的巴士準時發車、準時抵達。', '第一件事：先去寄行李！', 'train', marked(id), travel)
    },
    d3_coin_locker(id) {
      s.luggageStored = !s.luggageStored
      s.slopeWarned = false
      const stored = s.luggageStored
      if (stored) { pay(1000); complete(id) }
      step(5)
      return toast(stored ? '行李已寄放' : '行李已取回', stored ? '寄物櫃上鎖了。滿櫃備案：手荷物預かり所 08:00–17:00。' : '兩個行李箱都拿回來了。',
        stored ? '出發去展望台！' : '東西都拿齊了嗎？', 'locker', { [id]: { stored, locked: stored, completed: stored } })
    },
    d3_shuttle_bus(id) {
      if (!s.luggageStored) return refuse('請先到巴士總站寄物櫃寄放行李。')
      pay(600)
      step(10)
      complete(id)
      return toast('城山展望台接駁小巴', '¥300/人，兩人共付 ¥600。', '到展望台了！', 'train', marked(id),
        { moveTo: 'd3_observatory_view', ride: { label: '和田家旁接駁小巴（¥300）→ 城山展望台', scene: 'snow' } })
    },
    d3_observatory_view(id) {
      const dragging = !s.luggageStored
      if (!did('d3_shuttle_bus')) step(dragging ? 90 : 60, dragging ? -40 : -10)
      complete(id)
      if (dragging) return fall('d3_luggage_on_slope', '拖著行李箱爬上雪坡，一路打滑，體力大量流失。',
        '下次一定要先去巴士站寄行李！', 'warning', marked(id))
      return toast('城山展望台', '整片合掌聚落和飄雪的山谷就在腳下。', '哇——快拍照！', 'shutter', marked(id))
    },
    d3_gassho_village: id => modal(choices(id, '合掌村逛到幾點？', [
      ['return', '15:30 往回走', '有時間領行李、排隊上車'], ['linger', '再多拍幾張，16:00 才走', '會錯過 15:55 巴士'], ['cancel', '先不逛']
    ]), '茅草屋頂積著厚厚的雪。往金澤的預約巴士 15:55 發車。', '15:45 前要領好行李到月台喔。'),
    d3_bus_to_kanazawa(id) {
      if (s.luggageStored) return toast('行李還在寄物櫃！', '兩個行李箱還鎖在寄物櫃裡，先去領回來再上車。',
        '等一下！我們的行李還在寄物櫃！', 'warning', { d3_coin_locker: { stored: true, locked: true } })
      const missed = s.clock > minutes('15:55')
      if (missed) { record('d3_missed_1555'); step(150, -15, -10) }
      else { step(0, -3); until('17:20') }
      const result = finish(id, `${missed ? '等到後面的候補班次，' : ''}${clockText(s.clock)} 抵達金澤，入住${hotel('kanazawaHotel')}。`,
        missed ? '好險還有位子……下次要早點回車站。' : '準時到金澤！明天穿和服，好期待。', missed ? 'warning' : 'train')
      result.ride = { label: missed ? '候補巴士 → 金澤駅鼓門' : '15:55 預約制巴士 → 17:20 金澤駅鼓門', scene: 'snow' }
      return result
    },

    // Day 4
    d4_karen_kimono(id) {
      const data = pending(), slot = kimonoSlot(data)
      const open = mutePendingReminders ? [] : ['kimonoTime', 'kimonoPrice'].filter(key => !isResolved(data, key))
      if (open.length) record('d4_kimono_unconfirmed')
      const allSlots = [...new Set(['09:00', '10:30', ...(slot ? [slot] : [])])]
      const validSlots = allSlots.filter(v => minutes(v) + 60 >= s.clock)
      const slots = validSlots.length ? validSlots : [slot ?? allSlots[allSlots.length - 1]]
      const defaultSlot = slots.includes(slot) ? slot : slots[0]
      return modal({
        id, title: '花戀和服＋攝影',
        fields: [
          { key: 'slot', label: '著裝時段', type: 'radio', value: defaultSlot, options: slots.map(value => ({ value, label: value })) },
          { key: 'innerwear', label: '和服內搭', type: 'radio', value: 'low_collar', options: [
            { value: 'low_collar', label: '低領發熱衣' }, { value: 'high_collar', label: '高領發熱衣' }] }
        ],
        actions: [{ value: 'confirm', label: '開始著裝', hint: '' }, { value: 'cancel', label: '等一下', hint: '' }]
      }, '2027/1/11 成人の日。' + (mutePendingReminders ? REALITY_CHECKS[4][1] : `時段：${displayValue(data, 'kimonoTime')}\n雙人總額：${displayValue(data, 'kimonoPrice')}`) +
        (open.length ? '\n店長提醒：還有項目待確認，出發前請跟店家拍板。這次先選一個時段模擬動線。' : ''),
      open.length ? '時段和金額要記得跟店家確認喔。' : '來挑和服吧！', 'chime',
      open.length ? { pitfall: 'd4_kimono_unconfirmed', severity: 'reminder', tip: PITFALLS.d4_kimono_unconfirmed.tip } : {})
    },
    d4_thin_shoes_trap(id) {
      step(20, -15, -8)
      complete(id)
      return fall('d4_thin_shoes', '薄底草履一踩雪就打滑，腳也凍僵了，只好回店裡換鞋。', '換防滑草履加厚足袋比較安全！')
    },
    d4_higashi_chaya(id) {
      step(90, -8)
      pay(2000)
      complete(id)
      return toast('東茶屋街', '紅褐色木格窗的茶屋街，吃了金箔冰淇淋。', '穿和服走在這裡超有氣氛！', 'chime', marked(id))
    },
    d4_kenrokuen_yukitsuri(id) {
      step(60, -8)
      pay(700)
      complete(id)
      return toast('兼六園・唐崎松雪吊', '一根根繩索從柱頂放射而下，撐起整棵松樹。', '去取景點請攝影師幫我們拍一張！', 'chime', marked(id))
    },
    d4_photo_spot: id => modal({ ...choices(id, '選一個構圖', [
      ['both_yukitsuri', '兩人在前、雪吊完整入鏡', '唐崎松放在畫面中央'], ['too_close', '貼近拍臉', '背景只剩雪'],
      ['backlit', '背對太陽', '臉會變黑'], ['cancel', '先不拍']
    ]), kind: 'viewfinder' }, '攝影師架好相機，等你決定構圖。', '要把雪吊整個拍進去！'),
    d4_kimono_return(id) {
      step(30, 0, 5)
      const late = s.clock > minutes('17:00')
      if (late) record('d4_late_return')
      s.wearingKimono = false
      return finish(id, late ? `${clockText(s.clock)} 才歸還，超過了 17:00（遊戲模擬的歸還時間）。` : `${clockText(s.clock)} 準時歸還和服。`,
        late ? '店家等我們好久，真不好意思……' : '照片一定很好看！', late ? 'warning' : 'success')
    },

    // Day 5
    d5_walk_to_station(id) {
      skip('d5_omicho_brunch') // 離開市場就回不去了，指南針要接著指下一站
      step(15, -3)
      complete(id)
      return toast('走到金澤站', '從武藏辻沿大馬路走，市場到車站官方寫徒步 15 分鐘。', '看到鼓門了！', 'click', marked(id), { nextZone: 'd5_kanazawa' })
    },
    d5_omicho_brunch(id) {
      step(90, 25, 5)
      pay(6000)
      complete(id)
      return toast('近江町海鮮早午餐', '海鮮丼和現烤扇貝下肚，體力回復。', '吃飽了！上車前先看一下 ICOCA 餘額。', 'success', marked(id, { purchased: true }))
    },
    d5_icoca_charger: id => modal({
      ...choices(id, 'ICOCA 儲值｜チャージ', [
        ...TOP_UPS.map(n => [n, `每張 +${money(n)}`, `兩張共付 ${money(2 * n)}`]), ['cancel', '結束']
      ]), kind: 'icoca', balance: s.icocaBalance, required: ICOCA_FARE
    }, `兩張卡目前各有 ${money(s.icocaBalance)}，這趟每人需要 ${money(ICOCA_FARE)}。`, '兩張卡都要儲到夠喔！'),
    d5_shinkansen_gate(id) {
      skip('d5_omicho_brunch')
      complete(id)
      return toast('15:19 早特7 新幹線eチケット', '驗票完成，搭手扶梯上月台，左側 13 番線就是往敦賀的新幹線。',
        s.icocaBalance < ICOCA_FARE ? '大阪出站會扣 ¥2,310，目前餘額不足，出站前記得補儲值！' : '找 15:19 往敦賀的新幹線。',
        'gate_open', marked(id, { open: true }))
    },
    d5_shinkansen_train(id) {
      step(0, -5)
      until('16:16')
      complete(id)
      return toast('搭上 15:19 北陸新幹線', '16:16 抵達敦賀。', '跟著「在來線特急」走。', 'train', marked(id),
        { nextZone: 'd5_tsuruga', ride: { label: '15:19 はくたか563号 → 16:16 敦賀', scene: 'snow' } })
    },
    d5_tsuruga_wrong_exit(id) {
      step(10, -8)
      complete(id)
      return fall('d5_wrong_exit', '站務員攔下你們：這裡是一般出口，轉乘雷鳥號要走在來線特急通道。', '走錯了！指標要看「サンダーバード」。', 'gate_error')
    },
    d5_tsuruga_thunderbird(id) {
      complete(id)
      return toast('通過敦賀站轉乘改札', '穿過改札，走到左側月台停靠的特急雷鳥號車門旁上車。', '找往大阪的サンダーバード。',
        'gate_open', marked(id, { open: true }))
    },
    d5_thunderbird_train(id) {
      step(0, 5)
      until('18:09')
      complete(id)
      return toast('搭上特急雷鳥號', '18:09 抵達大阪。', '出站記得刷 ICOCA。', 'train', marked(id),
        { nextZone: 'd5_osaka_arrival', ride: { label: '敦賀轉乘特急雷鳥號 Thunderbird → 18:09 JR大阪站', scene: 'city' } })
    },
    d5_osaka_exit_gate(id) {
      if (s.icocaBalance < ICOCA_FARE) {
        const pitfall = 'd5_icoca_short'
        record(pitfall)
        const { severity, tip } = PITFALLS[pitfall]
        return modal({
          ...choices(id, 'のりこし精算機（補票儲值）', [
            ...TOP_UPS.filter(n => n >= 1000).map(n => [n, `每張 +${money(n)}`, `兩張共付 ${money(2 * n)}`]), ['cancel', '先離開']
          ]), kind: 'icoca', balance: s.icocaBalance, required: ICOCA_FARE
        }, `残高不足，每張還差 ${money(ICOCA_FARE - s.icocaBalance)}。補儲值後再刷出站。`, '用改札內的精算機！', 'gate_error',
        { pitfall, severity, tip, visualUpdates: { [id]: { error: true, open: false } } })
      }
      s.icocaBalance -= ICOCA_FARE
      const result = finish(id, `18:09 JR大阪站出站改札｜扣款 敦賀→大阪在來線運賃 ¥2,310，入住${hotel('osakaBayHotel')}。`,
        '順利出站！明天是購物日。', 'gate_open')
      result.visualUpdates = marked(id, { open: true, error: false })
      return result
    },

    // Day 6
    d6_kaiyukan_notice(id) {
      complete(id)
      return toast('海遊館休館公告', '2027/1/13–1/14 年度設施點檢連休兩天。', '還好有先看！今天專心購物。', 'paper', marked(id))
    },
    d6_kaiyukan_trap(id) {
      step(120, -20)
      complete(id)
      return fall('d6_kaiyukan_closed', '海遊館今天公休！白跑一趟大阪港，浪費 2 小時。', '門是關的……公告明明就寫在車站。')
    },
    d6_metro_ride(id) {
      step(10)
      complete(id)
      return toast('心斎橋駅 M19', '從梅田往南三站，出站就是心齋橋筋。', '商店街在地面上，跟著出口走！', 'gate_open', marked(id, { open: true }),
        { nextZone: 'd6_osaka', ride: { label: '御堂筋線 梅田 M16 → 淀屋橋 → 本町 → 心斎橋 M19', scene: 'tunnel' } })
    },
    d6_coupon_counter(id) {
      step(10)
      s.coupons = ['umeda', 'drugstore', 'electronics']
      complete(id)
      return toast('優惠券到手', '領到梅田券、藥妝優惠券和電器優惠券。', '結帳前記得一次拿出來！', 'paper', marked(id))
    },
    d6_pick_consumables(id) {
      step(45, -6)
      complete(id)
      return toast('消耗品挑好了', '藥妝、保健品和零食放進第一個籃子。', '衣服要另外放一籃喔。', 'pickup', marked(id, { purchased: true }))
    },
    d6_pick_clothes(id) {
      step(45, -6)
      complete(id)
      return toast('衣服挑好了', '外套和鞋包放進第二個籃子。', '這件外套明天就想穿！', 'pickup', marked(id, { purchased: true }))
    },
    d6_taxfree_register(id) {
      const owned = s.coupons.length > 0
      return modal({
        id, title: '免稅結帳',
        fields: [
          { key: 'checkout', label: '結帳方式', type: 'radio', value: 'separate', options: [
            { value: 'separate', label: '消耗品與衣服分開結帳' }, { value: 'mixed', label: '全部混在一起結帳' }] },
          { key: 'coupons', label: '套用梅田券＋藥妝電器優惠券', type: 'toggle', value: owned, disabled: !owned }
        ],
        actions: [{ value: 'confirm', label: '結帳', hint: '' }, { value: 'cancel', label: '再逛一下', hint: '' }]
      }, REALITY_CHECKS[6][1] + (owned ? '優惠券也準備好了。' : '你還沒領優惠券。'),
      owned ? '分兩筆結，優惠券也別忘了。' : '服務台好像可以領優惠券？')
    },

    // Day 7
    d7_customs_kiosk(id) {
      step(10, -2)
      s.customsScanned = true
      complete(id)
      if (did('d7_baggage_drop')) return toast('海關機台已掃描', '兩本護照刷完了，但免稅品已經在託運行李裡；如果被要求查驗，就拿不出商品。',
        '紅燈要求查驗，商品卻已託運！', 'warning', marked(id, { lamp: 'red' }))
      return toast('海關確認完成', '兩人護照掃描完成，商品還在手上，可以接受查驗。', '現在可以去託運行李了！', 'scan', marked(id, { lamp: 'green' }))
    },
    d7_baggage_drop(id) {
      step(20, -3)
      s.luggageStored = true
      complete(id)
      if (!s.customsScanned) return fall('d7_baggage_before_customs',
        '重大踩雷警告：免稅品已經進了託運輸送帶！海關機台若要求現場查驗，就無法出示商品，可能拿不到退稅。',
        '等等！我們還沒刷海關機台！', 'warning', marked(id))
      return toast('行李託運完成', '兩個行李箱上了輸送帶，也領到登機證。', '海關刷過了，安心託運！', 'success', marked(id))
    },
    d7_security_boarding(id) {
      step(0, -5)
      complete(id)
      if (!s.customsScanned) skip('d7_customs_kiosk')
      return toast('出境完成', '通過保安檢查與出境審查，前往 Gate 22 走空橋登機！', '找座位吧！', 'success', marked(id),
        { nextZone: 'd7_return_cabin' })
    },
    d7_kix_gate_scan(id) {
      complete(id)
      return toast('Gate 22 驗票完成', '登機證掃描通過！走進空橋從 L2 側面艙門登機。',
        '回程班機要起飛了，找 14A 座位！', 'scan', marked(id))
    },
    d7_return_flight(id) {
      until('22:30')
      complete(id)
      closeDay()
      const report = tripReport()
      return outcome('tripComplete', `平安抵達桃園｜總評 ${report.grade}`,
        `19:55 從關西機場起飛，22:30 抵達桃園。${report.pitfalls.length ? `這趟踩到 ${report.pitfalls.length} 個雷，看看出發前要補強什麼。` : '全程零踩雷！'}`,
        '到家了！真正的旅行也要這麼順利。', 'flight', marked(id),
        { report, ride: { label: '19:55 關西機場 KIX ✈ 22:30 台北桃園 TPE', scene: 'flight' } })
    }
  }

  // ---------- modal 選項（choice 已驗證過） ----------
  const MODALS = {
    d1_tpe_checkin(id, choice) {
      step(40, -3)
      s.luggageStored = true
      complete(id)
      if (choice === 'checked') {
        step(25, -5)
        return fall('d1_powerbank_checked', '行李被攔下來，回櫃檯開箱把行動電源拿出來，多花 25 分鐘。', '還好時間抓得夠……下次先拿出來！',
          'warning', marked(id))
      }
      return toast('報到、託運完成', '行動電源放進隨身包，兩個行李箱掛好行李條送走。', '輕鬆多了，去安檢吧！', 'success', marked(id))
    },
    d1_kix_immigration(id, choice) {
      step(25, -4)
      complete(id)
      if (choice === 'unready') {
        step(20, -3)
        return fall('d1_vjw_unprepared', '在審查區連網補填兩人的資料，多花 20 分鐘。', '後面的人都過去了啦……', 'warning', marked(id))
      }
      return toast('入境審查完成', '護照、QR code、指紋和臉部照片都完成了。', '去領行李！', 'scan', marked(id))
    },
    d2_sanmachi_stroll(id, choice) {
      const extra = s.luggageStored ? 0 : -10
      step(0, -8 + extra)
      until(choice === 'quick' ? '16:20' : '16:55')
      pay(1500)
      complete(id)
      if (choice === 'quick') {
        s.queue = 6
        return toast('三町古街散步', '吃了醬油煎餅，16:20 準時收手。', '走吧，去領整理券！', 'chime', marked(id))
      }
      s.queue = 42
      return fall('d2_late_ajikura', '逛到 16:55，味藏天國的頭批整理券已經發完了。', '糟了，整理券！快過去看看。', 'warning', marked(id))
    },
    d2_ajikura_ticket(id, choice) {
      if (choice === 'skip') {
        step(20)
        s.missed.push(id)
        return info('放棄排隊', '買了熱包子邊走邊吃，直接前往飛驒之里。', '至少點燈趕得上！')
      }
      step(0, 20, 8)
      until(choice === 'take' ? '18:15' : '20:45')
      pay(12000)
      s.queue = 0
      complete(id)
      return choice === 'take'
        ? toast('整理券到手', '16:30 領券，17:00 入座，18:15 吃完晚餐。', '好好吃！接著去看點燈。', 'success', marked(id))
        : toast('終於吃到了', '等到最後一輪，吃完已經 20:45。', '好吃是好吃……可是點燈是不是結束了？', 'chime', marked(id))
    },
    d3_miyagawa_market(id, choice) {
      step(0, -3)
      until(choice === 'quick' ? '09:20' : '10:00')
      pay(1500)
      complete(id)
      return choice === 'quick'
        ? toast('朝市快逛完成', '買了蘋果和熱牛奶，09:20 往巴士中心走。', '時間剛好！認明「白川郷」的站牌。', 'pickup', marked(id))
        : fall('d3_missed_0950', '逛到 10:00，09:50 的巴士已經開走了。', '巴士！巴士開走了啦！', 'warning', marked(id))
    },
    d3_gassho_village(id, choice) {
      step(60, s.luggageStored ? -8 : -18)
      until(choice === 'return' ? '15:30' : '16:00')
      complete(id)
      return choice === 'return'
        ? toast('合掌村散步', '15:30 開始往巴士總站走。', s.luggageStored ? '先去領行李，再去排隊。' : '去月台排隊吧。', 'chime', marked(id))
        : fall('d3_missed_1555', '拍到 16:00 才發現，15:55 往金澤的巴士已經開走了。', '不是說 15:45 要回到車站嗎！', 'warning', marked(id))
    },
    d4_karen_kimono(id, { slot, innerwear }) {
      const data = pending()
      const before = s.clock
      const delay = Math.max(0, s.clock - s.dayStart - 30)
      s.clock = Math.max(before - 60, minutes(slot) + delay)
      step(60, -4)
      s.wearingKimono = true
      complete(id)
      const priced = data.kimonoPrice.amount > 0
      if (priced) pay(data.kimonoPrice.amount)
      const message = `${slot} 開始著裝，${clockText(s.clock)} 出門。` +
        (priced ? `雙人總額 ${displayValue(data, 'kimonoPrice')}。` : mutePendingReminders ? '' : '金額待確認，這次先不扣款。')
      if (innerwear === 'high_collar') return fall('d4_innerwear_exposed', message + '高領發熱衣從領口露出來了。',
        '照片會拍到裡面的領子耶……', 'warning', marked(id))
      return toast('和服著裝完成', message, '先到旁邊兼六園拍雪吊，再過淺野川大橋逛東茶屋街！', 'success', marked(id))
    },
    d4_photo_spot(id, choice) {
      if (choice !== 'both_yukitsuri') {
        const spec = s.modal
        step(10, -2)
        return modal(spec, choice === 'too_close' ? '太近了，雪吊完全沒入鏡。換個構圖再拍一張。' : '逆光，兩個人的臉都是黑的。換個構圖再拍一張。',
          '再試一次！', 'shutter')
      }
      step(30, -3)
      complete(id)
      return toast('雙人照完成', '兩人和唐崎松雪吊一起入鏡，完美。', '這張要洗出來！', 'shutter', marked(id))
    },
    d5_osaka_exit_gate(id, amount) {
      const result = MODALS.d5_icoca_charger('d5_icoca_charger', amount)
      if (s.icocaBalance >= ICOCA_FARE) result.companionSay = '補儲值完成，再刷一次大阪出站改札！'
      return result
    },
    d5_icoca_charger(id, amount) {
      if (s.icocaBalance + amount > ICOCA_LIMIT) return refuse(`每張卡最多只能存 ${money(ICOCA_LIMIT)}。`)
      const cost = amount * 2
      const short = Math.max(0, cost - s.yen)
      const withdrawn = Math.ceil(short / 10000) * 10000
      s.yen += withdrawn - cost
      s.touched = true
      s.icocaBalance += amount
      const enough = s.icocaBalance >= ICOCA_FARE
      if (enough) complete(id)
      return toast('儲值完成', `${withdrawn ? `現金不足，先到 ATM 提領 ${money(withdrawn)}。` : ''}兩張卡各加 ${money(amount)}，現在各有 ${money(s.icocaBalance)}。`,
        enough ? '兩張都夠了，可以進站！' : `還差 ${money(ICOCA_FARE - s.icocaBalance)}，再加一次吧。`, 'coin',
        { [id]: { balance: s.icocaBalance, completed: enough } })
    },
    d6_taxfree_register(id, { checkout, coupons }) {
      if (coupons && !s.coupons.length) return refuse('手上還沒有優惠券，先去優惠券服務台領取。')
      step(20, -4)
      const mixed = checkout === 'mixed'
      const cost = coupons ? 27000 : 30000
      pay(cost)
      if (mixed) record('d6_mixed_checkout')
      if (!coupons) record('d6_coupons_unused')
      return finish(id, [
        `結帳 ${money(cost)}（遊戲模擬金額）。`,
        mixed ? '消耗品和衣服混在同一筆，若消耗品在日本用掉，衣服也無法退稅。' : '消耗品和衣服分成兩筆，收據清楚、行李也好整理。',
        coupons ? '優惠券全部用上了。' : '優惠券沒有用到，多花了錢。'
      ].join(''), mixed ? '全混在一起，明天海關要看怎麼找啊？' : coupons ? '分得清清楚楚，還省了一筆！' : '啊，優惠券忘記用了……',
      mixed || !coupons ? 'warning' : 'coin')
    }
  }

  /** 依目前 modal 的 fields／actions 檢查選項；無效回傳 undefined。 */
  function readChoice(spec, choice) {
    if (!spec.fields.length) {
      const value = choice !== null && typeof choice === 'object' ? choice.action : choice
      if (value === null || value === undefined) return undefined
      return spec.actions.find(a => String(a.value) === String(value))?.value
    }
    if (choice === null || typeof choice !== 'object') return undefined
    const result = {}
    for (const field of spec.fields) {
      const value = choice[field.key]
      if (field.type === 'toggle') result[field.key] = value === true
      else if (field.options.some(o => o.value === value)) result[field.key] = value
      else return undefined
    }
    return result
  }
  function run(action) {
    s.cold = false
    const result = action()
    if (s.cold) result.warning = `防寒裝備不足失溫警告：還缺 ${missingGear()} 項，保暖度和體力持續下降。`
    return result
  }

  // ---------- 對外介面 ----------
  const api = {
    setMutePendingReminders(value) { mutePendingReminders = Boolean(value) },
    /** 重新開始 7 日連續闖關。 */
    startCampaign() { reset('campaign', 1, initial); return api.getState() },
    /** 單日排練：Day 2 起預設防寒裝備齊全，可用 overrides 覆寫。 */
    loadDay(dayNumber, overrides = {}) {
      if (!Number.isInteger(dayNumber) || !DAYS[dayNumber]) throw new RangeError('關卡必須是 1–7')
      reset('practice', dayNumber, overrides)
      return api.getState()
    },
    /** 當天結算後進入隔天，狀態全部繼承；還沒完成或已是最後一天回傳 false。 */
    nextDay() {
      if (!s.dayDone || s.day === 7) return false
      begin(s.day + 1)
      return true
    },
    /** 重玩當天：回到這天開始前的狀態，連續闖關的前幾天進度不受影響。 */
    replayDay() {
      const { day: dayNumber, state } = checkpoint
      s = state
      begin(dayNumber)
      return api.getState()
    },
    interact(id) {
      sync()
      if (!Object.hasOwn(HANDLERS, id) || !id.startsWith(`d${s.day}_`)) return refuse('今天的場景沒有這個互動點。')
      if (s.dayDone) return info('今天已經結束', '看完結算就可以前往下一天。')
      s.modal = null
      if (did(id) && !REPEATABLE.has(id)) return info('已經完成', '這裡已經處理好了，繼續下一站吧。')
      if (EXPIRES[id] && did(EXPIRES[id])) return info('不需要了', '已經搭上正確的班次，不用再來這裡。')
      const [required, reason] = NEEDS[id] ?? [[], '']
      if (!required.every(passed)) return info('順序還沒到', reason, reason)
      if (s.missed.includes(id) || skipped(id)) return info('已經錯過', '今天來不及了，繼續下一站吧。')
      return run(() => HANDLERS[id](id))
    },
    /**
     * 送出 modal 選項。單選 modal 給 action 值（或 { action }）；
     * 有 fields 的 modal 給 { [field.key]: 值 }；任何 modal 都可以給 'cancel'。
     */
    applyModalAction(modalId, choice) {
      const spec = s.modal
      if (!spec || spec.id !== modalId) return refuse('這個視窗已經關閉，請重新互動。')
      if (choice === 'cancel' || choice?.action === 'cancel') {
        s.modal = null
        return info('先離開', '準備好再回來。')
      }
      const value = readChoice(spec, choice)
      if (value === undefined) return refuse('沒有這個選項。')
      return run(() => {
        const result = MODALS[modalId](modalId, value)
        if (modalId === 'd2_ajikura_ticket' && !result.error) {
          skip('d2_takayama_hotel')
          result.nextZone = 'd2_hidanosato'
          result.ride = { label: '前往飛驒之里冬季點燈（17:30–20:30）', scene: 'snow' }
        }
        if (!result.error && result.type !== 'modal') s.modal = null
        return result
      })
    },
    /** 玩家踏上 Day 3 雪坡時呼叫（可每幀呼叫）：拖著行李只警告一次，其餘回傳 null。 */
    onSlopeWithLuggage() {
      if (s.day !== 3 || s.dayDone || s.luggageStored || s.slopeWarned || did('d3_observatory_view')) return null
      s.slopeWarned = true
      s.stamina = clamp(s.stamina - 5, 100)
      return toast('雪坡太滑了！', '拖著大行李箱爬坡，速度只剩 35%，再往上會消耗大量體力。', '先去巴士站寄行李！', 'warning')
    },
    /** 移動速度倍率：已寄放 1、平地拖行 0.75、雪坡拖行 0.35。 */
    getSpeedMultiplier: ({ onSlope = false } = {}) => s.luggageStored ? 1 : onSlope ? .35 : .75,
    updatePendingConfig(patch) {
      if (pendingStore) pendingStore.update(patch)
      else localPending = mergePending(localPending, patch)
      return api.getState()
    },
    getDayReport: dayNumber => structuredClone(s.reports[dayNumber] ?? null),
    getTripReport: tripReport,
    getState() {
      sync()
      const { date, city, title, temperature, weather } = DAYS[s.day]
      const items = listItems(pending())
      const { thermal, beanie, scarfGloves, socks } = s.winterGear
      return structuredClone({
        mode: s.mode, currentDay: s.day, dayTitle: title, date, city, temperature, weather, clock: clockText(s.clock),
        warmth: s.warmth, warmthMax: warmthMax(), stamina: s.stamina,
        icocaBalance: s.icocaBalance, yen: s.yen, cardSpent: s.cardSpent,
        luggageStored: s.luggageStored, winterGear: s.winterGear, wearingKimono: s.wearingKimono,
        coupons: s.coupons, customsScanned: s.customsScanned, queue: s.queue, dayComplete: s.dayDone,
        companionAppearance: { hasThermal: thermal, hasBeanie: beanie, hasScarfGloves: scarfGloves, hasSocks: socks, wearingKimono: s.wearingKimono },
        completed: s.done, pitfallsTriggered: s.pitfalls.map(p => p.id), pitfallsAvoided: s.avoided,
        objectives: dayObjectives().map(o => ({ ...o, completed: did(o.id), missed: s.missed.includes(o.id) || skipped(o.id) })),
        pendingItems: items, pendingCount: items.filter(i => !i.resolved).length
      })
    }
  }
  if (day === undefined) api.startCampaign()
  else api.loadDay(day, initial)
  return api
}
