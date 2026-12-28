import * as T from 'three'
import { paint } from './materials.js'

// 夜間街景用的樓面。每種樓面一張可重複的貼圖，同一種樓面的牆全部併成一個網格，
// 所以整條街的大樓只多幾次繪製。窗光直接畫在貼圖上，不靠燈光計算。
const random = seed => () => {
  seed = seed + 0x6d2b79f5 | 0
  let t = Math.imul(seed ^ seed >>> 15, seed | 1)
  t ^= t + Math.imul(t ^ t >>> 7, t | 61)
  return ((t ^ t >>> 14) >>> 0) / 4294967296
}
const pick = (r, list) => list[Math.floor(r() * list.length)]

const draw = {
  // 辦公大樓：一層一層橫向的燈帶，多半只有幾段還亮著
  office(c, W, H, r) {
    c.fillStyle = '#141a26'; c.fillRect(0, 0, W, H)
    const floors = 8, bays = 16, fh = H / floors, bw = W / bays
    for (let f = 0; f < floors; f++) {
      let lit = false
      const busy = pick(r, [.12, .3, .55]), tone = pick(r, ['#dcecf4', '#c4dbe6', '#ffe3ae'])
      for (let b = 0; b < bays; b++) {
        if (b % 2 === 0) lit = r() < busy
        c.fillStyle = lit ? tone : pick(r, ['#1d2738', '#202c40', '#1a2333'])
        c.globalAlpha = lit ? .72 + r() * .28 : 1
        c.fillRect(b * bw + 3, f * fh + fh * .2, bw - 5, fh * .56)
        c.globalAlpha = 1
      }
      c.fillStyle = '#2a3344'; c.fillRect(0, f * fh + fh * .9, W, fh * .05)
    }
  },
  // KITTE 大阪：外牆是一根根直立的淺灰格柵，後面透出冷白色燈帶
  louvre(c, W, H, r) {
    c.fillStyle = '#1b2028'; c.fillRect(0, 0, W, H)
    const floors = 7, fh = H / floors
    for (let f = 0; f < floors; f++) {
      for (let x = 0; x < W;) {
        const w = 40 + r() * 150
        if (r() < .42) { c.fillStyle = pick(r, ['#8fa9b2', '#a3b4b5', '#5f7883']); c.fillRect(x, f * fh + fh * .34, w, fh * .22) }
        x += w
      }
    }
    for (let x = 2; x < W; x += 11) {
      c.fillStyle = pick(r, ['#8b9197', '#737a82', '#5d646d', '#9da2a5'])
      const top = r() * H
      c.fillRect(x, 0, 4, H)
      c.fillStyle = '#343b45'; c.fillRect(x, top, 4, 30 + r() * 80)
    }
    c.fillStyle = '#5b626b'; for (let f = 0; f < floors; f += 2) c.fillRect(0, f * fh, W, 5)
  },
  // 哈頓西梅田：磚粉色牆面、每房一扇方窗
  hotel(c, W, H, r) {
    c.fillStyle = '#7d5a50'; c.fillRect(0, 0, W, H)
    c.fillStyle = '#6f4e46'; for (let y = 0; y < H; y += 16) c.fillRect(0, y, W, 1)
    const floors = 8, rooms = 7, fh = H / floors, rw = W / rooms
    for (let f = 0; f < floors; f++) for (let b = 0; b < rooms; b++) {
      const x = b * rw + rw * .2, y = f * fh + fh * .16, w = rw * .6, h = fh * .5, on = r() < .42
      c.fillStyle = '#3a2c2a'; c.fillRect(x - 4, y - 4, w + 8, h + 8)
      c.fillStyle = on ? pick(r, ['#ffd998', '#ffe7ba', '#f3c27e']) : '#1c2230'; c.fillRect(x, y, w, h)
      if (on) { c.fillStyle = '#c99a63'; c.fillRect(x, y, w * .16, h); c.fillRect(x + w * .84, y, w * .16, h) }
      c.fillStyle = '#4a3a36'; c.fillRect(x + w / 2 - 2, y, 4, h)
    }
  },
  // 一樓：亮著暖光的落地窗，裡面隱約有架子和人影
  shopfront(c, W, H, r) {
    c.fillStyle = '#23262d'; c.fillRect(0, 0, W, H)
    const bays = 8, bw = W / bays
    for (let b = 0; b < bays; b++) {
      const x = b * bw + 7, w = bw - 14, y = H * .24, h = H * .7, g = c.createLinearGradient?.(0, y, 0, y + h)
      if (g) { g.addColorStop(0, '#fff0cf'); g.addColorStop(.55, '#e8c48b'); g.addColorStop(1, '#8a6a48') }
      c.fillStyle = b % 4 === 3 ? '#39404b' : g ?? '#e8c48b'; c.fillRect(x, y, w, h)
      if (b % 4 !== 3) {
        for (let s = 0; s < 3; s++) { c.fillStyle = '#a57f54'; c.fillRect(x, y + h * (.42 + s * .17), w * .45, 4) }
        if (r() < .4) { const p = x + w * (.2 + r() * .6); c.fillStyle = '#4b3a30'; c.beginPath(); c.arc(p, y + h * .47, 7, 0, 7); c.fill(); c.fillRect(p - 9, y + h * .53, 18, h * .44) }
      }
      c.fillStyle = '#14171d'; c.fillRect(x + w / 2 - 2, y, 4, h)
    }
    c.fillStyle = '#1c2f55'; c.fillRect(0, H * .1, W, H * .12)
  },
  // 白天的遠景大樓：玻璃反光，不開燈
  day(c, W, H, r) {
    c.fillStyle = '#6d7f94'; c.fillRect(0, 0, W, H)
    for (let f = 0; f < 8; f++) for (let b = 0; b < 16; b++) {
      c.fillStyle = pick(r, ['#8ea3b8', '#9db1c4', '#7f94aa']); c.fillRect(b * W / 16 + 3, f * H / 8 + 12, W / 16 - 5, H / 8 - 26)
    }
  }
}
// 一張貼圖涵蓋的實際大小（公尺）
const tile = { office: [32, 28], louvre: [26, 28], hotel: [21, 23.2], shopfront: [20, 4.8], day: [32, 28] }

/**
 * walls: [{ x, z, w, d, y, h, turn, sides }]，w／d 是寬和深，y 是底部高度；
 * sides 取 n(-z)、s(+z)、w(-x)、e(+x)，預設四面都有。屋頂從地面看不到，不畫。
 */
export function facades(style, walls, { dim = 1, fog = true } = {}) {
  const pos = [], uv = [], col = [], idx = [], [tw, th] = tile[style]
  walls.forEach(({ x, z, w, d, y = 0, h, turn = 0, sides = 'nswe' }, i) => {
    const c = Math.cos(turn), s = Math.sin(turn), a = w / 2, b = d / 2
    const faces = { s: [-a, b, a, b], n: [a, -b, -a, -b], e: [a, b, a, -b], w: [-a, -b, -a, b] }
    ;[...sides].forEach((k, j) => {
      const [x0, z0, x1, z1] = faces[k], len = Math.hypot(x1 - x0, z1 - z0), n = pos.length / 3
      const u0 = ((i * 5 + j * 3) % 16) / 16, v0 = y ? ((i * 3) % 8) / 8 : 0, shade = dim * (k === 's' || k === 'n' ? 1 : .8)
      for (const [px, pz, py, u, v] of [[x0, z0, 0, 0, 0], [x1, z1, 0, len / tw, 0], [x1, z1, h, len / tw, h / th], [x0, z0, h, 0, h / th]]) {
        pos.push(x + px * c + pz * s, y + py, z - px * s + pz * c); uv.push(u0 + u, v0 + v); col.push(shade, shade, shade)
      }
      idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
    })
  })
  const g = new T.BufferGeometry()
  g.setAttribute('position', new T.Float32BufferAttribute(pos, 3))
  g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  g.setAttribute('color', new T.Float32BufferAttribute(col, 3))
  g.setIndex(idx); g.computeVertexNormals()
  const size = style === 'shopfront' ? [1024, 256] : [1024, 1024]
  const map = paint(...size, c => draw[style](c, ...size, random(style.length * 977 + 5)))
  map.wrapS = map.wrapT = T.RepeatWrapping
  const mesh = new T.Mesh(g, new T.MeshBasicMaterial({ map, vertexColors: true, fog }))
  mesh.name = 'facade-' + style
  mesh.userData.unshaded = true
  return mesh
}
