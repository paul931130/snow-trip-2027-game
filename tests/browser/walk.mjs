// 用真的 Chrome 走一天：開打包好的遊戲，用遊戲自己的「自動走」一站一站走完，
// 每進一個場景、每到一站都拍照。主控台有錯誤、走不到、當天沒完成都算失敗。
//   node tests/browser/walk.mjs <第幾天> <1440x900|390x844> <輸出資料夾>
// 只用 Node 內建的 WebSocket 接 DevTools protocol。機器上沒有顯示卡，畫面由軟體算，
// 所以這裡的速度不代表手機或電腦上的速度。
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'
import { ROUTE } from '../route.mjs'

const [day, size = '1440x900', out = 'browser-shots'] = process.argv.slice(2)
const [width, height] = size.split('x').map(Number), phone = width < 760
const URL_BASE = process.env.GAME_URL ?? 'http://127.0.0.1:4179/'
const CHROME = process.env.CHROME ?? 'google-chrome'
if (!ROUTE[day] || !width || !height) throw new Error('用法：walk.mjs <1-7> <寬x高> <輸出資料夾>')
mkdirSync(out, { recursive: true })

const problems = [], log = line => console.log(`[Day ${day} ${size}] ${line}`)
const children = []
function run(command, args) {
  const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] })
  child.stderr.on('data', data => { child.tail = ((child.tail ?? '') + data).slice(-4000) })
  child.on('error', error => { child.tail = String(error) })
  children.push(child)
  return child
}
async function until(what, seconds, check) {
  const end = Date.now() + seconds * 1000
  for (;;) {
    const value = await check()
    if (value) return value
    if (Date.now() > end) throw new Error(`等了 ${seconds} 秒：${what}`)
    await sleep(200)
  }
}

async function connect(url) {
  const socket = new WebSocket(url), waiting = new Map(), listeners = []
  await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = () => reject(new Error('接不上 Chrome')) })
  let id = 0
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    if (!message.id) return listeners.forEach(listener => listener(message.method, message.params))
    const { resolve, reject } = waiting.get(message.id)
    waiting.delete(message.id)
    message.error ? reject(new Error(message.error.message)) : resolve(message.result)
  }
  socket.onclose = () => { for (const { reject } of waiting.values()) reject(new Error('Chrome 斷線了')) }
  return {
    on: listener => listeners.push(listener),
    send: (method, params = {}) => new Promise((resolve, reject) => {
      waiting.set(++id, { resolve, reject })
      socket.send(JSON.stringify({ id, method, params }))
    })
  }
}

let page, shots = 0
async function evaluate(expression) {
  const { result, exceptionDetails } = await page.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
  if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
  return result.value
}
const game = call => evaluate(`window.__TRIP_GAME__.${call}`)
async function press(code) {
  const key = { code, key: code.slice(3).toLowerCase(), windowsVirtualKeyCode: code.charCodeAt(3) }
  await page.send('Input.dispatchKeyEvent', { type: 'keyDown', ...key })
  await page.send('Input.dispatchKeyEvent', { type: 'keyUp', ...key })
}
const targetLabel = () => evaluate(`document.querySelector('#compass').hidden ? null : document.querySelector('#compass-label').textContent`)
/** 搭車、過安檢的動畫蓋滿畫面時，等它播完。 */
const settle = () => until('換場動畫沒有播完', 120, () => evaluate(
  `![...document.body.children].some(el => el.style.position === 'fixed' && +el.style.zIndex >= 9997)`))

// 照片的兩個粗略數字：偏白＝幾乎全白的像素比例；平滑＝明暗分明的邊緣有多少比例有過渡色（沒有去鋸齒時很低）
const MEASURE = `async src => {
  const image = await createImageBitmap(await (await fetch(src)).blob())
  const canvas = new OffscreenCanvas(image.width, image.height), c = canvas.getContext('2d')
  c.drawImage(image, 0, 0)
  const top = Math.round(image.height * .2), rows = Math.round(image.height * .5), w = image.width
  const { data } = c.getImageData(0, top, w, rows), luma = i => .299 * data[i * 4] + .587 * data[i * 4 + 1] + .114 * data[i * 4 + 2]
  let white = 0, edges = 0, smooth = 0
  for (let y = 0; y < rows; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, a = luma(i - 1), b = luma(i), d = luma(i + 1)
    if (b > 240) white++
    if (Math.abs(d - a) < 90) continue
    edges++
    const t = (b - a) / (d - a)
    if (t > .15 && t < .85) smooth++
  }
  return [white / (rows * w), edges ? smooth / edges : 0].map(v => Math.round(v * 100))
}`
async function shoot(name) {
  // 等兩幀，確定拍到的是換好的畫面
  await evaluate('new Promise(done => requestAnimationFrame(() => requestAnimationFrame(() => done(1))))')
  const { data } = await page.send('Page.captureScreenshot', { format: 'jpeg', quality: 90 })
  writeFileSync(join(out, `day${day}-${size}-${String(++shots).padStart(2, '0')}-${name}.jpg`), Buffer.from(data, 'base64'))
  const [white, smooth] = await evaluate(`(${MEASURE})('data:image/jpeg;base64,${data}')`)
  const wide = await evaluate(`['#compass', '#waypoint', '#prompt'].filter(q => { const el = document.querySelector(q), r = el.getBoundingClientRect(); return !el.hidden && r.width && (r.left < -1 || r.right > innerWidth + 1) })`)
  if (wide.length) problems.push(`${name}：${wide.join('、')} 超出畫面`)
  log(`　照片 ${name}　偏白 ${white}%　邊緣平滑 ${smooth}%`)
}

/** 按 G 自動走到目標。按得到「互動」就停；選做的站，指南針指著別處就跳過。 */
async function walkTo(id, label) {
  const deadline = Date.now() + 600_000
  let idle = 0
  while (Date.now() < deadline) {
    await settle()
    const at = await game('getState()')
    if (at.nearbyInteractable === id) return true
    const target = await targetLabel()
    if (target && target !== label && !at.objectives.some(o => o.id === id)) return false
    await press('KeyG')
    const started = await until('自動走開始', 6, () => evaluate(`document.querySelector('#compass').classList.contains('is-auto')`)).catch(() => false)
    if (started) await until(`走到 ${id}`, 600, () => evaluate(`!document.querySelector('#compass').classList.contains('is-auto')`))
    else if (++idle > 8) break
  }
  const at = await game('getState()')
  await shoot(`stuck-${id}`)
  throw new Error(`走不到 ${id}：停在 ${at.zone} 的 ${at.playerPos.x.toFixed(1)}, ${at.playerPos.z.toFixed(1)}，旁邊是 ${at.nearbyInteractable}，指南針指向 ${await targetLabel()}`)
}

/** 按 E，直到遊戲真的有反應。 */
async function interact() {
  const snapshot = async () => { const { playerPos, nearbyInteractable, ...rest } = await game('getState()'); return JSON.stringify(rest) }
  const before = await snapshot()
  await settle()
  for (let i = 0; i < 6; i++) {
    await press('KeyE')
    if (await until('互動', 5, async () => await snapshot() !== before).catch(() => false)) return
  }
  throw new Error('按了 E 沒有反應')
}

async function main() {
  run(process.execPath, ['node_modules/vite/bin/vite.js', 'preview', '--host', '127.0.0.1', '--port', '4179', '--strictPort'])
  await until('遊戲的網頁沒有起來', 30, () => fetch(URL_BASE).then(r => r.ok, () => false))

  const profile = mkdtempSync(join(tmpdir(), 'trip-chrome-'))
  const chrome = run(CHROME, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`,
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--mute-audio', '--hide-scrollbars',
    '--no-first-run', '--no-default-browser-check', '--disable-background-networking', `--window-size=${width},${height}`, 'about:blank'])
  const portFile = join(profile, 'DevToolsActivePort')
  const port = await until('Chrome 沒有起來', 40, () => {
    if (chrome.exitCode !== null) throw new Error(`Chrome 關掉了：${chrome.tail}`)
    return existsSync(portFile) && readFileSync(portFile, 'utf8').split('\n')[0]
  })
  const target = await until('Chrome 沒有分頁', 10, async () =>
    (await (await fetch(`http://127.0.0.1:${port}/json/list`)).json()).find(t => t.type === 'page'))
  page = await connect(target.webSocketDebuggerUrl)
  page.on((method, params) => {
    if (method === 'Runtime.exceptionThrown') problems.push(`例外：${params.exceptionDetails.exception?.description ?? params.exceptionDetails.text}`)
    if (method === 'Runtime.consoleAPICalled' && ['error', 'assert'].includes(params.type)) {
      problems.push(`主控台錯誤：${params.args.map(a => a.value ?? a.description).join(' ')}`)
    }
    if (method === 'Log.entryAdded' && params.entry.level === 'error') problems.push(`瀏覽器錯誤：${params.entry.text} ${params.entry.url ?? ''}`)
  })
  await Promise.all(['Runtime.enable', 'Log.enable', 'Page.enable'].map(m => page.send(m)))
  await page.send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: phone ? 2 : 1, mobile: phone })
  if (phone) await page.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 })
  await page.send('Page.navigate', { url: URL_BASE })
  await until('遊戲沒有載入（WebGL 可能開不起來）', 90, () => evaluate('!!window.__TRIP_GAME__').catch(() => false))
  log(await evaluate(`(() => { const gl = document.createElement('canvas').getContext('webgl2'); const x = gl?.getExtension('WEBGL_debug_renderer_info'); return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : String(gl) })()`))
  if (day === '1') await shoot('title')

  await game(`loadDay(${day})`)
  await sleep(4500) // 等開場的日期幕收起來
  let zone = null
  for (const step of ROUTE[day]) {
    const [id, choice] = [step].flat()
    await settle()
    const before = await game('getState()')
    if (before.zone !== zone) {
      zone = before.zone
      await sleep(700)
      await shoot(zone ?? 'start')
    }
    const started = Date.now(), { label } = (await game('listInteractables()')).find(item => item.id === id)
    if (!await walkTo(id, label)) { log(`${id} 是選做，自動走沒有經過`); continue }
    await shoot(id)
    await interact().catch(error => { throw new Error(`${id}：${error.message}`) })
    if (choice !== undefined) {
      const { modal } = await game('getState()')
      if (modal !== id) throw new Error(`${id} 沒有打開選單，打開的是 ${modal}`)
      const result = await game(`applyModalAction(${JSON.stringify(id)}, ${JSON.stringify(choice)})`)
      if (result.error) throw new Error(`${id}：${result.message}`)
    }
    log(`${id}（${Math.round((Date.now() - started) / 1000)} 秒）`)
    await settle()
    await sleep(600)
    if (step !== ROUTE[day].at(-1)) await game('closeModal()')
  }
  const end = await game('getState()')
  await sleep(600)
  await shoot('report')
  if (!end.dayComplete) throw new Error(`走完了但當天沒有完成，還差：${end.objectives.filter(o => !o.completed).map(o => o.id).join('、')}`)
}

try {
  await main()
} catch (error) {
  problems.push(error.message)
  if (page) await shoot('failed').catch(() => {})
}
for (const child of children) child.kill()
for (const problem of new Set(problems)) console.log(`::error::Day ${day} ${size}：${problem.replaceAll('\n', ' ')}`)
log(problems.length ? '沒有過' : `走完了，${shots} 張照片`)
process.exit(problems.length ? 1 : 0)
