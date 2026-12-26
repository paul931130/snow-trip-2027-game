// 待補齊任務卡抽屜：每次輸入都直接寫回 pendingStore，沒有另外的「儲存」步驟。
import { h, download } from './dom.js'
import { HOTEL_KEYS, PENDING_ITEMS, isResolved } from '../game/pendingStore.js'

// 和匯入支援的格式一致；SVG 能存卻匯不回來，所以一開始就擋下
const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif', 'image/bmp']
const TIMES = [['pending', '待確認'], ['09:00', '09:00'], ['10:30', '10:30'], ['custom', '自訂']]

export function createPendingDrawer(root, store, { onClose }) {
  const urls = new Map()
  let status, body, importing = false

  const say = (text, error = false) => {
    status.textContent = text
    status.classList.toggle('is-error', error)
  }
  const saved = () => say(store.persistent ? '已存在這台裝置。' : '這個瀏覽器不允許存檔，關掉分頁就會消失，請先匯出。', !store.persistent)
  const save = patch => { store.update(patch); saved(); badges() }
  function badges() {
    const data = store.get()
    for (const el of body.querySelectorAll('[data-badge]')) {
      const done = isResolved(data, el.dataset.badge)
      el.textContent = done ? '已確認' : '待確認'
      el.classList.toggle('is-done', done)
    }
  }
  const release = key => { if (urls.has(key)) URL.revokeObjectURL(urls.get(key)); urls.delete(key) }

  async function showImage(key, box) {
    const blob = await store.getImage(key).catch(() => null)
    if (!box.isConnected) return // 抽屜已重新產生，網址歸新畫面管
    release(key)
    if (blob) urls.set(key, URL.createObjectURL(blob))
    const pick = h('input', { type: 'file', accept: IMAGE_TYPES.join(), class: 'visually-hidden', onchange: async event => {
      const file = event.target.files[0]
      if (!file) return
      if (!IMAGE_TYPES.includes(file.type)) return say('請選擇 PNG、JPG 或 WebP 圖片。', true)
      try {
        await store.setImage(key, file)
        await showImage(key, box)
        const kept = !!store.imagesPersistent
        say(kept ? '截圖已存在這台裝置，不會上傳。' : '這個瀏覽器不能保存圖片，重新整理後截圖會消失，請先匯出。', !kept)
      }
      catch (error) { say(error.message || '截圖存不進去，請換一張較小的圖片。', true) }
    } })
    box.replaceChildren(
      blob ? h('a', { href: urls.get(key), target: '_blank', rel: 'noopener', title: '看原圖' }, h('img', { src: urls.get(key), alt: '住宿截圖預覽' })) : h('span', { class: 'shot-empty' }, '還沒有截圖'),
      h('div', { class: 'shot-actions' }, h('label', { class: 'secondary' }, pick, blob ? '換一張' : '加入住宿截圖'),
        blob && h('button', { type: 'button', class: 'secondary', onclick: async () => {
          try { await store.removeImage(key); await showImage(key, box); say('截圖已移除。') } catch { say('截圖移除失敗，請再試一次。', true) }
        } }, '移除截圖')))
  }
  const card = (item, ...content) => h('section', { class: 'pending-card' },
    h('h3', {}, item.title, h('span', { class: 'badge', 'data-badge': item.key })), content)

  function hotel(item, data) {
    const shot = h('div', { class: 'shot', 'data-shot': item.key })
    return card(item,
      h('label', {}, '住宿名稱', h('input', { type: 'text', name: item.key, maxlength: 60, value: data[item.key].name, autocomplete: 'off', placeholder: '填好後，場景裡的招牌會跟著換',
        oninput: e => save({ [item.key]: { name: e.target.value } }) })),
      h('label', {}, '入住備註', h('textarea', { name: item.key + 'Note', maxlength: 400, rows: 2, value: data[item.key].note, placeholder: '入住時間、交通方式、早餐…',
        oninput: e => save({ [item.key]: { note: e.target.value } }) })),
      shot)
  }
  function time(item, data) {
    const custom = h('input', { type: 'time', name: 'kimonoCustom', value: data.kimonoTime.custom, 'aria-label': '自訂時間', disabled: data.kimonoTime.status !== 'custom',
      oninput: e => save({ kimonoTime: { custom: e.target.value } }) })
    return card(item, h('fieldset', { class: 'choice choice--inline' }, h('legend', { class: 'visually-hidden' }, '和服時段'),
      TIMES.map(([value, label]) => h('label', {}, h('input', { type: 'radio', name: 'kimonoTime', value, checked: data.kimonoTime.status === value,
        onchange: () => { custom.disabled = value !== 'custom'; save({ kimonoTime: { status: value } }); if (value === 'custom') custom.focus() } }), h('span', {}, label)))), custom)
  }
  function price(item, data) {
    const confirmed = h('input', { type: 'checkbox', name: 'kimonoConfirmed', checked: data.kimonoPrice.confirmed, disabled: !data.kimonoPrice.amount,
      onchange: e => save({ kimonoPrice: { confirmed: e.target.checked } }) })
    return card(item, h('label', {}, '雙人總額（日圓）', h('input', { type: 'number', name: 'kimonoPrice', min: 1, max: 9999999, step: 1, inputmode: 'numeric', value: data.kimonoPrice.amount ?? '',
      oninput: e => {
        // 改了金額就要重新確認，避免舊的「已確認」套到新數字上
        save({ kimonoPrice: { amount: e.target.value, confirmed: false } })
        confirmed.checked = false
        confirmed.disabled = store.get().kimonoPrice.amount === null
      } })), h('label', { class: 'check' }, confirmed, h('span', {}, '已跟店家確認這個金額')))
  }

  async function exportFile() {
    try {
      const url = URL.createObjectURL(new Blob([await store.exportJSON()], { type: 'application/json' }))
      download(url, '待補齊任務卡.json')
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      say('已匯出。檔案裡有住宿名稱和截圖，分享前先確認內容。')
    } catch { say('匯出失敗，請再試一次。', true) }
  }
  async function importFile(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    // 匯入會整份取代文字，期間鎖住欄位，才不會蓋掉正在輸入的內容
    importing = true
    root.querySelector('.dialog-foot').inert = body.inert = true
    let failure = null
    try { await store.importJSON(await file.text()) } catch (error) { failure = error.message || '匯入失敗。' }
    importing = false
    render()
    say(failure ?? '已匯入，場景也更新了。檔案裡沒附截圖的住宿，會保留原本的截圖，請核對。', !!failure)
  }

  let resetArmed = false
  async function resetAll(btn) {
    if (!resetArmed) {
      resetArmed = true
      btn.textContent = '再按一次確認清空'
      say('再按一次「確認清空」，就會把五項待補齊與截圖還原成預設值。', true)
      return
    }
    resetArmed = false
    store.reset()
    for (const key of HOTEL_KEYS) await store.removeImage(key).catch(() => {})
    render()
    say('已還原成預設的 5 項待補齊狀態。')
  }

  function render() {
    resetArmed = false
    const data = store.get()
    status = h('p', { class: 'drawer-status', role: 'status' })
    body = h('div', { class: 'drawer-body' },
      PENDING_ITEMS.map(item => HOTEL_KEYS.includes(item.key) ? hotel(item, data) : item.kind === 'time' ? time(item, data) : price(item, data)),
      h('section', { class: 'pending-card' }, h('h3', {}, '遊戲裡的稱呼'), h('label', {}, '旅伴的暱稱', h('input', { type: 'text', name: 'mate', maxlength: 12, autocomplete: 'off',
        value: data.nicknames.mate, oninput: e => save({ nicknames: { mate: e.target.value } }) }))))
    const resetBtn = h('button', { type: 'button', class: 'secondary', onclick: () => resetAll(resetBtn) }, '重設預設值')
    root.replaceChildren(
      h('header', { class: 'dialog-head' }, h('h2', { id: 'pending-title' }, '📋 待補齊任務卡'), h('button', { type: 'button', class: 'close', onclick: onClose, 'aria-label': '關閉' }, '✕')),
      h('p', { class: 'dialog-note' }, '邊填邊存，招牌、對話和 Day 4 的時間會馬上跟著變。資料只留在這台裝置。'),
      body,
      h('footer', { class: 'dialog-foot' }, status,
        h('button', { type: 'button', class: 'secondary', onclick: exportFile }, '匯出 JSON'),
        h('label', { class: 'secondary' }, h('input', { type: 'file', accept: '.json,application/json', class: 'visually-hidden', onchange: importFile }), '匯入 JSON'),
        resetBtn))
    root.querySelector('.dialog-foot').inert = body.inert = importing
    badges()
    for (const box of body.querySelectorAll('[data-shot]')) showImage(box.dataset.shot, box)
  }
  return { render, dispose() { for (const key of [...urls.keys()]) release(key) } }
}
