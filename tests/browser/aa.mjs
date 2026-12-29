// 在真的 Chrome 裡比較後製有開、沒開多重取樣時，斜邊上有過渡色的像素數。
import { openChrome, run, stopAll, until } from './chrome.mjs'

let failed = null
try {
  run(process.execPath, ['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '5180', '--strictPort'])
  const url = 'http://127.0.0.1:5180/tests/browser/aa.html'
  await until('測試網頁沒有起來', 30, () => fetch(url).then(r => r.ok, () => false))
  const page = await openChrome(800, 600)
  const evaluate = async expression => {
    const { result, exceptionDetails } = await page.send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description ?? exceptionDetails.text)
    return result.value
  }
  await page.send('Page.navigate', { url })
  await until('測試網頁沒有載入', 60, () => evaluate('!!window.blended').catch(() => false))
  const [none, two, four] = [await evaluate('blended(0)'), await evaluate('blended(2)'), await evaluate('blended(4)')]
  console.log(`邊緣過渡像素：沒有取樣 ${none.count}，手機 2 倍 ${two.count}，電腦 4 倍 ${four.count}（灰板亮度 ${four.full}）`)
  // 有些驅動沒有 2 倍，會直接給 4 倍，所以兩個可以一樣多
  if (!(four.full > 40 && two.count > none.count + 100 && four.count >= two.count)) failed = '去鋸齒沒有作用'
} catch (error) { failed = error.message }
stopAll()
if (failed) console.log(`::error::${failed.replaceAll('\n', ' ')}`)
process.exit(failed ? 1 : 0)
