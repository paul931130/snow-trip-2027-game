// 行前待補齊資料：文字存 localStorage，截圖存 IndexedDB，全部只留在本機。

export const STORAGE_KEY = 'trip-game:pending:v1'
export const HOTEL_KEYS = ['takayamaHotel', 'kanazawaHotel', 'osakaBayHotel']
export const MAX_IMAGE_BYTES = 12 * 1024 * 1024

export const PENDING_ITEMS = [
  { key: 'takayamaHotel', kind: 'hotel', title: '高山 1/9 住宿', fallback: '高山住宿（1/9 待補齊）', day: 2 },
  { key: 'kanazawaHotel', kind: 'hotel', title: '金澤 1/10–1/11 住宿', fallback: '金澤住宿（1/10–11 待補齊）', day: 3 },
  { key: 'osakaBayHotel', kind: 'hotel', title: '大阪灣 1/12–1/13 住宿', fallback: '大阪灣住宿（1/12–13 待補齊）', day: 5 },
  { key: 'kimonoTime', kind: 'time', title: '1/11 花戀和服＋攝影時間', fallback: '09:00／10:30 待確認', day: 4 },
  { key: 'kimonoPrice', kind: 'price', title: '1/11 花戀和服＋攝影金額', fallback: '待確認', day: 4 }
]

export function defaultPending() {
  return {
    takayamaHotel: { name: '', note: '' },
    kanazawaHotel: { name: '', note: '' },
    osakaBayHotel: { name: '', note: '' },
    kimonoTime: { status: 'pending', custom: '' },
    kimonoPrice: { amount: null, confirmed: false },
    nicknames: { you: '你', mate: '旅伴' }
  }
}

const isObject = v => v !== null && typeof v === 'object' && !Array.isArray(v)
const text = (v, max) => String(v ?? '').replace(/[\u0000-\u001f\u007f]/g, ' ').slice(0, max)

/** '9:05' -> '09:05'；格式不對回傳 ''。 */
export function parseTime(value) {
  const m = /^\s*(\d{1,2}):(\d{2})\s*$/.exec(String(value ?? ''))
  if (!m || Number(m[1]) > 23 || Number(m[2]) > 59) return ''
  return m[1].padStart(2, '0') + ':' + m[2]
}

function parseAmount(value) {
  if (value === null || value === undefined || value === '') return null
  const n = Math.round(Number(String(value).replace(/[,¥￥\s]/g, '')))
  return Number.isFinite(n) && n > 0 && n <= 9_999_999 ? n : null
}

/** 合併一份 patch。旅館可給字串；時間可給 '10:30'；金額可給數字（視為已確認）。 */
export function mergePending(current, patch = {}) {
  const next = structuredClone(current)
  if (!isObject(patch)) return next
  for (const key of HOTEL_KEYS) {
    if (!(key in patch)) continue
    const v = patch[key]
    if (isObject(v)) {
      if ('name' in v) next[key].name = text(v.name, 60)
      if ('note' in v) next[key].note = text(v.note, 400)
    } else next[key].name = text(v, 60)
  }
  if ('kimonoTime' in patch) {
    const v = patch.kimonoTime
    if (isObject(v)) {
      if ('status' in v) {
        next.kimonoTime.status = ['pending', '09:00', '10:30', 'custom'].includes(v.status) ? v.status : 'pending'
      }
      if ('custom' in v) next.kimonoTime.custom = parseTime(v.custom)
    } else {
      const t = parseTime(v)
      if (t === '09:00' || t === '10:30') next.kimonoTime = { status: t, custom: '' }
      else next.kimonoTime = t ? { status: 'custom', custom: t } : { status: 'pending', custom: '' }
    }
  }
  if ('kimonoPrice' in patch) {
    const v = patch.kimonoPrice
    if (isObject(v)) {
      if ('amount' in v) next.kimonoPrice.amount = parseAmount(v.amount)
      if ('confirmed' in v) next.kimonoPrice.confirmed = v.confirmed === true
    } else {
      const amount = parseAmount(v)
      next.kimonoPrice = { amount, confirmed: amount !== null }
    }
  }
  if (isObject(patch.nicknames)) {
    for (const [who, fallback] of [['you', '你'], ['mate', '旅伴']]) {
      if (who in patch.nicknames) next.nicknames[who] = text(patch.nicknames[who], 12).trim() || fallback
    }
  }
  return next
}

/** 已確認的和服時段（'HH:MM'），未確認回傳 null。 */
export function kimonoSlot(data) {
  const { status, custom } = data.kimonoTime
  if (status === 'custom') return parseTime(custom) || null
  return status === 'pending' ? null : status
}

export function isResolved(data, key) {
  if (HOTEL_KEYS.includes(key)) return data[key].name.trim() !== ''
  if (key === 'kimonoTime') return kimonoSlot(data) !== null
  if (key === 'kimonoPrice') return data.kimonoPrice.confirmed && data.kimonoPrice.amount > 0
  return false
}

export function displayValue(data, key) {
  const item = PENDING_ITEMS.find(i => i.key === key)
  if (HOTEL_KEYS.includes(key)) return data[key].name.trim() || item.fallback
  if (key === 'kimonoTime') return kimonoSlot(data) ?? item.fallback
  const { amount, confirmed } = data.kimonoPrice
  return amount ? `¥${amount.toLocaleString('en-US')}${confirmed ? '' : '（待確認）'}` : item.fallback
}

/** 全部 5 項與狀態。 */
export const listItems = data => PENDING_ITEMS.map(item => ({
  ...item, resolved: isResolved(data, item.key), value: displayValue(data, item.key)
}))
/** 只列尚未確認的項目。 */
export const listUnresolved = data => listItems(data).filter(i => !i.resolved)

/**
 * 轉成 world.updatePending() 要的形狀。world 端用 Object.assign 淺合併，
 * 所以每次都送齊 5 個 key，清空欄位才會把招牌還原成預設字樣。
 */
export function toWorldConfig(data) {
  return {
    takayamaHotel: data.takayamaHotel.name.trim(),
    kanazawaHotel: data.kanazawaHotel.name.trim(),
    osakaBayHotel: data.osakaBayHotel.name.trim(),
    kimonoTime: kimonoSlot(data) ?? 'pending',
    kimonoPrice: { amount: data.kimonoPrice.amount, confirmed: data.kimonoPrice.confirmed }
  }
}

function browserStorage() {
  try { return globalThis.localStorage ?? null } catch { return null }
}

function browserIndexedDB() {
  try { return globalThis.indexedDB ?? null } catch { return null }
}

/** IndexedDB 圖片庫；沒有 IndexedDB（Node、隱私模式）時退回記憶體。 */
export function createImageStore(idb = browserIndexedDB()) {
  const memory = new Map()
  let opening = null
  function open() {
    opening ??= new Promise((resolve, reject) => {
      const req = idb.open('trip-game-pending', 1)
      req.onupgradeneeded = () => req.result.createObjectStore('images')
      req.onsuccess = () => resolve(req.result)
      req.onerror = req.onblocked = () => reject(req.error ?? new Error('IndexedDB 無法開啟'))
    })
    return opening
  }
  async function run(mode, action) {
    const db = await open()
    return new Promise((resolve, reject) => {
      const tx = db.transaction('images', mode)
      const req = action(tx.objectStore('images'))
      tx.oncomplete = () => resolve(req.result)
      tx.onerror = tx.onabort = () => reject(tx.error ?? new Error('截圖儲存失敗'))
    })
  }
  if (!idb) return {
    persistent: false,
    async get(key) { return memory.get(key) ?? null },
    async put(key, blob) { memory.set(key, blob) },
    async remove(key) { memory.delete(key) }
  }
  return {
    persistent: true,
    async get(key) { return (await run('readonly', s => s.get(key))) ?? null },
    async put(key, blob) { await run('readwrite', s => s.put(blob, key)) },
    async remove(key) { await run('readwrite', s => s.delete(key)) }
  }
}

async function blobToDataUrl(blob) {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += 0x8000) binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000))
  return `data:${blob.type};base64,${btoa(binary)}`
}
function dataUrlToBlob(url) {
  const m = /^data:(image\/(?:png|jpeg|webp|gif|avif|bmp));base64,([A-Za-z0-9+/=]+)$/.exec(String(url))
  if (!m) return null
  try {
    return new Blob([Uint8Array.from(atob(m[2]), c => c.charCodeAt(0))], { type: m[1] })
  } catch { return null }
}

export function createPendingStore({ storage = browserStorage(), images = createImageStore() } = {}) {
  const listeners = new Set()
  let data = defaultPending()
  let persistent = !!storage
  try {
    const raw = storage?.getItem(STORAGE_KEY)
    if (raw) data = mergePending(data, JSON.parse(raw))
  } catch { /* 存檔毀損時從預設值開始 */ }

  function commit(next) {
    data = next
    try { storage?.setItem(STORAGE_KEY, JSON.stringify(data)) } catch { persistent = false }
    for (const fn of listeners) fn(data)
    return data
  }
  const hotelOnly = key => {
    if (!HOTEL_KEYS.includes(key)) throw new RangeError('只有住宿項目可以附截圖')
  }

  const store = {
    get: () => structuredClone(data),
    get persistent() { return persistent },
    get imagesPersistent() { return images.persistent !== false },
    update: patch => structuredClone(commit(mergePending(data, patch))),
    reset: () => structuredClone(commit(defaultPending())),
    unresolvedCount: () => listUnresolved(data).length,
    items: () => listItems(data),
    toWorldConfig: () => toWorldConfig(data),
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn) },

    async setImage(key, blob) {
      hotelOnly(key)
      if (!/^image\//.test(blob?.type ?? '')) throw new TypeError('請選擇圖片檔（PNG、JPG、WebP）')
      if (blob.size > MAX_IMAGE_BYTES) throw new RangeError('圖片超過 12 MB，請先縮小再附上')
      await images.put(key, blob)
    },
    async getImage(key) { hotelOnly(key); return images.get(key) },
    async removeImage(key) { hotelOnly(key); await images.remove(key) },

    async exportJSON({ includeImages = true } = {}) {
      const out = { format: 'trip-game-pending', version: 1, data: structuredClone(data), images: {} }
      if (includeImages) for (const key of HOTEL_KEYS) {
        const blob = await images.get(key)
        if (blob) out.images[key] = await blobToDataUrl(blob)
      }
      return JSON.stringify(out, null, 2)
    },
    /** 匯入會取代目前文字；檔案內有截圖才覆蓋截圖。 */
    async importJSON(json) {
      let parsed
      try { parsed = JSON.parse(json) } catch { throw new SyntaxError('這不是有效的 JSON 檔') }
      if (!isObject(parsed) || parsed.format !== 'trip-game-pending' || !isObject(parsed.data)) {
        throw new TypeError('這不是本遊戲匯出的待補齊檔案')
      }
      for (const key of HOTEL_KEYS) {
        const blob = parsed.images?.[key] ? dataUrlToBlob(parsed.images[key]) : null
        if (blob && blob.size <= MAX_IMAGE_BYTES) await images.put(key, blob)
      }
      return structuredClone(commit(mergePending(defaultPending(), parsed.data)))
    }
  }
  return store
}
