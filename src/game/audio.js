// 程序化音效：Web Audio API 即時合成，沒有外部音檔。
// 沒有 window／AudioContext（Node、舊瀏覽器）或音訊裝置失效時安靜略過。

// tone: [頻率, 起點秒, 長度秒, 波形, 音量, 滑音終點頻率]
// noise: [濾波頻率, 起點秒, 長度秒, 音量]
const RECIPES = {
  click: { tones: [[880, 0, .05, 'triangle', .2]] },
  chime: { tones: [[784, 0, .3, 'sine', .22], [1047, .13, .45, 'sine', .2]] },
  success: { tones: [[523, 0, .16, 'triangle', .22], [659, .1, .16, 'triangle', .22], [784, .2, .34, 'triangle', .24]] },
  error: { tones: [[196, 0, .18, 'square', .1], [156, .2, .28, 'square', .1]] },
  warning: { tones: [[587, 0, .13, 'sawtooth', .1], [440, .17, .13, 'sawtooth', .1], [587, .34, .13, 'sawtooth', .1], [440, .51, .22, 'sawtooth', .1]] },
  pickup: { tones: [[660, 0, .08, 'sine', .22], [990, .07, .16, 'sine', .22]] },
  coin: { tones: [[988, 0, .07, 'square', .09], [1319, .07, .26, 'square', .09]] },
  locker: { tones: [[210, .05, .09, 'square', .12, 120]], noise: [[1500, 0, .07, .22], [700, .1, .1, .25]] },
  gate_open: { tones: [[1245, 0, .1, 'sine', .22]], noise: [[900, .12, .16, .13]] },
  gate_error: { tones: [[988, 0, .12, 'square', .1], [988, .19, .12, 'square', .1], [988, .38, .12, 'square', .1]] },
  train: { tones: [[277, 0, .55, 'triangle', .13], [349, 0, .55, 'triangle', .11]], noise: [[420, .3, 1.1, .22]] },
  flight: { tones: [[196, 0, .85, 'sine', .12, 240], [587, .1, .28, 'sine', .14], [440, .4, .38, 'sine', .14]], noise: [[320, .05, 1.2, .19]] },
  shutter: { noise: [[3600, 0, .035, .32], [2300, .08, .05, .26]] },
  paper: { noise: [[4200, 0, .12, .13], [3100, .13, .15, .13]] },
  scan: { tones: [[1568, 0, .08, 'sine', .18], [2093, .16, .13, 'sine', .18]] },
  step_snow: { noise: [[1650, 0, .065, .085], [920, .02, .055, .07]] },
  step_tile: { tones: [[165, 0, .035, 'triangle', .05, 95]], noise: [[2400, 0, .03, .045]] },
  // 機場登機門廣播提示音（叮咚叮咚）與 JR 發車旋律
  airport_chime: { tones: [[659, 0, .28, 'sine', .18], [523, .26, .28, 'sine', .18], [784, .54, .32, 'sine', .18], [1047, .82, .55, 'sine', .2]] },
  jr_melody: { tones: [[523, 0, .14, 'triangle', .16], [659, .14, .14, 'triangle', .16], [784, .28, .14, 'triangle', .16], [1047, .42, .22, 'triangle', .18], [880, .64, .16, 'triangle', .16], [1047, .8, .42, 'sine', .2]] },
  fanfare: { tones: [[523, 0, .16, 'triangle', .22], [523, .17, .1, 'triangle', .2], [659, .28, .16, 'triangle', .22], [784, .45, .18, 'triangle', .23], [1047, .64, .75, 'triangle', .25], [659, .64, .75, 'sine', .13]] }
}
export const SOUND_NAMES = Object.keys(RECIPES)
const VOLUME = .6

let context = null
let master = null
let muted = false

function audio() {
  if (context) return context
  const Context = globalThis.AudioContext ?? globalThis.webkitAudioContext
  if (!Context) return null
  const next = new Context()
  master = next.createGain()
  master.gain.value = VOLUME
  master.connect(next.destination)
  return context = next
}

/** 起音、淡出包絡，避免爆音；播完就斷開節點。 */
function play(ctx, source, tail, start, length, volume) {
  const envelope = ctx.createGain()
  envelope.gain.setValueAtTime(.0001, start)
  envelope.gain.linearRampToValueAtTime(volume, start + Math.min(.012, length / 4))
  envelope.gain.exponentialRampToValueAtTime(.0001, start + length)
  tail.connect(envelope)
  envelope.connect(master)
  source.onended = () => { tail.disconnect(); envelope.disconnect() }
  source.start(start)
  source.stop(start + length + .02)
}

/** 播放音效；有成功排程才回傳 true。瀏覽器要求先有使用者操作才會出聲。 */
export function playSound(name) {
  if (muted || !Object.hasOwn(RECIPES, name)) return false
  try {
    const ctx = audio()
    if (!ctx) return false
    if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {})
    const now = ctx.currentTime + .01
    const { tones = [], noise = [] } = RECIPES[name]
    for (const [frequency, at, length, wave, volume, slide] of tones) {
      const osc = ctx.createOscillator()
      osc.type = wave
      osc.frequency.setValueAtTime(frequency, now + at)
      if (slide) osc.frequency.exponentialRampToValueAtTime(slide, now + at + length)
      play(ctx, osc, osc, now + at, length, volume)
    }
    for (const [frequency, at, length, volume] of noise) {
      const buffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * length), ctx.sampleRate)
      const samples = buffer.getChannelData(0)
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1
      const source = ctx.createBufferSource(), filter = ctx.createBiquadFilter()
      source.buffer = buffer
      filter.type = 'bandpass'
      filter.frequency.value = frequency
      source.connect(filter)
      play(ctx, source, filter, now + at, length, volume)
    }
    return true
  } catch { return false }
}

let ambient = null
let ambientMode = 'off'

/** 柔和雪地微風／車站低頻環境音，完全遵從靜音開關且不需外部音檔。 */
export function setAmbience(mode = 'off') {
  ambientMode = mode
  try {
    if (ambient) {
      ambient.source.stop()
      ambient.source.disconnect()
      ambient.filter.disconnect()
      ambient.gain.disconnect()
      ambient = null
    }
    if (mode === 'off' || muted) return
    const ctx = audio()
    if (!ctx) return
    if (ctx.state === 'suspended') ctx.resume()?.catch?.(() => {})
    const length = ctx.sampleRate * 3
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate)
    const data = buffer.getChannelData(0)
    for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1
    const source = ctx.createBufferSource()
    source.buffer = buffer
    source.loop = true
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = mode === 'snow' ? 420 : 260
    const gain = ctx.createGain()
    gain.gain.value = mode === 'snow' ? 0.032 : 0.018
    source.connect(filter)
    filter.connect(gain)
    gain.connect(master)
    source.start()
    ambient = { source, filter, gain }
  } catch { ambient = null }
}

export function setMuted(value) {
  muted = !!value
  if (master) master.gain.value = muted ? 0 : VOLUME
  if (muted && ambient) setAmbience('off')
  else if (!muted && ambientMode !== 'off') setAmbience(ambientMode)
}
export const isMuted = () => muted
