// Pass a route string or { label, scene: 'snow' | 'city' | 'tunnel' | 'flight' }.
export function createRideVignette(containerEl) {
  let finish
  const skip = () => finish?.()
  async function play(route = '特急 HARUKA → 大阪駅 B2 梅北地下月台') {
    skip()
    if (!containerEl || typeof document === 'undefined' || typeof window === 'undefined' ||
        route.reducedMotion || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    const label = typeof route === 'string' ? route : route.label
    const scene = route.scene || (/ひだ|高山|白川|城山|シャトル/.test(label) ? 'snow' : 'city')
    const panel = document.createElement('button')
    panel.type = 'button'
    panel.style.cssText = 'position:fixed;inset:0;z-index:9999;width:100%;height:100%;border:none;background:linear-gradient(#354358,#121b28);padding:6vh 6vw 13vh;cursor:pointer;color:white'
    const canvas = document.createElement('canvas')
    canvas.width = 1200
    canvas.height = 600
    canvas.style.cssText = 'display:block;width:100%;height:100%;border-radius:8vmin;box-shadow:0 0 0 1vmin #0c1624,0 0 0 1.5vmin #607589,0 2vmin 3vmin #070f19'
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    const badge = document.createElement('span')
    badge.textContent = label
    if (scene === 'flight') {
      badge.textContent = /KIX.*TPE|關西.*桃園|返台/.test(label) ? 'KIX ✈ TPE' : 'TPE ✈ KIX'
      panel.setAttribute('aria-label', label + '，點擊跳過')
      panel.style.background = 'linear-gradient(130deg,#b0b8c4,#465063 65%,#212a39)'
      canvas.style.borderRadius = '24% / 34%'
      canvas.style.boxShadow = '0 0 0 1vmin #192638,0 0 0 2vmin #929fac,0 0 0 3vmin #d8dce1,0 2vmin 4vmin #152437'
    }
    badge.style.cssText = 'position:absolute;left:10%;top:12%;max-width:70%;background:#071625ed;border-left:5px solid #62e5d4;padding:12px 16px;text-align:left;font:bold clamp(15px,2vw,28px) system-ui;border-radius:6px'
    const hint = document.createElement('span')
    hint.textContent = '點擊或按任意鍵跳過  ▸▸'
    hint.style.cssText = 'position:absolute;bottom:4%;right:8%;font:14px system-ui'
    if (scene === 'flight') badge.style.left = '18%'
    panel.append(canvas, badge, hint)
    containerEl.append(panel)
    return new Promise(resolve => {
      let frame
      finish = () => {
        finish = null
        cancelAnimationFrame(frame)
        window.removeEventListener('keydown', onKey, { capture: true })
        panel.remove()
        resolve()
      }
      function onKey(event) {
        event.preventDefault()
        event.stopPropagation()
        skip()
      }
      panel.onclick = skip
      window.addEventListener('keydown', onKey, { capture: true })
      const start = performance.now()
      function draw(now) {
        const t = (now - start) / 1800
        if (t >= 1) return skip()
        paint(ctx, scene, t)
        frame = requestAnimationFrame(draw)
      }
      draw(start)
    })
  }
  return { play, skip, dispose: skip }
}

function gradient(ctx, top, bottom, ...colors) {
  const fill = ctx.createLinearGradient(0, top, 0, bottom)
  colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color))
  return fill
}

function paint(ctx, scene, t) {
  ctx.save()
  if (scene === 'flight') flight(ctx, t)
  else railway(ctx, scene, t)
  ctx.restore()
  ctx.save()
  const air = scene === 'flight'
  ctx.beginPath()
  ctx.roundRect(0, 0, 1200, 600, { x: air ? 288 : 85, y: air ? 204 : 85 })
  ctx.lineWidth = 18
  ctx.strokeStyle = ctx.shadowColor = air ? '#0b182cc9' : '#d4efffa6'
  ctx.shadowBlur = 35
  ctx.stroke()
  ctx.restore()
}

function flight(ctx, t) {
  ctx.fillStyle = gradient(ctx, 0, 440, '#172959', '#776fa0', '#ff956d', '#ffdf9b', '#596392')
  ctx.fillRect(0, 0, 1200, 600)
  ctx.fillStyle = '#fff5cb'
  ctx.beginPath()
  ctx.arc(386, 265, 29, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = gradient(ctx, 315, 600, '#a27e9d', '#32496e', '#16294e')
  ctx.fillRect(0, 315, 1200, 285)
  for (let i = 0; i < 320; i++) {
    const x = i * 4 - t * 32
    const y = 355 + 26 * Math.sin(i / 25) + 9 * Math.sin(i / 7)
    ctx.fillStyle = '#424569'
    ctx.fillRect(x, 315, 5, y - 315)
    ctx.fillStyle = '#ffd89b'
    ctx.fillRect(x, y + Math.sin(i * 17) * 4, 2, 2)
    if (i % 7 === 0) ctx.fillRect(x, y + 9, 1, 12)
  }
  for (let layer = 0; layer < 3; layer++) {
    const y = 437 + layer * 75
    ctx.fillStyle = gradient(ctx, y - 64, y + 75, '#ffdfc8', '#afa2bd', '#535782')
    ctx.beginPath()
    for (let i = 0; i < 32; i++) {
      const x = i * 60 - 70 - t * [70, 220, 490][layer]
      ctx.moveTo(x + 110, y)
      ctx.ellipse(x, y + 18 * Math.sin(i * 7 + layer), 110, 42, 0, 0, Math.PI * 2)
    }
    ctx.fill()
  }
  ctx.translate(0, Math.sin(t * 7) * 5)
  const shape = (fill, ...points) => {
    ctx.fillStyle = fill
    ctx.beginPath()
    for (const [x, y] of points) ctx.lineTo(x, y)
    ctx.fill()
  }
  shape('#384269', [810, 287], [960, 184], [992, 182], [906, 310])
  shape(gradient(ctx, 285, 565, '#fff7da', '#98a5bf', '#f6dace', '#566889'),
    [-20, 392], [818, 282], [912, 300], [-20, 590])
  shape('#52617e', [0, 518], [828, 306], [0, 523])
  shape('#66738d', [440, 332], [504, 426], [508, 425])
  ctx.shadowBlur = 27
  ctx.shadowColor = Math.sin(t * 16) > 0 ? '#ff324e' : '#39ffba'
  ctx.fillStyle = ctx.shadowColor
  ctx.beginPath()
  ctx.arc(968, 185, 5 + 3 * Math.cos(t * 32), 0, Math.PI * 2)
  ctx.fill()
}

function railway(ctx, scene, t) {
  const snow = scene === 'snow'
  const rect = (color, ...bounds) => {
    ctx.fillStyle = color
    ctx.fillRect(...bounds)
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 500)
  sky.addColorStop(0, snow ? '#548cc1' : '#121536')
  sky.addColorStop(.48, snow ? '#a9d5ef' : '#624680')
  sky.addColorStop(.78, snow ? '#fff6dc' : '#e97793')
  sky.addColorStop(1, snow ? '#ced9ee' : '#ffc180')
  rect(sky, 0, 0, 1200, 600)
  if (scene !== 'tunnel') {
    scenery(ctx, snow, t, rect)
    for (let x = 0; x < 2200; x += 240) {
      const left = x - t * 940
      if (snow) {
        rect('#624a52', left, 395, 110, 81)
        rect('#f3fcff', left - 6, 383, 122, 14)
      }
      ctx.shadowBlur = 15
      ctx.shadowColor = '#ffad53'
      for (let j = 0; j < 3; j++) rect('#ffe6a1', left + 10 + j * 32, 402, 18, 12)
      ctx.shadowBlur = 0
    }
  }
  if (scene === 'tunnel' || (scene === 'city' && t > .68)) {
    ctx.save()
    if (scene === 'city') {
      ctx.beginPath()
      ctx.rect(1200 - (t - .68) * 9200, 0, 3200, 600)
      ctx.clip()
    }
    rect(gradient(ctx, 0, 600, '#050917', '#26354d', '#090f20'), 0, 0, 1200, 600)
    rect('#536074', 0, 325, 1200, 4)
    rect('#101625', 0, 336, 1200, 12)
    for (let x = -(t * 3100 % 320); x < 1200; x += 320) {
      rect('#253147', x, 0, 14, 600)
      ctx.shadowColor = '#ffb147'
      ctx.shadowBlur = 28
      rect('#ffda93', x, 190, 200, 12)
      ctx.shadowBlur = 0
      rect('#ffeeca', x, 192, 200, 5)
    }
    ctx.restore()
  }
  foreground(ctx, t, rect)
}

function scenery(ctx, snow, t, rect) {
  if (snow) {
    for (const [speed, base, color] of [[125, 380, '#859ebd'], [380, 510, '#476780']]) {
      for (let x = -(speed * t % 420); x < 1500; x += 420) {
        for (const [size, fill] of [[280, color], [84, '#f0f8ff']]) {
          ctx.fillStyle = fill
          ctx.beginPath()
          ctx.moveTo(x, base - 236)
          ctx.lineTo(x - size, base - 236 + size)
          ctx.lineTo(x + size, base - 236 + size)
          ctx.fill()
        }
      }
    }
    rect('#d5e7fa', 0, 476, 1200, 124)
    for (let i = 0; i < 100; i++) rect('#fff', (i * 73 + 1200 - t * 850) % 1200, (i * 157 + t * 214) % 600, 6, 3)
  } else {
    for (const speed of [240, 690]) {
      for (let i = 0; i < 21; i++) {
        const x = i * 100 - speed * t
        const y = (speed === 240 ? 130 : 260) + 140 * Math.sin(i * 7.84)
        rect(speed === 240 ? '#373966' : '#182640', x, y, 99, 600)
        for (let j = 0; j < 10; j++) rect(i % 2 ? '#ffe3a0' : '#63ece8', x + 12, y + 12 + j * 26, 56, 6)
        rect('#ff699c', x + 80, y, 8, 124)
      }
    }
  }
}

function foreground(ctx, t, rect) {
  for (let x = -(t * 2200 % 330); x < 1200; x += 330) rect('#374556', x, 420, 12, 180)
  rect('#495865', 0, 418, 1200, 12)
  ctx.fillStyle = '#101c2e'
  ctx.beginPath()
  ctx.roundRect(-100, 345, 250, 380, 60)
  ctx.fill()
  rect('#aeb8bf', 300, 552, 760, 8)
  rect('#243043', 300, 560, 760, 40)
}
