// 依 campaign.js 的 modalSpec 產生畫面。規則都在引擎裡，這裡只負責長相。
import { h, yen } from './dom.js'
import { PITFALLS, SEVERITY_LABEL } from '../game/pitfalls.js'

const THEMES = {
  d2_ajikura_ticket: 'ticket', d4_karen_kimono: 'kimono', d4_photo_spot: 'camera',
  d5_icoca_charger: 'icoca', d5_osaka_exit_gate: 'icoca', d6_taxfree_register: 'register'
}
const lines = text => String(text ?? '').split('\n').filter(Boolean).map(line => h('p', {}, line))
const says = (name, text) => text ? h('p', { class: 'says' }, h('b', {}, name), text) : null
const heading = title => h('h2', { id: 'modal-title' }, title)

// ---------- 各機台的「螢幕」 ----------
const ART = {
  icoca: spec => h('div', { class: 'icoca-screen' },
    h('div', { class: 'icoca-brand' }, h('b', {}, 'ICOCA'), h('span', {}, 'チャージ')),
    ['你', '旅伴'].map(who => {
      const short = Math.max(0, spec.required - spec.balance)
      return h('div', { class: 'icoca-card' }, h('span', {}, `${who}的卡`), h('strong', {}, yen(spec.balance)),
        h('em', { class: short ? 'is-short' : 'is-ok' }, short ? `還差 ${yen(short)}` : '餘額足夠'))
    }),
    h('p', {}, `大阪方向每人需要 ${yen(spec.required)}`)),
  ticket: (spec, { state }) => h('div', { class: 'ticket-machine' },
    h('div', { class: 'ticket-led' }, h('span', {}, '現在時刻'), h('strong', {}, state.clock)),
    h('div', { class: 'ticket-paper' }, h('span', {}, '味藏天國　整理券'), h('strong', {}, String(state.queue + 1).padStart(3, '0')),
      h('span', {}, `2 名様　前面 ${state.queue} 組`))),
  register: () => h('div', { class: 'receipts' },
    h('div', { class: 'receipt receipt--a' }, h('b', {}, '第一筆'), '藥妝、保健品、零食'),
    h('div', { class: 'receipt receipt--b' }, h('b', {}, '第二筆'), '外套、服飾、鞋包'),
    h('div', { class: 'receipt receipt--mixed' }, h('b', {}, '同一筆'), '藥妝、零食、外套、鞋包'))
}

function field(f) {
  if (f.type === 'toggle') return h('label', { class: 'check' },
    h('input', { type: 'checkbox', name: f.key, checked: !!f.value, disabled: !!f.disabled }), h('span', {}, f.label))
  return h('fieldset', { class: 'choice' }, h('legend', {}, f.label),
    f.options.map(o => h('label', {},
      h('input', { type: 'radio', name: f.key, value: o.value, checked: o.value === f.value }), h('span', {}, o.label))))
}

/**
 * ctx: { state, mateName, message, say, previews, onChoice(choice) }
 * previews 只有相機視窗會用到：{ [action.value]: dataURL }。
 */
export function renderModal(root, spec, ctx) {
  const theme = THEMES[spec.id] ?? 'plain'
  root.className = `modal--${theme}`
  const cancel = spec.actions.find(a => a.value === 'cancel')
  const actions = spec.actions.filter(a => a !== cancel)
  const form = h('form', { novalidate: true, onsubmit: event => {
    event.preventDefault()
    const choice = {}
    for (const f of spec.fields) choice[f.key] = f.type === 'toggle' ? form.elements[f.key].checked : form.elements[f.key].value
    ctx.onChoice(choice)
  } },
    heading(spec.title),
    ART[theme]?.(spec, ctx),
    h('div', { class: 'modal-message' }, lines(ctx.message)),
    spec.fields.map(field),
    spec.fields.length
      ? h('button', { type: 'submit', class: 'primary' }, actions[0].label)
      : h('div', { class: 'options' }, actions.map(a => h('button', { type: 'button', class: 'option', 'data-action': a.value, onclick: () => ctx.onChoice(a.value) },
        ctx.previews?.[a.value] && h('img', { src: ctx.previews[a.value], alt: `取景預覽：${a.label}` }),
        h('strong', {}, a.label), a.hint && h('span', {}, a.hint)))),
    says(ctx.mateName, ctx.say),
    h('p', { class: 'form-error', role: 'alert' }),
    cancel && h('button', { type: 'button', class: 'secondary', 'data-action': 'cancel', onclick: () => ctx.onChoice('cancel') }, cancel.label))
  root.replaceChildren(form)
}
export function showModalError(root, message) {
  const el = root.querySelector('.form-error')
  if (el) el.textContent = message
}

/** 海關機台：引擎一次完成掃描，這裡把過程演給玩家看。 */
export function renderCustoms(root, { outcome, late, mateName, onClose }) {
  root.className = 'modal--customs'
  root.replaceChildren(h('div', {},
    heading('税関 CUSTOMS｜電子退稅確認'),
    h('div', { class: 'scanner' }, ['你', '旅伴'].map(who => h('div', { class: 'passport' },
      h('span', {}, '旅券'), h('b', {}, `${who}的護照`), h('em', { class: late ? 'is-late' : '' }, late ? '商品不在手上' : '確認完成')))),
    h('div', { class: 'modal-message' }, lines(outcome.message)),
    says(mateName, outcome.companionSay),
    h('button', { type: 'button', class: 'primary', onclick: onClose }, late ? '收好護照，去安檢' : '收好護照，去託運行李')))
}

/** 看實景：只放連結，按了才在新分頁打開；遊戲本身不連外。 */
export function renderRealView(root, { view, onClose }) {
  root.className = 'modal--plain'
  root.replaceChildren(h('div', {},
    heading(`看實景｜${view.title}`),
    h('ul', { class: 'real-cues' }, view.cues.map(cue => h('li', {}, cue))),
    h('div', { class: 'real-links' }, view.links.map(link => h('a', { href: link.url, target: '_blank', rel: 'noopener noreferrer' },
      h('strong', {}, link.label, ' ↗'), h('small', {}, link.note)))),
    h('p', { class: 'dialog-note' }, '會在新分頁打開外部網站。照片是拍攝當時的樣子，出發前請再看一次官方資訊。'),
    h('button', { type: 'button', class: 'primary', onclick: onClose }, '回到遊戲')))
}

export function renderPhoto(root, { photo, outcome, mateName, onSave, onClose }) {
  root.className = 'modal--photo'
  root.replaceChildren(h('div', {},
    heading(outcome.title),
    h('figure', { class: 'print' }, h('img', { src: photo, alt: '兩人穿和服站在唐崎松雪吊前' }), h('figcaption', {}, '2027.1.11　兼六園')),
    h('div', { class: 'modal-message' }, lines(outcome.message)),
    says(mateName, outcome.companionSay),
    h('div', { class: 'row' }, h('button', { type: 'button', class: 'primary', onclick: onClose }, '收好照片，繼續走'),
      h('button', { type: 'button', class: 'secondary', onclick: onSave }, '下載照片'))))
}

// ---------- 結算 ----------
const stamp = grade => h('div', { class: `stamp stamp--${grade}`, role: 'img', 'aria-label': `評價 ${grade}` }, grade)
function pitfallList(title, items, kind) {
  if (!items.length) return null
  return h('section', { class: `pitfalls pitfalls--${kind}` }, h('h3', {}, `${title}（${items.length}）`),
    h('ul', {}, items.map(p => h('li', {}, h('strong', {}, p.title, kind === 'hit' && h('small', {}, SEVERITY_LABEL[p.severity])),
      h('span', {}, p.tip)))))
}
const avoidedList = items => items.length ? h('details', { class: 'pitfalls pitfalls--avoided', open: true },
  h('summary', {}, `避開的雷（${items.length}）`), h('ul', {}, items.map(p => h('li', {}, h('strong', {}, p.title), h('span', {}, p.tip))))) : null

function realityChecks(report) {
  if (!report.realityChecks?.length) return null
  return h('details', { class: 'pitfalls pitfalls--reality', open: !!report.day }, h('summary', {}, '✅ 2027 現場實況核對'),
    h('ul', {}, report.realityChecks.map(tip => h('li', {}, tip))))
}

export function renderDayReport(root, { report, message, say, mateName, labels, nextLabel, photo, onNext, onReplay }) {
  root.className = 'modal--report'
  root.replaceChildren(h('div', {},
    h('div', { class: 'report-head' }, h('div', {}, heading(`Day ${report.day} 完成`),
      h('p', {}, `${report.date}　${report.title}`), h('p', { class: 'score' }, `${report.score} 分，${report.clock} 結束`)), stamp(report.grade)),
    h('div', { class: 'modal-message' }, lines(message)),
    says(mateName, say),
    cards.length ? h('section', { class: 'album' },
      h('h3', {}, `📸 7 日旅行紀念相簿（${cards.length} 張）`),
      h('div', { class: 'album-grid' }, cards.map((c, idx) =>
        h('figure', { class: 'print print--album' },
          h('img', { src: c.img, alt: c.spot }),
          h('figcaption', {}, `Day ${c.day} · ${c.spot}`),
          h('button', { type: 'button', class: 'secondary', onclick: () => {
            const a = document.createElement('a')
            a.href = c.img
            a.download = `snow-trip-day${c.day}-${idx + 1}.jpg`
            a.click()
          } }, '下載'))))) : null,
    realityChecks(report),
    pitfallList('踩到的雷', report.pitfalls, 'hit'),
    report.skipped.length ? h('section', { class: 'pitfalls pitfalls--skipped' }, h('h3', {}, `沒完成的行程（${report.skipped.length}）`),
      h('ul', {}, report.skipped.map(id => h('li', {}, labels[id] ?? id)))) : null,
    avoidedList(report.avoided.map(id => PITFALLS[id])),
    h('div', { class: 'row row--sticky' }, h('button', { type: 'button', class: 'primary', onclick: onNext }, nextLabel),
      h('button', { type: 'button', class: 'secondary', onclick: onReplay }, '重玩本關'))))
}

export function renderTripReport(root, { report, message, mateName, say, photo, album = [], onRestart, onReplay, onPending }) {
  const played = report.days.filter(d => d.grade)
  const whole = played.length === 7
  const cards = [
    ...(photo ? [{ day: 4, spot: '兼六園唐崎松雪吊雙人合照', img: photo }] : []),
    ...album
  ]
  root.className = 'modal--report modal--trip'
  root.replaceChildren(h('div', {},
    h('div', { class: 'report-head' }, h('div', {}, heading(whole ? '7 日行前彩排成績單' : '回程日排練成績單'),
      h('p', { class: 'score' }, whole ? `總分 ${report.score}` : `總分 ${report.score}，只計入這次排練的 ${played.length} 天`)), stamp(report.grade)),
    h('div', { class: 'modal-message' }, lines(message)),
    says(mateName, say),
    h('ol', { class: 'trip-days' }, report.days.map(d => h('li', { class: d.grade ? '' : 'is-unplayed' },
      h('span', {}, d.date), h('b', {}, d.grade ?? '–'), h('small', {}, d.grade ? `${d.score} 分` : '沒排練')))),
    cards.length ? h('section', { class: 'album' },
      h('h3', {}, `📸 7 日旅行紀念相簿（${cards.length} 張）`),
      h('div', { class: 'album-grid' }, cards.map((c, idx) =>
        h('figure', { class: 'print print--album' },
          h('img', { src: c.img, alt: c.spot }),
          h('figcaption', {}, `Day ${c.day} · ${c.spot}`),
          h('button', { type: 'button', class: 'secondary', onclick: () => {
            const a = document.createElement('a')
            a.href = c.img
            a.download = `snow-trip-day${c.day}-${idx + 1}.jpg`
            a.click()
          } }, '下載'))))) : null,
    realityChecks(report),
    pitfallList('踩到的雷，出發前先補強', report.pitfalls, 'hit'),
    avoidedList(report.avoided),
    !report.pendingRemindersMuted && h('section', { class: 'pitfalls pitfalls--pending' }, h('h3', {}, `還沒確認的項目（${report.pendingItems.length}）`),
      report.pendingItems.length ? h('ul', {}, report.pendingItems.map(i => h('li', {}, i.title))) : h('p', {}, '五項都確認好了，可以安心出發。'),
      report.pendingItems.length ? h('button', { type: 'button', class: 'secondary', onclick: onPending }, '現在就補齊') : null),
    h('p', { class: 'dialog-note' }, `錢包剩 ${yen(report.yen)}，刷卡 ${yen(report.cardSpent)}，ICOCA 每人 ${yen(report.icocaBalance)}。店內消費都是遊戲模擬值。`),
    h('div', { class: 'row row--sticky' }, h('button', { type: 'button', class: 'primary', onclick: onRestart }, '從 Day 1 再彩排一次'),
      h('button', { type: 'button', class: 'secondary', onclick: onReplay }, '重玩本關'))))
}
