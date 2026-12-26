/** 建立元素。文字一律走 textContent，使用者輸入的住宿名稱不會被當成 HTML。 */
export function h(tag, props = {}, ...children) {
  const el = document.createElement(tag)
  for (const [key, value] of Object.entries(props)) {
    if (value === null || value === undefined || value === false) continue
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value)
    else if (key === 'value' || key === 'checked' || key === 'disabled') el[key] = value
    else el.setAttribute(key, value === true ? '' : value)
  }
  el.append(...children.flat().filter(c => c !== null && c !== undefined && c !== false))
  return el
}
export const $ = selector => document.querySelector(selector)
export const yen = n => '¥' + n.toLocaleString('en-US')

export function download(href, name) {
  h('a', { href, download: name }).click()
}
