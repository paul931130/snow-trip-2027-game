// 開 Chrome 並接上 DevTools protocol。只用 Node 內建的 WebSocket，不裝套件。
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { setTimeout as sleep } from 'node:timers/promises'

const CHROME = process.env.CHROME ?? 'google-chrome'
const children = []
export function run(command, args) {
  const child = spawn(command, args, { stdio: ['ignore', 'ignore', 'pipe'] })
  child.stderr.on('data', data => { child.tail = ((child.tail ?? '') + data).slice(-4000) })
  child.on('error', error => { child.tail = String(error) })
  children.push(child)
  return child
}
export async function until(what, seconds, check) {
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

export function stopAll() { for (const child of children) child.kill() }

export async function openChrome(width, height) {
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
  return connect(target.webSocketDebuggerUrl)
}
