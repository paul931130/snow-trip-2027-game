import { createRideVignette } from './world/rideVignette.js'
import { createRitualOverlay, ritualFor } from './ui/ritual.js'
import { buildDayWorld, createCompanion } from './world/index.js'
import { createCampaign } from './game/campaign.js'
import { createPendingStore } from './game/pendingStore.js'
import { playSound as playAudio, setMuted, isMuted, setAmbience } from './game/audio.js'
import { createController } from './game/controller.js'
import { $, h, download } from './ui/dom.js'
import { renderDayPicker, markCurrentDay, renderHud, createFrameHud, toast, clearToasts, playCurtain } from './ui/hud.js'
import { renderModal, showModalError, renderCustoms, renderRealView, renderPhoto, renderDayReport, renderTripReport } from './ui/modals.js'
import { createPendingDrawer } from './ui/pendingDrawer.js'
import { shootPhotos } from './ui/photoShoot.js'

const MUTE_KEY = 'trip-game:muted'
// 使用者還沒操作過頁面時瀏覽器會擋聲音並在主控台警告，先不播
const playSound = name => navigator.userActivation?.hasBeenActive === false ? false : playAudio(name)

function boot() {
  const store = createPendingStore()
  function preference(key) {
    try { return localStorage.getItem(key) === '1' } catch { return false }
  }
  function save(key, value) {
    try { localStorage.setItem(key, value ? '1' : '0') } catch { /* session only */ }
  }
  const pendingKey = 'trip-game:show-pending', minimalKey = 'trip-game:minimal'
  let showPending = preference(pendingKey)
  const campaign = createCampaign({ pendingStore: store, mutePendingReminders: !showPending })
  const settings = $('#settings'), minimal = $('#settings-minimal')
  minimal.checked = preference(minimalKey)
  document.body.classList.toggle('minimal-hud', minimal.checked)
  const rideVignette = createRideVignette(document.body)
  const ritualOverlay = createRitualOverlay(document.body)
  let riding = false, generation = 0, cancelFade = null
  const canvas = $('#scene'), modal = $('#modal'), days = $('#days'), pendingDialog = $('#pending')
  const dialogs = [modal, days, pendingDialog, settings]
  const frameHud = createFrameHud()

  let world = null, companion = null
  let state = campaign.getState()
  let completed = new Set()
  let onTitle = true
  let engineModal = null // 引擎正在等待選擇的 modal id；其他視窗只是展示
  let previews = null, photo = null
  const album = []
  let ending = null // 最近一次結算，關掉視窗後還能再打開

  const controller = createController({
    canvas, joystick: $('#joystick'),
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    getSpeedMultiplier: opts => campaign.getSpeedMultiplier(opts),
    isLuggageStored: () => state.luggageStored,
    onAutoWalkChange(active) {
      $('#compass').classList.toggle('is-auto', active)
      $('.compass-auto').textContent = active ? '⏸ 停止' : '🚶 自動走'
    },
    onFootstep: kind => playSound(kind === 'snow' ? 'step_snow' : 'step_tile'),
    onSlope() {
      if (onTitle || dialogs.some(d => d.open)) return
      const outcome = campaign.onSlopeWithLuggage()
      if (outcome) present(outcome)
    },
    onFrame(frame) { if (!onTitle) frameHud.update(frame, completed) }
  })

  try { setMuted(localStorage.getItem(MUTE_KEY) === '1') } catch { /* 隱私模式不給讀就用預設 */ }

  // ---------- 狀態同步 ----------
  const worldConfig = () => ({ ...store.toWorldConfig(), mutePendingReminders: !showPending })
  const mateName = () => store.get().nicknames.mate
  function targetId() {
    if (state.dayComplete) return null
    if (state.currentDay === 5 && completed.has('d5_shinkansen_gate')) {
      return ['d5_shinkansen_train', 'd5_tsuruga_thunderbird', 'd5_thunderbird_train', 'd5_osaka_exit_gate']
        .find(id => !completed.has(id)) ?? null
    }
    // 已經拖著行李上過展望台，就不再往回指寄物櫃
    const climbed = state.completed.includes('d3_observatory_view')
    const next = state.objectives.find(o => !o.completed && !o.missed &&
      !(o.id === 'd3_coin_locker' && climbed))?.id ?? null
    if (state.currentDay === 1) {
      if (world.activeZone === 'd1_hearton_room' && next?.startsWith('d1_gear_')) return 'd1_leave_room'
      if (world.activeZone === 'd1_uniqlo_store' && (next === 'd1_sleep_finish' || next === 'd1_hotel_hearton')) return 'd1_return_hotel'
    }
    if (world.activeZone === 'd5_omicho' && next !== 'd5_omicho_brunch') return 'd5_walk_to_station'
    if (world.activeZone === 'd6_umeda') return 'd6_metro_ride'
    // 上車前要先領回行李，這一步不在目標清單裡
    return next === 'd3_bus_to_kanazawa' && state.luggageStored ? 'd3_coin_locker' : next
  }
  function sync() {
    state = campaign.getState()
    completed = new Set(state.completed)
    companion?.setAppearance(state.companionAppearance)
    companion?.setLuggageStored(state.luggageStored)
    $('#hud').classList.toggle('has-luggage', !state.luggageStored)
    controller.setWorldState({ clock: state.clock, queue: state.queue, icocaBalance: state.icocaBalance })
    const target = targetId()
    controller.setTarget(target)
    renderHud(state, { targetId: target, targetLabel: world.interactables.find(i => i.id === target)?.label, muted: isMuted(), showPending })
    markCurrentDay(onTitle ? null : state.currentDay)
  }
  function applyVisuals(updates) {
    for (const [id, patch] of Object.entries(updates ?? {})) world.interactables.find(i => i.id === id)?.setVisualState?.(patch)
  }
  function enterDay({ curtain = true } = {}) {
    generation++
    cancelFade?.()
    ritualOverlay.skip()
    rideVignette.skip()
    riding = false
    closeDialogs()
    refreshEnabled()
    clearToasts()
    frameHud.hush()
    frameHud.resetPrompt()
    ending = null
    state = campaign.getState()
    if (state.currentDay <= 4 && !state.completed.includes('d4_photo_spot')) photo = null
    const old = [world, companion]
    world = buildDayWorld(state.currentDay, worldConfig())
    companion = createCompanion(state.companionAppearance)
    controller.setWorld(world, companion)
    for (const item of old) item?.dispose()
    // 帶著足夠餘額進 Day 5 時，儲值目標一開始就是完成
    for (const id of state.completed) applyVisuals({ [id]: { completed: true } })
    sync()
    setAmbience(state.currentDay >= 2 && state.currentDay <= 4 ? 'snow' : 'station')
    if (curtain) playCurtain(state)
  }
  function leaveTitle() {
    onTitle = false
    document.body.classList.remove('is-title')
    $('#title').hidden = true
    $('#hud').inert = false
    refreshEnabled()
  }

  // ---------- 視窗 ----------
  function refreshEnabled() { controller.setEnabled(!riding && !onTitle && !dialogs.some(d => d.open)) }
  function open(dialog) {
    if (dialog !== modal) cancelEngineModal()
    for (const d of dialogs) if (d !== dialog && d.open) d.close()
    if (!dialog.open) dialog.showModal()
    dialog.scrollTop = 0
    refreshEnabled()
  }
  function closeDialogs() { for (const d of dialogs) if (d.open) d.close() }
  /** 關掉目前視窗；引擎還在等選擇就視為「先離開」。 */
  function closeModal() {
    const wasOpen = dialogs.some(d => d.open)
    closeDialogs()
    cancelEngineModal()
    return wasOpen
  }
  modal.addEventListener('close', () => {
    // close 事件是非同步的：換下一個視窗時 modal 可能已經重新打開
    if (!modal.open) cancelEngineModal()
    refreshEnabled()
  })
  function cancelEngineModal() {
    if (!engineModal) return
    const id = engineModal
    engineModal = null
    previews = null
    campaign.applyModalAction(id, 'cancel')
    sync()
  }
  for (const d of [days, pendingDialog, settings]) d.addEventListener('close', refreshEnabled)
  for (const d of dialogs) d.addEventListener('click', event => {
    if (event.target === d && d !== modal) d.close() // 點背景關閉；結算和機台不因誤點消失
  })

  function openPendingDrawer() {
    drawer.render()
    open(pendingDialog)
    pendingDialog.focus()
    return true
  }
  const drawer = createPendingDrawer(pendingDialog, store, { onClose: () => pendingDialog.close() })
  function openDays() { open(days) }

  function openRealView() {
    const view = controller.getView()
    if (!view || onTitle || riding || dialogs.some(d => d.open)) return false
    renderRealView(modal, { view, onClose: closeModal })
    open(modal)
    return true
  }

  function walkFade(label, token, swap) {
    cancelFade?.()
    return new Promise(resolve => {
      const el = document.createElement('div')
      el.style.cssText = 'position:fixed;inset:0;z-index:9997;display:grid;place-items:center;background:#0a1326;color:#f4f8ff;font:700 clamp(16px,2.4vw,24px) system-ui;opacity:0;transition:opacity .24s ease;pointer-events:auto'
      el.textContent = label
      document.body.append(el)
      const timers = []
      const done = () => {
        for (const id of timers) clearTimeout(id)
        timers.length = 0
        if (cancelFade === done) cancelFade = null
        el.remove()
        resolve()
      }
      cancelFade = done
      requestAnimationFrame(() => { if (el.isConnected) el.style.opacity = '1' })
      timers.push(setTimeout(() => {
        if (generation !== token) return done()
        try { swap() } catch (err) { console.error(err); return done() }
        timers.push(setTimeout(() => {
          if (el.isConnected) el.style.opacity = '0'
          timers.push(setTimeout(done, 250))
        }, 160))
      }, 260))
    })
  }

  // ---------- 引擎回傳 → 畫面 ----------
  async function present(outcome, id = null) {
    playSound(outcome.sound)
    applyVisuals(outcome.visualUpdates)
    if (outcome.type === 'dayComplete' || outcome.type === 'tripComplete') ending = outcome
    const ritual = ritualFor(id, outcome)
    const animate = !navigator.webdriver && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const moveNow = () => {
      if (outcome.nextZone) controller.goToZone(outcome.nextZone)
      if (outcome.moveTo) controller.moveNear(outcome.moveTo)
      sync()
    }
    if ((ritual || outcome.ride || outcome.nextZone) && animate) {
      const token = ++generation
      riding = true
      refreshEnabled()
      try {
        if (ritual) {
          await ritualOverlay.play(ritual).catch(console.error)
          if (generation !== token) return
        }
        if (outcome.ride) {
          moveNow()
          await rideVignette.play(outcome.ride).catch(console.error)
          if (generation !== token) return
        } else if (outcome.nextZone) {
          const dest = world.getZone?.(outcome.nextZone)?.title?.split('→')[0]?.trim() || '下一個區域'
          await walkFade(`🚶 步行前往 ${dest}…`, token, moveNow)
          if (generation !== token) return
        } else {
          moveNow()
        }
      } finally {
        if (generation === token) {
          riding = false
          refreshEnabled()
        }
      }
    } else {
      moveNow()
    }
    displayOutcome(outcome, id)
  }
  function displayOutcome(outcome, id) {
    if (outcome.warning) toast({ title: '失溫警告', message: outcome.warning, tone: 'danger' })
    if (outcome.type === 'modal') {
      const spec = outcome.modalSpec
      engineModal = spec.id
      if (spec.kind === 'viewfinder') previews ??= shootPhotos(controller, companion)
      renderModal(modal, spec, { state, mateName: mateName(), message: outcome.message, say: outcome.companionSay, previews, onChoice: choose })
      return open(modal)
    }
    if (outcome.type === 'dayComplete' || outcome.type === 'tripComplete') {
      if (outcome.pitfall) toastFor(outcome)
      ending = outcome
      return showEnding()
    }
    frameHud.say(mateName(), outcome.companionSay)
    if (id === 'd7_customs_kiosk' && outcome.visualUpdates[id]) {
      renderCustoms(modal, { outcome, late: completed.has('d7_baggage_drop'), mateName: mateName(), onClose: closeModal })
      return open(modal)
    }
    if (id === 'd4_photo_spot' && outcome.visualUpdates[id]) {
      renderPhoto(modal, { photo, outcome, mateName: mateName(), onSave: () => download(photo, '兼六園雙人照.jpg'), onClose: closeModal })
      return open(modal)
    }
    toastFor(outcome)
  }
  function toastFor(outcome) {
    toast({ ...outcome, tone: outcome.pitfall ? 'danger' : outcome.error || outcome.sound === 'warning' ? 'warn' : outcome.sound === 'click' ? 'info' : 'good' })
  }
  function showEnding() {
    if (!ending) return
    const common = { message: ending.message, say: ending.companionSay, mateName: mateName(), photo, album, onReplay: replayDay }
    if (ending.type === 'tripComplete') {
      renderTripReport(modal, { ...common, report: campaign.getTripReport(), onRestart: startCampaign, onPending: openPendingDrawer })
    } else renderDayReport(modal, { ...common, photo: state.currentDay === 4 ? photo : null, report: ending.report, labels: Object.fromEntries(state.objectives.map(o => [o.id, o.label])),
      nextLabel: '前往下一天 →', onNext: nextDay })
    open(modal)
  }

  function snapPostcard() {
    if (onTitle || riding || dialogs.some(d => d.open)) return
    playSound('shutter')
    const img = controller.capture({ width: 640 })
    const spot = world?.getZone?.(world.activeZone)?.title?.split('→')[0]?.trim() || state.city
    album.push({ day: state.currentDay, date: state.date, spot, img })
    if (album.length > 12) album.shift()
    const flash = document.createElement('div')
    flash.style.cssText = 'position:fixed;inset:0;z-index:9996;background:#fff;opacity:.75;pointer-events:none;transition:opacity .32s ease'
    document.body.append(flash)
    requestAnimationFrame(() => { flash.style.opacity = '0' })
    setTimeout(() => flash.remove(), 340)
    toast({ title: `📸 明信片已收入相簿（第 ${album.length} 張）`, message: `Day ${state.currentDay} · ${spot}（Day 7 總體檢報告可一次查看下載）`, tone: 'good' })
  }

  function toggleAuto() {
    if (onTitle || riding || dialogs.some(d => d.open)) return
    if (controller.toggleAutoWalk()) playSound('click')
  }

  // ---------- 操作 ----------
  function interact(id = controller.getNearby()?.id) {
    if (riding) return null
    if (onTitle) startCampaign()
    if (!id) return null
    if (state.dayComplete && ending) { showEnding(); return ending }
    closeDialogs()
    cancelEngineModal()
    const outcome = campaign.interact(id)
    present(outcome, id)
    return outcome
  }
  function applyModalAction(id, choice) {
    const wasEngine = engineModal === id
    const outcome = campaign.applyModalAction(id, choice)
    if (outcome.error) {
      if (wasEngine) { playSound(outcome.sound); showModalError(modal, outcome.message) }
      return outcome
    }
    if (outcome.type !== 'modal') {
      if (id === 'd4_photo_spot' && outcome.visualUpdates[id]) photo = previews?.both_yukitsuri ?? null
      engineModal = null
      previews = null
      closeDialogs()
    }
    if (choice === 'cancel' || choice?.action === 'cancel') sync()
    else present(outcome, id)
    return outcome
  }
  const choose = choice => applyModalAction(engineModal, choice)

  function startCampaign() {
    campaign.startCampaign()
    engineModal = previews = photo = null
    leaveTitle()
    enterDay()
    return getState()
  }
  function loadDay(day, overrides) {
    campaign.loadDay(day, overrides)
    engineModal = previews = photo = null
    leaveTitle()
    enterDay()
    return getState()
  }
  function nextDay() {
    if (!campaign.nextDay()) return false
    enterDay()
    return getState()
  }
  function replayDay() {
    campaign.replayDay()
    engineModal = previews = null
    leaveTitle()
    enterDay()
    return getState()
  }
  function getState() {
    const { x, y, z, yaw, zone } = controller.getPose()
    return { ...campaign.getState(), zone, playerPos: { x, y, z, yaw }, nearbyInteractable: controller.getNearby()?.id ?? null, modal: engineModal, onTitle }
  }

  // ---------- 待補齊資料即時套用 ----------
  store.subscribe(() => {
    world.updatePending(worldConfig())
    sync()
  })

  // ---------- 輸入 ----------
  const typing = target => target?.closest?.('input:not([type=checkbox], [type=radio]), textarea, select')
  addEventListener('keydown', event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat || typing(event.target)) return
    const openDialog = dialogs.find(d => d.open)
    if (event.code === 'Tab' && !event.shiftKey && (!openDialog || openDialog === pendingDialog)) {
      event.preventDefault()
      if (openDialog) pendingDialog.close()
      else openPendingDrawer()
      return
    }
    if (event.code === 'KeyM' && (!openDialog || openDialog === days)) {
      if (openDialog) days.close()
      else if (!onTitle) openDays()
      return
    }
    if (openDialog || onTitle) return
    if (event.code === 'KeyH') {
      event.preventDefault()
      $('#objectives').open = !$('#objectives').open
    } else if (event.code === 'KeyV') { event.preventDefault(); openRealView()
    } else if (event.code === 'KeyG') { event.preventDefault(); toggleAuto()
    } else if (event.code === 'KeyP') { event.preventDefault(); snapPostcard()
    } else if (event.code === 'KeyE') { event.preventDefault(); interact() }
    else if (event.code === 'Space' && !event.target.closest?.('button, summary')) { event.preventDefault(); interact() }
  })
  // 鎖定滑鼠時看不到游標，左鍵就是互動；剛取得鎖定的那一下不算
  canvas.addEventListener('mousedown', event => {
    if (event.button === 0 && document.pointerLockElement === canvas && !dialogs.some(d => d.open)) interact()
  })
  // 滑鼠按過的按鈕不留焦點，空白鍵才會回到「互動」
  $('#hud').addEventListener('click', event => { if (event.detail > 0) document.activeElement?.blur?.() })

  const on = (selector, fn) => $(selector).addEventListener('click', () => fn())
  on('#prompt', interact)
  on('#touch-interact', interact)
  on('#btn-view', openRealView)
  on('#btn-report', showEnding)
  on('#btn-start', startCampaign)
  on('#btn-restart', startCampaign)
  on('#btn-title-pending', openPendingDrawer)
  on('#btn-settings', () => open(settings))
  on('#settings [data-close]', () => settings.close())
  on('#btn-edit-pending', openPendingDrawer)
  on('#btn-days', openDays)
  on('#btn-snap', snapPostcard)
  on('#compass', toggleAuto)
  $('#settings-sound').addEventListener('change', event => {
    setMuted(!event.target.checked)
    save(MUTE_KEY, isMuted())
    playSound('click')
    sync()
  })
  minimal.addEventListener('change', () => {
    document.body.classList.toggle('minimal-hud', minimal.checked)
    save(minimalKey, minimal.checked)
  })
  $('#settings-pending').addEventListener('change', event => {
    showPending = event.target.checked
    save(pendingKey, showPending)
    campaign.setMutePendingReminders(!showPending)
    world.updatePending(worldConfig())
    sync()
  })
  on('#days [data-close]', () => days.close())
  for (const root of document.querySelectorAll('[data-day-picker]')) {
    renderDayPicker(root, (day, bare) => loadDay(day, bare ? { winterGear: false } : {}))
  }
  if (matchMedia('(max-width: 760px), (max-height: 520px)').matches) $('#objectives').open = false

  enterDay({ curtain: false })
  refreshEnabled()
  controller.start()

  window.__TRIP_GAME__ = {
    getState, loadDay, startCampaign, nextDay, replayDay, interact, applyModalAction, closeModal,
    openPendingDrawer,
    listInteractables: () => world.interactables.map(i => ({ id: i.id, label: i.label, sublabel: i.sublabel, kind: i.kind, position: [...i.position], completed: completed.has(i.id) })),
    moveNear: id => controller.moveNear(id),
    updatePendingConfig(patch) { store.update(patch); return getState() }
  }
}

try { boot() } catch (error) {
  console.error(error)
  $('#title').replaceChildren(h('div', { class: 'fatal' }, h('h1', {}, '3D 畫面開不起來'),
    h('p', {}, '這個瀏覽器沒有啟用 WebGL。請打開瀏覽器設定裡的「硬體加速」，或改用最新版 Chrome、Edge、Safari。')))
}
