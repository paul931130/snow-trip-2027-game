// Pass a route string or { label, scene: 'snow' | 'city' | 'tunnel' }.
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
    badge.style.cssText = 'position:absolute;left:10%;top:12%;max-width:70%;background:#071625ed;border-left:5px solid #62e5d4;padding:12px 16px;text-align:left;font:bold clamp(15px,2vw,28px) system-ui;border-radius:6px'
    const hint = document.createElement('span')
    hint.textContent = '點擊或按任意鍵跳過  ▸▸'
    hint.style.cssText = 'position:absolute;bottom:4%;right:8%;font:14px system-ui'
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

function paint(ctx, scene, t) {
  const snow = scene === 'snow'
  const rect = (color, ...bounds) => {
    ctx.fillStyle = color
    ctx.fillRect(...bounds)
  }
  const sky = ctx.createLinearGradient(0, 0, 0, 500)
  sky.addColorStop(0, snow ? '#548cc1' : '#121536')
  sky.addColorStop(1, snow ? '#fff6dc' : '#e97793')
  rect(sky, 0, 0, 1200, 600)
  if (scene === 'tunnel' || (scene === 'city' && t > .75)) {
    rect('#111728', 0, 0, 1200, 600)
    for (let x = -(t * 3100 % 320); x < 1200; x += 320) {
      rect('#253147', x, 0, 14, 600)
      rect('#ffda93', x, 190, 200, 12)
      rect('#ffeeca', x, 192, 200, 5)
    }
  } else if (snow) {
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
  for (let x = -(t * 2200 % 330); x < 1200; x += 330) rect('#374556', x, 420, 12, 180)
  rect('#495865', 0, 418, 1200, 12)
  ctx.fillStyle = '#101c2e'
  ctx.beginPath()
  ctx.roundRect(-100, 345, 250, 380, 60)
  ctx.fill()
  rect('#aeb8bf', 300, 552, 760, 8)
  rect('#243043', 300, 560, 760, 40)
}
