const WINDOW = 60      // 每次用這麼多幀的平均判斷
const SLOW = 1 / 42    // 平均慢於這個值才降
const STEP = 0.82
const FLOOR = 0.5
const GAIN = 0.94      // 降了至少要快 6%，不然還原

/**
 * 跟不上時降低畫面解析度。每幀呼叫 sample(秒)，倍率有變才回傳新倍率，否則回傳 null。
 * 降了沒變快（例如手機省電模式鎖 30 幀）就還原，之後不再調整。
 */
export function createResolutionGovernor() {
  let scale = 1, before = 0, previous = 1, total = 0, count = 0, skip = 30, settled = false
  const change = value => {
    scale = value
    skip = 10
    return scale
  }
  return {
    get scale() { return scale },
    reset() {
      scale = previous = 1
      before = total = count = 0
      skip = 30
      settled = false
    },
    sample(dt) {
      // 切分頁、載入造成的長停頓不算
      if (settled || !(dt > 0) || dt > 0.25) return null
      if (skip > 0) { skip--; return null }
      total += dt
      if (++count < WINDOW) return null
      const average = total / count
      total = count = 0
      if (before && average > before * GAIN) {
        settled = true
        return change(previous)
      }
      if (average <= SLOW || scale <= FLOOR) {
        before = 0
        return null
      }
      before = average
      previous = scale
      return change(Math.max(FLOOR, scale * STEP))
    }
  }
}
