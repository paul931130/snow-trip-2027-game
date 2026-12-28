const rituals = new Map([
  ['d1_tpe_checkin', ['luggage_drop', '桃園機場', '行李託運', 'KIX']],
  ['d7_baggage_drop', ['luggage_drop', '關西機場', '行李託運', 'TPE']],
  ['d1_hotel_hearton', ['luggage_drop', '哈頓西梅田', '行李寄放']],
  ['d2_takayama_hotel', ['luggage_drop', '高山住宿', '行李寄放']],
  ['d3_coin_locker', ['locker', '白川鄉巴士站', '寄放行李']],
  ['d1_tpe_security', ['security', '桃園機場', '出境安檢']],
  ['d7_security_boarding', ['security', '關西機場', '回程安檢']],
  ['d1_tpe_gate_scan', ['scan_pass', '桃園機場 登機門', '登機證掃描驗票']],
  ['d7_kix_gate_scan', ['scan_pass', '關西機場 Gate 22', '登機證掃描驗票']],
  ['d1_board_plane', ['seatbelt', '客艙座位 14A', '繫上安全帶準備起飛']],
  ['d7_return_flight', ['seatbelt', '客艙座位 14A', '繫上安全帶準備起飛']],
  ['d1_kix_immigration', ['scan_pass', '關西機場', '入境審查 QR 掃描']],
  ['d1_kix_baggage', ['baggage', '關西機場', '行李轉盤提領']],
  ['d1_kix_customs', ['scan_pass', '關西機場', '海關電子申報通關']],
  ['d1_osaka_umekita_exit', ['icoca_gate', 'JR 大阪站 B2', '梅北地下口出站']],
  ['d1_haruka_gate', ['icoca_gate', '關西空港站', 'HARUKA 進站刷票']],
  ['d5_shinkansen_gate', ['icoca_gate', '金澤站', '北陸新幹線進站']],
  ['d5_tsuruga_thunderbird', ['icoca_gate', '敦賀站', '轉乘特急雷鳥']],
  ['d5_osaka_exit_gate', ['icoca_gate', '大阪站', '出站扣款驗票']],
  ['d3_bus_to_shirakawa', ['scan_pass', '高山濃飛巴士', '出示預約票券上車']],
  ['d3_bus_to_kanazawa', ['scan_pass', '白川鄉巴士站', '出示預約票券上車']]
])

export function ritualFor(id, outcome) {
  const entry = rituals.get(id)
  if (!entry || outcome?.error || outcome?.type === 'modal' || outcome?.pitfall) return null
  const [kind, subtitle, title, destination] = entry
  if (kind === 'luggage_drop') return { kind, title, subtitle, destination }
  if (kind === 'locker') {
    const stored = outcome?.visualUpdates?.d3_coin_locker?.stored ?? true
    return { kind, subtitle, stored, title: stored ? title : '取回行李' }
  }
  return { kind, title, subtitle }
}

export function createRitualOverlay(containerEl) {
  let finish
  const skip = () => finish?.()
  async function play(opts = {}) {
    skip()
    if (!containerEl || typeof document === 'undefined' || typeof window === 'undefined' ||
        opts.reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const paint = scenes[opts.kind]
    if (!paint) return
    const canvas = document.createElement('canvas')
    canvas.width = 800
    canvas.height = 420
    canvas.style.cssText = 'display:block;width:100%;height:auto;border-radius:16px'
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const panel = document.createElement('button')
    panel.type = 'button'
    panel.style.cssText = 'position:fixed;inset:0;z-index:9998;width:100%;height:100%;display:grid;place-items:center;padding:0;border:0;background:#020a17b8;backdrop-filter:blur(7px);color:white;cursor:pointer;font:600 14px system-ui'
    const card = document.createElement('span')
    card.style.cssText = 'box-sizing:border-box;width:min(840px,94vw,150vh);padding:clamp(8px,2vmin,20px);border-radius:24px;border:1px solid #c8efff55;background:linear-gradient(135deg,#769bb84d,#10243791);box-shadow:0 24px 80px #0008,inset 0 1px #ffffff26'
    const heading = document.createElement('span')
    heading.style.cssText = 'display:block;text-align:left;margin:0 6px 1.5vmin;font-size:clamp(15px,3vmin,23px)'
    heading.textContent = opts.subtitle + '  /  ' + opts.title
    const hint = document.createElement('span')
    hint.style.cssText = 'display:block;text-align:right;color:#cee5f1;margin:1.5vmin 6px 0'
    hint.textContent = '點擊或按任意鍵略過 ▸▸'
    card.append(heading, canvas, hint)
    panel.append(card)
    containerEl.append(panel)
    return new Promise(resolve => {
      let frame
      function onSkip(event) {
        event.preventDefault()
        event.stopImmediatePropagation()
        skip()
      }
      finish = () => {
        finish = null
        cancelAnimationFrame(frame)
        panel.removeEventListener('click', onSkip)
        window.removeEventListener('keydown', onSkip, true)
        panel.remove()
        resolve()
      }
      panel.addEventListener('click', onSkip)
      window.addEventListener('keydown', onSkip, true)
      const start = performance.now()
      const bg = ctx.createRadialGradient(400, 160, 10, 400, 160, 470)
      bg.addColorStop(0, '#204566')
      bg.addColorStop(1, '#081524')
      function draw(now) {
        const t = (now - start) / 1700
        if (t >= 1) return skip()
        try {
          ctx.fillStyle = bg
          ctx.fillRect(0, 0, 800, 420)
          paint(ctx, t, opts)
        } catch {
          return skip()
        }
        frame = requestAnimationFrame(draw)
      }
      draw(start)
    })
  }
  return { play, skip, dispose: skip }
}

const scenes = { security, scan_pass: scanPass, baggage, luggage_drop: luggageDrop, locker, icoca_gate: gate, seatbelt }
const mint = '#62ffc0', cyan = '#60eaff', ink = '#091829', steel = '#6f879e'

function step(t, start, end) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)))
  return x * x * (3 - 2 * x)
}

function box(c, x, y, w, h, color, radius = 6) {
  c.fillStyle = color
  c.beginPath()
  if (typeof c.roundRect === 'function') c.roundRect(x, y, w, h, radius)
  else c.rect(x, y, w, h)
  c.fill()
}

function label(c, text, x, y, size, color = 'white') {
  c.fillStyle = color
  c.font = 'bold ' + size + 'px system-ui, sans-serif'
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillText(text, x, y)
}

function glow(c, color, draw) {
  c.save()
  c.shadowColor = color
  c.shadowBlur = 18
  draw()
  c.restore()
}

function belt(c, t, width, y, rollers) {
  box(c, -10, y, width + 10, 66, steel)
  box(c, -10, y + 4, width + 10, 54, ink)
  const pitch = rollers ? 28 : 68
  for (let x = (t * 408) % pitch - pitch; x < width; x += pitch) {
    if (rollers) {
      box(c, x, y + 18, 22, 22, '#a8bac9', 11)
      box(c, x + 6, y + 24, 10, 10, steel)
    } else {
      box(c, x, y + 6, 64, 48, '#384e63', 3)
      box(c, x, y + 6, 64, 4, '#69879d')
    }
  }
}

function tray(c, x, y, scan) {
  box(c, x + 32, y - 93, 34, 25, scan ? cyan : steel)
  box(c, x + 12, y - 83, 76, 86, scan ? '#1486b8' : '#d98940', 23)
  box(c, x + 21, y - 49, 58, 43, scan ? cyan : '#ffbc68', 12)
  box(c, x + 28, y - 40, 44, 4, ink)
  box(c, x + 95, y - 63, 94, 65, scan ? cyan : '#cadbe8')
  box(c, x + 135, y - 40, 14, 14, steel)
  box(c, x + 163, y - 31, 48, 32, scan ? '#238bc1' : ink)
  box(c, x + 170, y - 24, 13, 4, mint)
  box(c, x, y, 224, 25, scan ? cyan : '#abb9c3')
  box(c, x - 4, y, 232, 7, '#e5f3fa')
}

function security(c, t) {
  const clear = t > .59, pass = t > .74
  belt(c, t, 490, 286, true)
  box(c, 261, 144, 275, 215, steel, 18)
  box(c, 277, 164, 242, 122, ink)
  tray(c, 12 + 318 * step(t, 0, .54), 261, false)
  box(c, 321, 156, 212, 133, '#40586f')
  for (let x = 321; x < 516; x += 20) box(c, x, 164, 16, 122, '#1d3247', 1)
  box(c, 277, 23, 244, 129, ink, 12)
  box(c, 284, 30, 230, 115, '#003e6b')
  for (let y = 35; y < 145; y += 8) box(c, 284, y, 230, 1, '#2874a0')
  const sweep = step(t, .24, .6) * 230
  c.save()
  c.beginPath()
  c.rect(284, 30, sweep, 115)
  c.clip()
  c.translate(319, 104)
  c.scale(.71, .71)
  tray(c, 0, 0, true)
  c.restore()
  if (!clear) glow(c, cyan, () => box(c, 284 + sweep, 30, 3, 115, cyan))
  else label(c, '✓ CLEAR', 400, 133, 19, mint)
  box(c, 561, 82, 213, 277, '#97afc4', 19)
  box(c, 590, 140, 155, 222, ink)
  box(c, 571, 95, 193, 36, ink)
  const led = pass ? mint : cyan
  glow(c, led, () => {
    for (const x of [574, 756]) box(c, x, 152, 6, 183, led)
    label(c, pass ? '通過 PASS' : 'SECURITY', 667, 113, 22, led)
  })
  if (pass) box(c, 590, 140, 155, 222, 'rgba(70,255,160,' + (.35 * (1 - step(t, .74, .94))) + ')')
}

function scanPass(c, t) {
  const done = t > .68
  box(c, 209, 114, 382, 230, steel, 40)
  glow(c, done ? mint : cyan, () => box(c, 209, 98, 382, 230, done ? mint : cyan, 40))
  box(c, 216, 105, 368, 216, ink, 34)
  box(c, 233, 119, 334, 187, '#22485e', 24)
  const y = -74 + 202 * step(t, 0, .32)
  box(c, 312, y, 176, 170, '#091221', 23)
  box(c, 319, y + 6, 162, 154, '#f4fbff', 17)
  box(c, 376, y + 10, 48, 7, ink)
  for (let i = 0; i < 21; i++) {
    for (let j = 0; j < 21; j++) {
      const d = Math.max(Math.min(i, 20 - i), Math.min(j, 20 - j))
      const finder = d < 8 && (i < 8 || j < 8)
      if (finder ? d === 0 || (d >= 2 && d <= 4) || d === 6 : (i * 13 + j * 7 + i * j) % 17 < 8)
        c.fillRect(337 + i * 6, y + 23 + j * 6, 6, 6)
    }
  }
  if (t >= .3 && !done) glow(c, cyan, () => box(c, 254, 145 + 139 * step(t, .3, .68), 292, 5, cyan))
  label(c, done ? '掃描完成 VERIFIED' : 'QR  /  SCAN', 400, 380, 27, done ? mint : cyan)
}

function suitcase(c, x, y, color, tagged, selected, tag = 'KIX') {
  box(c, x - 30, y - 173, 60, 35, '#b9cddc')
  box(c, x - 23, y - 166, 46, 29, ink)
  for (const dx of [-45, 31]) box(c, x + dx, y - 23, 14, 23, ink)
  if (selected) glow(c, mint, () => box(c, x - 68, y - 155, 136, 146, mint, 21))
  box(c, x - 64, y - 151, 128, 138, color, 18)
  for (let dx = -46; dx <= 44; dx += 21) {
    box(c, x + dx, y - 138, 11, 112, '#08182933')
    box(c, x + dx, y - 138, 3, 112, '#ffffff45')
  }
  if (tagged) {
    box(c, x - 15, y - 151, 30, 138, ink, 0)
    box(c, x - 22, y - 127, 44, 61, 'white')
    label(c, tag, x, y - 110, tag.length > 3 ? 11 : 17, ink)
    for (let i = 0; i < 8; i++) box(c, x - 16 + i * 4, y - 96, 1 + i % 3, 22, ink)
  }
  if (selected) {
    box(c, x + 36, y - 172, 50, 50, mint, 25)
    label(c, '✓', x + 61, y - 147, 32, ink)
  }
}

function baggage(c, t) {
  const selected = t > .52
  belt(c, t, 840, 294, false)
  const center = 400 - 510 * (1 - Math.min(1, t / .51))
  suitcase(c, 134 + t * 1000, 315, steel, false, false)
  suitcase(c, 352 + t * 1000, 315, '#845e60', false, false)
  suitcase(c, center - 95, 315 - 86 * step(t, .62, .87), '#f5aa52', true, selected)
  suitcase(c, center + 95, 315 - 86 * step(t, .66, .91), '#49add2', true, selected)
  label(c, t > .81 ? '已領取 2 件行李' : 'KIX   /   BAGGAGE', 400, 390, 26, selected ? mint : cyan)
}

function confirmation(c, text) {
  box(c, 268, 351, 264, 52, mint, 26)
  label(c, '✓  ' + text, 400, 377, 26, ink)
}

function luggageDrop(c, t, { destination }) {
  const gold = '#ebbd70'
  if (destination) {
    belt(c, Math.min(t, .54), 594, 275, true)
    box(c, 594, 225, 150, 116, steel)
    box(c, 604, 235, 130, 96, ink)
    label(c, destination, 669, 260, 24, cyan)
    label(c, t > .54 ? '2 件' : '…', 669, 302, 28, mint)
  } else {
    box(c, 221, 46, 358, 247, gold, 68)
    box(c, 231, 56, 338, 232, ink, 58)
    box(c, 390, 28, 20, 20, gold, 10)
    for (const x of [236, 520]) box(c, x, 291, 44, 44, steel, 22)
    box(c, 196, 275, 408, 26, gold)
    box(c, 201, 279, 398, 12, '#983745')
  }
  for (let i = 0; i < 2; i++) {
    const x = 481 - i * 162 - 555 * (1 - step(t, 0, .54))
    const snap = step(t, .54 + i * .09, .64 + i * .09)
    suitcase(c, x, 275, i ? '#49add2' : '#f5aa52', snap === 1, false, destination ?? 'HOTEL')
    if (snap > 0 && snap < 1) box(c, x - 22, 148 - 135 * (1 - snap), 44, 61, 'white')
  }
  if (t > .74) confirmation(c, destination ? '行李已託運' : '寄放完成')
}

function locker(c, t, { stored }) {
  // Reverse the door, bags and key together for pickup. Only storage costs money.
  const p = stored ? t : .81 - t
  const open = step(p, 0, .17) - step(p, .46, .61)
  const slide = step(p, .17, .46)
  box(c, 303, 48, 374, 280, steel, 14)
  box(c, 315, 60, 350, 256, ink)
  for (let i = 0; i < 2; i++) {
    suitcase(c, 76 + i * 150 + 339 * slide, 322 - 24 * slide, i ? '#49add2' : '#f5aa52')
  }
  c.save()
  c.translate(665, 188)
  c.scale(Math.cos(open * 1.94), 1 + .14 * open)
  box(c, -350, -128, 350, 256, '#487198')
  for (let y = -95; y < -65; y += 12) box(c, -216, y, 82, 5, ink)
  box(c, -322, -46, 46, 92, ink)
  box(c, -314, -34, 30, 6, steel)
  c.translate(-299, 17)
  c.rotate(step(p, .71, .81) * Math.PI / 2)
  box(c, -15, -15, 30, 30, steel, 15)
  box(c, -5, -8, 10, 39, '#ffd278')
  box(c, -13, 21, 26, 22, '#ffd278', 11)
  c.restore()
  if (stored) {
    label(c, '¥1,000', 173, 85, 28, cyan)
    for (let i = 0; i < 2; i++) {
      const fall = step(t, .56 + i * .06, .67 + i * .06)
      if (fall === 1) continue
      const x = 135 + i * 76
      c.save()
      c.translate(x + (366 - x) * fall, 142 - 74 * Math.sin(Math.PI * fall) + 15 * fall)
      c.scale(1, 1 - .92 * fall)
      box(c, -28, -28, 56, 56, '#ffd278', 28)
      label(c, '500', 0, 0, 20, ink)
      c.restore()
    }
  }
  if (t > .81) confirmation(c, stored ? '寄物櫃已上鎖' : '行李已取回')
}

function gate(c, t) {
  const tapped = t >= .34
  const open = step(t, .55, .84)
  const led = tapped ? mint : cyan
  for (const side of [-1, 1]) {
    c.save()
    c.translate(400 + side * 150, 0)
    c.scale(-side, 1)
    box(c, -10, 191, 157 - 140 * open, 140, '#e78557', 16)
    box(c, -10, 216, 157 - 140 * open, 10, '#ffce9e')
    box(c, -158, 135, 158, 250, steel, 22)
    box(c, -148, 146, 138, 230, '#3c526b', 15)
    box(c, -136, 317, 114, 10, led)
    c.restore()
  }
  box(c, 274, 81, 252, 61, ink, 15)
  glow(c, led, () => label(c, tapped ? 'ピッ！通過' : 'TICKET  /  IC', 400, 112, 29, led))
  glow(c, cyan, () => box(c, 567, 156, 124, 124, '#168ef1', 62))
  label(c, 'IC', 629, 218, 44)
  const lift = 1 - step(t, .01, .34) + step(t, .45, .77)
  c.save()
  c.translate(629 - 80 * lift, 218 - 302 * lift)
  c.rotate(-.12)
  box(c, -90, -55, 180, 110, '#dcfbff', 12)
  box(c, -90, -32, 180, 34, '#087bc4', 0)
  label(c, 'ICOCA', 0, -15, 25)
  label(c, 'IC   ••••   2027', 0, 27, 16, ink)
  c.restore()
  for (const start of [.34, .44, .54]) {
    const p = step(t, start, start + .32)
    if (p === 0 || p === 1) continue
    c.save()
    c.globalAlpha = 1 - p
    c.strokeStyle = mint
    c.lineWidth = 6
    c.beginPath()
    c.arc(629, 218, 55 + 99 * p, 0, Math.PI * 2)
    c.stroke()
    c.restore()
  }
}

function seatbelt(c, t) {
  const slide = step(t, .1, .52)
  const locked = t >= .54
  const led = locked ? mint : '#ffc46b'
  // Cabin overhead indicator bar
  box(c, 220, 48, 360, 62, ink, 14)
  glow(c, led, () => label(c, locked ? '✓  SEAT 14A  安全帶已扣上' : 'FASTEN SEATBELT  14A', 400, 79, 22, led))
  // Left & right webbing straps
  box(c, 40, 210, 230 + 68 * slide, 64, '#243a56', 8)
  box(c, 530 - 68 * slide, 210, 230 + 68 * slide, 64, '#243a56', 8)
  // Metallic tongue sliding into buckle
  const tongueX = 250 + 82 * slide
  box(c, tongueX, 218, 96, 48, '#cbd7e4', 8)
  box(c, tongueX + 46, 232, 26, 20, ink, 4)
  // Buckle housing
  const buckleX = 468 - 54 * slide
  box(c, buckleX, 202, 118, 80, '#8ba0b8', 12)
  box(c, buckleX + 14, 214, 90, 56, '#dce6f2', 8)
  label(c, 'LIFT', buckleX + 59, 242, 18, ink)
  if (locked) {
    const p = step(t, .54, .92)
    c.save()
    c.globalAlpha = 1 - p
    c.strokeStyle = mint
    c.lineWidth = 6
    c.beginPath()
    c.arc(410, 242, 48 + 90 * p, 0, Math.PI * 2)
    c.stroke()
    c.restore()
    glow(c, mint, () => label(c, 'カチッ！準備起飛', 400, 344, 26, mint))
  } else {
    label(c, '入座靠窗座位 14A，扣緊安全帶…', 400, 344, 21, '#cee5f1')
  }
}
