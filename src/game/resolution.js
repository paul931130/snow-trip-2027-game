const WINDOW = 60      // 每次用這麼多幀的平均判斷
const SLOW = 1 / 42    // 平均慢於這個值才降
const STEP = 0.82
const FLOOR = 0.5
const GAIN = 0.94      // 降了至少要快 6%，不然還原

/**
 * 跟不上時依序放棄：先關光暈和調色（effects），再降畫面解析度。每幀呼叫 sample(秒)，
 * 有變才回傳目前的倍率，否則回傳 null。
 * 降了沒變快（例如手機省電模式鎖 30 幀）就還原，之後不再調整。
 */
export function createResolutionGovernor({ effects: hasEffects = false } = {}) {
  let scale = 1, effects = hasEffects, keepEffects = false, tryingEffects = false, before = 0, undo = null, total = 0, count = 0, skip = 30, settled = false
  const change = () => {
    skip = 10
    return scale
  }
  return {
    get scale() { return scale },
    get effects() { return effects },
    /** 換一天重新量解析度。後製證實拖慢過就不再打開，免得每天開頭都卡一次。 */
    reset() {
      if (undo) undo()
      undo = null
      scale = 1
      before = total = count = 0
      skip = 30
      settled = keepEffects = false
    },
    sample(dt) {
      // 切分頁、載入造成的長停頓不算
      if (settled || !(dt > 0) || dt > 0.25) return null
      if (skip > 0) { skip--; return null }
      total += dt
      if (++count < WINDOW) return null
      const average = total / count
      total = count = 0
      if (undo && average > before * GAIN) {
        // 關後製沒用只代表不是它拖慢的，還要再試解析度；連解析度也沒用才停
        if (tryingEffects) keepEffects = true
        else settled = true
        undo()
        undo = null
        return change()
      }
      undo = null
      if (average <= SLOW || (scale <= FLOOR && (!effects || keepEffects))) return null
      before = average
      tryingEffects = effects && !keepEffects
      if (tryingEffects) {
        effects = false
        undo = () => { effects = true }
      } else {
        const previous = scale
        scale = Math.max(FLOOR, scale * STEP)
        undo = () => { scale = previous }
      }
      return change()
    }
  }
}
