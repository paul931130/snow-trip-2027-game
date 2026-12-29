import { h, $, yen } from './dom.js'
import { DAYS } from '../game/campaign.js'

const CHALLENGES = [null, '從桃園機場出發，21:00 前買齊防寒四件', '16:30 領整理券，19:50 接駁／計程車', '先寄行李，再上展望台', '穿和服拍雪吊、逛東茶屋街',
  'ICOCA 每人先儲到 ¥2,310', '分開結帳，別去海遊館', '先刷海關機台，再託運']

/** 站名牌樣式的 7 天選關卡，標題畫面與選關視窗共用。 */
export function renderDayPicker(root, onPick) {
  const bare = h('input', { type: 'checkbox', name: 'bare' })
  root.replaceChildren(
    h('ol', { class: 'stations' }, DAYS.slice(1).map(d => h('li', {}, h('button', { type: 'button', class: 'station', 'data-day': d.day, onclick: () => onPick(d.day, bare.checked) },
      h('span', { class: 'station-day' }, `Day ${d.day}　${d.date}`), h('strong', {}, d.city), h('span', { class: 'station-line' }), h('span', { class: 'station-task' }, CHALLENGES[d.day]))))),
    h('label', { class: 'check' }, bare, h('span', {}, '故意不帶防寒四件（測試 Day 2–4 失溫後果）')))
}
export function markCurrentDay(day) {
  for (const b of document.querySelectorAll('.station')) {
    if (Number(b.dataset.day) === day) b.setAttribute('aria-current', 'true')
    else b.removeAttribute('aria-current')
  }
}

const text = (selector, value) => { const el = $(selector); if (el.textContent !== value) el.textContent = value }
function meter(selector, value, max = 100) {
  const el = $(selector)
  el.setAttribute('aria-valuenow', value)
  el.classList.toggle('is-low', value <= 35)
  el.querySelector('b').style.transform = `scaleX(${value / 100})`
  // 裝備沒買齊時上限會低於 100，把鎖住的部分標出來
  el.querySelector('i').style.setProperty('--cap', `${max}%`)
  el.querySelector('output').textContent = value
}

export function renderHud(state, { targetId, targetLabel, muted, showPending = false }) {
  text('#hud-date', `${state.date}${state.city}`)
  if (!$('#hud-title').textContent) text('#hud-title', state.dayTitle)
  text('#hud-clock', state.clock)
  text('#hud-weather', `${state.weather} ${state.temperature}°C`)
  text('#hud-icoca', yen(state.icocaBalance))
  text('#hud-yen', yen(state.yen))
  text('#hud-luggage', !state.luggageStored ? '🧳 拖行大行李' :
    state.currentDay === 7 || (state.currentDay === 1 && !state.completed.includes('d1_hotel_hearton')) ? '✅ 行李已託運' : '✅ 行李已寄放')
  $('#hud-luggage').classList.toggle('is-stored', state.luggageStored)
  meter('#meter-warmth', state.warmth, state.warmthMax)
  meter('#meter-stamina', state.stamina)
  $('#frost').style.opacity = Math.max(0, (60 - state.warmth) / 60)
  document.body.classList.toggle('show-pending', showPending)
  const done = state.objectives.filter(o => o.completed).length
  const next = state.objectives.find(o => o.id === targetId)
  text('#objective-next', state.dayComplete ? '查看結算' : next?.label ?? targetLabel ?? '自由探索')
  text('#objective-count', `（${done}/${state.objectives.length}）`)
  $('#objective-list').replaceChildren(...state.objectives.map(o => h('li', {
    class: o.completed ? 'is-done' : o.missed ? 'is-missed' : o.id === targetId ? 'is-next' : ''
  }, o.label, o.missed && h('small', {}, '錯過了'))))
  $('#btn-report').hidden = !state.dayComplete
  $('#settings-sound').checked = !muted
  $('#settings-pending').checked = showPending
}

/** 每幀只動 transform，不重排版面。 */
export function createFrameHud() {
  const prompt = $('#prompt'), bubble = $('#bubble'), waypoint = $('#waypoint'), compass = $('#compass'), touch = $('#touch-interact'), real = $('#btn-view')
  const topbar = $('.topbar')
  new ResizeObserver(() => {
    document.documentElement.style.setProperty('--bar-height', `${topbar.offsetHeight}px`)
  }).observe(topbar)
  let promptId = '', until = 0
  const place = (el, x, y) => { el.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px) translate(-50%, -100%)` }
  return {
    say(name, message) {
      if (!message) return
      bubble.querySelector('b').textContent = name
      bubble.querySelector('p').textContent = message
      until = performance.now() + 3500 + message.length * 130
    },
    hush() { until = 0 },
    resetPrompt() { promptId = '' },
    update(frame, completed) {
      if (frame.zoneTitle) text('#hud-title', frame.zoneTitle)
      real.hidden = !frame.view
      if (frame.view) text('#btn-view-title', frame.view.short)
      const w = innerWidth, height = innerHeight
      const item = frame.nearby
      prompt.hidden = !item
      touch.disabled = !item
      if (item) {
        const done = completed.has(item.id)
        const key = item.id + done
        if (key !== promptId) {
          promptId = key
          prompt.replaceChildren(h('b', {}, '[E / 點擊] '), item.label, item.sublabel ? h('span', {}, ` — ${item.sublabel}`) : '', done ? h('span', { class: 'done' }, ' 已完成') : '')
        }
        const p = frame.prompt, half = prompt.offsetWidth / 2 + 12
        // 目標不在畫面裡時停在準星下方，提示永遠點得到
        const inView = p.visible && p.x > 0 && p.x < w && p.y > 120 && p.y < height - 150
        if (inView) place(prompt, Math.max(half, Math.min(w - half, p.x)), p.y)
        else place(prompt, w / 2, height * .62)
      }
      const talking = performance.now() < until
      bubble.hidden = !talking
      if (talking) {
        const p = frame.bubble, half = bubble.offsetWidth / 2 + 12
        const inView = p?.visible && p.x > 0 && p.x < w && p.y > 60 && p.y < height - 60
        bubble.classList.toggle('is-docked', !inView)
        if (inView) place(bubble, Math.max(half, Math.min(w - half, p.x)), Math.max(bubble.offsetHeight + 110, p.y - 10))
        else bubble.style.transform = ''
      }
      const target = frame.target
      compass.hidden = !target
      waypoint.hidden = !target || target.id === item?.id || !target.screen.visible || target.screen.x < 0 || target.screen.x > w || target.screen.y < 100 || target.screen.y > height
      if (target) {
        compass.querySelector('i').style.transform = `rotate(${target.bearing}rad)`
        text('#compass-label', target.label)
        text('#compass-distance', `${Math.round(target.distance)} m`)
        if (!waypoint.hidden) {
          text('#waypoint span', target.label)
          const half = waypoint.offsetWidth / 2 + 8
          place(waypoint, Math.max(half, Math.min(w - half, target.screen.x)), target.screen.y)
        }
      }
    }
  }
}

export function toast({ title, message, tip, tone = 'info' }) {
  const root = $('#toasts')
  const el = h('div', { class: `toast toast--${tone}` }, h('strong', {}, title), h('p', {}, message), tip && h('p', { class: 'tip' }, h('b', {}, '真的去的時候：'), tip))
  const close = () => el.remove()
  el.addEventListener('click', close)
  root.append(el)
  while (root.children.length > 3) root.firstElementChild.remove()
  setTimeout(close, 3500 + 90 * (message.length + (tip?.length ?? 0)))
}
export const clearToasts = () => $('#toasts').replaceChildren()

export function playCurtain(state) {
  const el = $('#curtain')
  el.querySelector('strong').textContent = state.city
  el.querySelector('span').textContent = `${state.date}　${state.dayTitle}`
  el.classList.remove('is-playing')
  void el.offsetWidth // 重新觸發動畫
  el.classList.add('is-playing')
}
