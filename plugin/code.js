const UI_HTML = "<!doctype html>\r\n<meta charset=\"utf-8\">\r\n<style>\r\n  :root {\r\n    --bg: var(--figma-color-bg, #2c2c2c);\r\n    --bg-hover: var(--figma-color-bg-hover, rgba(255, 255, 255, .06));\r\n    --bg-pressed: var(--figma-color-bg-pressed, rgba(255, 255, 255, .10));\r\n    --bg-section: var(--figma-color-bg-secondary, rgba(255, 255, 255, .045));\r\n    --ink: var(--figma-color-text, rgba(255, 255, 255, .9));\r\n    --ink-2: var(--figma-color-text-secondary, rgba(255, 255, 255, .5));\r\n    --ink-3: var(--figma-color-text-tertiary, rgba(255, 255, 255, .3));\r\n    --hairline: var(--figma-color-border, rgba(255, 255, 255, .08));\r\n\r\n    --accent: var(--figma-color-bg-brand, #0d99ff);\r\n    \r\n    --accent-hover: var(--figma-color-bg-brand-hover, #007be5);\r\n    --accent-track: var(--figma-color-bg-brand-secondary, #143d59);\r\n    --on-brand: var(--figma-color-text-onbrand, #fff);\r\n    --icon-brand: var(--figma-color-icon-brand, #0d99ff);\r\n    --selected-border: var(--figma-color-border-selected, #0d99ff);\r\n    --ok: var(--figma-color-bg-success, #14ae5c);\r\n    --err: var(--figma-color-bg-danger, #f24822);\r\n    --off: var(--figma-color-bg-disabled, #383838);\r\n    --off-fg: var(--figma-color-text-disabled, rgba(255, 255, 255, .28));\r\n\r\n    \r\n    --ease-out: cubic-bezier(.2, .9, .3, 1);\r\n    --ease-in: cubic-bezier(.4, 0, 1, 1);\r\n    --spring: cubic-bezier(.22, 1.25, .36, 1);\r\n    --t-instant: 75ms;\r\n    --t-fast: 150ms;\r\n    --t-mid: 220ms;\r\n    \r\n    --row: 28px;\r\n    --font-native: 11px/16px Inter, -apple-system, BlinkMacSystemFont, \"Segoe UI\", \"PingFang SC\", \"Microsoft YaHei\", sans-serif;\r\n  }\r\n\r\n  * { box-sizing: border-box; }\r\n  html, body {\r\n    margin: 0;\r\n    overflow: hidden;\r\n    background: var(--bg);\r\n  }\r\n\r\n  body {\r\n    font: var(--font-native);\r\n    color: var(--ink);\r\n    -webkit-font-smoothing: antialiased;\r\n    user-select: none;\r\n    font-variant-numeric: tabular-nums;\r\n  }\r\n\r\n  \r\n  #app {\r\n    display: flex;\r\n    flex-direction: column;\r\n  }\r\n\r\n  button {\r\n    font: inherit;\r\n    color: inherit;\r\n    background: none;\r\n    border: 0;\r\n    padding: 0;\r\n    cursor: pointer;\r\n  }\r\n  button:focus-visible,\r\n  [tabindex=\"0\"]:focus-visible {\r\n    outline: 1.5px solid var(--selected-border);\r\n    outline-offset: -1.5px;\r\n  }\r\n\r\n  \r\n  .fold {\r\n    display: grid;\r\n    grid-template-rows: 0fr;\r\n    opacity: 0;\r\n    transition:\r\n      grid-template-rows var(--t-mid) var(--ease-out),\r\n      opacity var(--t-fast) var(--ease-out);\r\n  }\r\n  .fold.open {\r\n    grid-template-rows: 1fr;\r\n    opacity: 1;\r\n  }\r\n  .fold > .fold-inner {\r\n    overflow: hidden;\r\n    \r\n    min-height: 0;\r\n  }\r\n\r\n  \r\n  .act {\r\n    flex: none;\r\n    width: 24px;\r\n    height: 24px;\r\n    border-radius: 4px;\r\n    display: inline-flex;\r\n    align-items: center;\r\n    justify-content: center;\r\n    transition:\r\n      background-color var(--t-fast) var(--ease-out),\r\n      color var(--t-fast) var(--ease-out),\r\n      opacity var(--t-fast) var(--ease-out),\r\n      transform var(--t-instant) var(--ease-out);\r\n  }\r\n  \r\n  #selbar {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 8px;\r\n    width: 100%;\r\n    height: var(--row);\r\n    padding: 0 8px 0 var(--pad-x);\r\n    background: var(--bg-section);\r\n    color: var(--ink);\r\n    text-align: left;\r\n    transition: background-color var(--t-fast) var(--ease-out);\r\n  }\r\n  #selbar:hover { background: var(--bg-hover); }\r\n  #selbar:active { background: var(--bg-pressed); }\r\n  #selbar .sel-txt {\r\n    flex: 1;\r\n    min-width: 0;\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n  }\r\n  #selbar .act { color: var(--icon-brand); }\r\n  #selbar:hover .act { transform: scale(1.1); }\r\n\r\n  \r\n  .list-scroll {\r\n    max-height: calc(var(--row) * 5.5);\r\n    overflow-y: auto;\r\n    overscroll-behavior: contain;\r\n  }\r\n  .list-scroll.more {\r\n    -webkit-mask-image: linear-gradient(to bottom, #000 calc(100% - 20px), transparent 100%);\r\n  }\r\n  .list-scroll::-webkit-scrollbar { width: 4px; }\r\n  .list-scroll::-webkit-scrollbar-thumb {\r\n    background: var(--hairline);\r\n    border-radius: 999px;\r\n  }\r\n\r\n  .brow {\r\n    display: flex;\r\n    align-items: center;\r\n    gap: 8px;\r\n    height: var(--row);\r\n    padding: 0 8px 0 var(--pad-x);\r\n    animation: rowIn var(--t-fast) var(--ease-out) both;\r\n    transition:\r\n      background-color var(--t-instant) var(--ease-out),\r\n      opacity var(--t-fast) var(--ease-in),\r\n      height var(--t-fast) var(--ease-in),\r\n      transform var(--t-fast) var(--ease-in);\r\n  }\r\n  @keyframes rowIn {\r\n    from { opacity: 0; transform: translateY(-3px); }\r\n    to   { opacity: 1; transform: translateY(0); }\r\n  }\r\n  .brow:hover { background: var(--bg-hover); }\r\n\r\n  .brow .nm {\r\n    flex: 1;\r\n    min-width: 0;\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n    color: var(--ink);\r\n  }\r\n  .brow .pgn {\r\n    flex: 0 1 30%;\r\n    min-width: 0;\r\n    overflow: hidden;\r\n    text-overflow: ellipsis;\r\n    white-space: nowrap;\r\n    color: var(--ink-3);\r\n    font-size: 10px;\r\n    text-align: right;\r\n  }\r\n  .brow .x {\r\n    color: var(--ink-2);\r\n    opacity: 0;\r\n  }\r\n  .brow:hover .x,\r\n  .brow:focus-within .x { opacity: 1; }\r\n  .brow .x:hover { background: var(--bg-pressed); color: var(--ink); }\r\n  .brow .x:active { transform: scale(.88); }\r\n\r\n  .brow.removing {\r\n    opacity: 0;\r\n    height: 0;\r\n    transform: translateX(8px);\r\n    overflow: hidden;\r\n    pointer-events: none;\r\n  }\r\n\r\n  \r\n  .foot {\r\n    padding: 8px var(--pad-x) 12px;\r\n    border-top: 1px solid var(--hairline);\r\n  }\r\n  \r\n  #app.compact .foot {\r\n    border-top-color: transparent;\r\n    padding-top: 2px;\r\n  }\r\n\r\n  #go {\r\n    position: relative;\r\n    overflow: hidden;\r\n    width: 100%;\r\n    height: var(--btn);\r\n    border-radius: 6px;\r\n    background: var(--accent);\r\n    color: var(--on-brand);\r\n    text-align: center;\r\n    transform-origin: center bottom;\r\n    transition:\r\n      background-color var(--t-fast) var(--ease-out),\r\n      transform var(--t-mid) var(--spring);\r\n  }\r\n  #go:hover:not(:disabled) { background: var(--accent-hover); }\r\n  #go:active:not(:disabled) {\r\n    background: var(--accent-hover);\r\n    transform: scaleX(1.01) scaleY(.95);\r\n    transition-duration: var(--t-instant);\r\n    transition-timing-function: var(--ease-out);\r\n  }\r\n  #go:disabled { background: var(--off); color: var(--off-fg); cursor: default; transform: none; }\r\n\r\n  #go[data-tone=\"running\"] { background: var(--accent-track); cursor: progress; }\r\n  #go[data-tone=\"saved\"]   { background: var(--ok); cursor: default; animation: confirmPop .36s var(--spring); }\r\n  #go[data-tone=\"failed\"]  { background: var(--err); animation: errShake .32s var(--ease-out); }\r\n\r\n  @keyframes confirmPop {\r\n    0%   { transform: scaleX(1.015) scaleY(.94); }\r\n    55%  { transform: scaleX(.994) scaleY(1.02); }\r\n    100% { transform: scale(1); }\r\n  }\r\n  @keyframes errShake {\r\n    0%, 100% { transform: translateX(0); }\r\n    22% { transform: translateX(-3px); }\r\n    46% { transform: translateX(3px); }\r\n    70% { transform: translateX(-2px); }\r\n    88% { transform: translateX(1px); }\r\n  }\r\n\r\n  .fill {\r\n    position: absolute;\r\n    inset: 0 auto 0 0;\r\n    width: 0;\r\n    background: var(--accent);\r\n    transition: width 160ms linear;\r\n    pointer-events: none;\r\n  }\r\n  #go:not([data-tone=\"running\"]) .fill { width: 0 !important; transition: none; }\r\n  .fill.sweep {\r\n    width: 34%;\r\n    animation: sweep 1.05s var(--ease-out) infinite;\r\n  }\r\n  @keyframes sweep {\r\n    from { left: -34%; }\r\n    to   { left: 100%; }\r\n  }\r\n\r\n  .label {\r\n    position: relative;\r\n    z-index: 1;\r\n    display: inline-block;\r\n    animation: labelIn var(--t-fast) var(--ease-out);\r\n  }\r\n  @keyframes labelIn {\r\n    from { opacity: 0; transform: translateY(3px); }\r\n    to   { opacity: 1; transform: translateY(0); }\r\n  }\r\n\r\n  @media (prefers-reduced-motion: reduce) {\r\n    *, *::before, *::after { animation: none !important; transition: none !important; }\r\n  }\r\n</style>\r\n\r\n<div id=\"app\" class=\"compact\">\r\n  <div class=\"fold\" id=\"selfold\">\r\n    <div class=\"fold-inner\">\r\n      <button id=\"selbar\" type=\"button\">\r\n        <span class=\"sel-txt\" id=\"seltxt\"></span>\r\n        <span class=\"act\" aria-hidden=\"true\">\r\n          <svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\">\r\n            <path d=\"M6 2.25v7.5M2.25 6h7.5\" stroke=\"currentColor\" stroke-width=\"1.25\" stroke-linecap=\"round\"/>\r\n          </svg>\r\n        </span>\r\n      </button>\r\n    </div>\r\n  </div>\r\n\r\n  <div class=\"fold\" id=\"basketfold\">\r\n    <div class=\"fold-inner\">\r\n      <div class=\"list-scroll\" id=\"brows\"></div>\r\n    </div>\r\n  </div>\r\n\r\n  <footer class=\"foot\">\r\n    <button id=\"go\" type=\"button\" data-tone=\"idle\">\r\n      <span class=\"fill\" id=\"fill\"></span>\r\n      <span class=\"label\" id=\"label\">Export document</span>\r\n    </button>\r\n  </footer>\r\n</div>\r\n\r\n<script>\r\n\r\nconst FRAME = {\r\n  width: 280,\r\n  pad: 12,\r\n  btn: 24,\r\n};\r\n\r\nconst HEIGHT = 2 + FRAME.btn + FRAME.pad + 1;\r\n\r\nconst initial = { k: \"idle\" };\r\n\r\nfunction reduce(panel, ev) {\r\n  switch (ev.type) {\r\n    case \"start\":\r\n      return panel.k === \"idle\" || panel.k === \"failed\" ? { k: \"running\", done: 0, total: 0 } : panel;\r\n    case \"progress\":\r\n      return panel.k === \"running\" ? { k: \"running\", done: ev.done, total: ev.total } : panel;\r\n    case \"images\":\r\n      return panel.k === \"running\" ? { ...panel, image: { done: ev.done, total: ev.total } } : panel;\r\n    case \"done\":\r\n      return panel.k === \"running\" ? { k: \"saved\" } : panel;\r\n    case \"fail\":\r\n      return panel.k === \"running\" ? { k: \"failed\", error: ev.error } : panel;\r\n    case \"settle\":\r\n      return panel.k === \"saved\" ? initial : panel;\r\n    default:\r\n      return panel;\r\n  }\r\n}\r\n\r\nfunction percent(done, total) {\r\n  if (!total) return null;\r\n  return Math.min(99, Math.floor((done / total) * 100));\r\n}\r\n\r\nfunction chrome(panel, selected) {\r\n  const base = { fill: \"\", sweep: false, hint: \"\" };\r\n  switch (panel.k) {\r\n    case \"idle\":\r\n      return { ...base, tone: \"idle\", label: \"Export\", disabled: selected === 0 };\r\n    case \"running\": {\r\n      const p = percent(panel.done, panel.total);\r\n      return { ...base, tone: \"running\", label: p === null ? \"Exporting\" : `Exporting ${p}%`,\r\n        disabled: true, fill: p === null ? \"\" : `${p}%`, sweep: p === null };\r\n    }\r\n    case \"saved\":\r\n      return { ...base, tone: \"saved\", label: \"Saved\", disabled: true };\r\n    case \"failed\":\r\n      return { ...base, tone: \"failed\", label: \"Retry\", disabled: false,\r\n        hint: String(panel.error).split(\"\\n\")[0] };\r\n    default:\r\n      return { ...base, tone: \"idle\", label: \"Export\", disabled: true };\r\n  }\r\n}\r\n\nfunction zipStore(files) {\r\n  const enc = new TextEncoder();\r\n  const parts = [];\r\n  const central = [];\r\n  let offset = 0;\r\n\r\n  for (const f of files) {\r\n    const name = enc.encode(f.name);\r\n    const crc = crc32(f.data);\r\n\r\n    const local = new Uint8Array(30 + name.length);\r\n    const lv = new DataView(local.buffer);\r\n    lv.setUint32(0, 0x04034b50, true);\r\n    lv.setUint16(4, 20, true);\r\n    lv.setUint16(6, 0x0800, true);\r\n    lv.setUint16(8, 0, true);\r\n    lv.setUint16(10, 0, true);\r\n    lv.setUint16(12, 0x21, true);\r\n    lv.setUint32(14, crc, true);\r\n    lv.setUint32(18, f.data.length, true);\r\n    lv.setUint32(22, f.data.length, true);\r\n    lv.setUint16(26, name.length, true);\r\n    lv.setUint16(28, 0, true);\r\n    local.set(name, 30);\r\n    parts.push(local, f.data);\r\n\r\n    const cd = new Uint8Array(46 + name.length);\r\n    const cv = new DataView(cd.buffer);\r\n    cv.setUint32(0, 0x02014b50, true);\r\n    cv.setUint16(4, 20, true);\r\n    cv.setUint16(6, 20, true);\r\n    cv.setUint16(8, 0x0800, true);\r\n    cv.setUint16(10, 0, true);\r\n    cv.setUint16(12, 0, true);\r\n    cv.setUint16(14, 0x21, true);\r\n    cv.setUint32(16, crc, true);\r\n    cv.setUint32(20, f.data.length, true);\r\n    cv.setUint32(24, f.data.length, true);\r\n    cv.setUint16(28, name.length, true);\r\n    cv.setUint32(42, offset, true);\r\n    cd.set(name, 46);\r\n    central.push(cd);\r\n\r\n    offset += local.length + f.data.length;\r\n  }\r\n\r\n  const cdSize = central.reduce((a, c) => a + c.length, 0);\r\n  const eocd = new Uint8Array(22);\r\n  const ev = new DataView(eocd.buffer);\r\n  ev.setUint32(0, 0x06054b50, true);\r\n  ev.setUint16(8, files.length, true);\r\n  ev.setUint16(10, files.length, true);\r\n  ev.setUint32(12, cdSize, true);\r\n  ev.setUint32(16, offset, true);\r\n\r\n  return new Blob([...parts, ...central, eocd], { type: \"application/zip\" });\r\n}\r\n\r\nconst CRC = (() => {\r\n  const t = new Uint32Array(256);\r\n  for (let i = 0; i < 256; i++) {\r\n    let c = i;\r\n    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;\r\n    t[i] = c >>> 0;\r\n  }\r\n  return t;\r\n})();\r\n\r\nfunction crc32(u8) {\r\n  let c = 0xffffffff;\r\n  for (let i = 0; i < u8.length; i++) c = CRC[(c ^ u8[i]) & 0xff] ^ (c >>> 8);\r\n  return (c ^ 0xffffffff) >>> 0;\r\n}\r\n\r\nfunction b64ToBytes(b64) {\r\n  const bin = atob(b64);\r\n  const out = new Uint8Array(bin.length);\r\n  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);\r\n  return out;\r\n}\r\n\n\r\n\r\nconst FIGMA = /\\(figma\\)([A-Za-z0-9+/=]+)\\(\\/figma\\)/;\r\nconst META = /\\(figmeta\\)([A-Za-z0-9+/=]+)\\(\\/figmeta\\)/;\r\n\r\nconst FILE_URL = /figma\\.com\\/(?:design|file|board|slides|proto)\\/([A-Za-z0-9]{12,})/;\r\nfunction fileKeyOf(text) {\r\n  const m = FILE_URL.exec(String(text ?? \"\"));\r\n  return m ? m[1] : null;\r\n}\r\n\r\nfunction nodeIdsOf(selectedNodeData) {\r\n  const ids = String(selectedNodeData ?? \"\")\r\n    .split(\",\")\r\n    .map((s) => s.split(\"|\")[0].trim())\r\n    .filter(Boolean);\r\n  return [...new Set(ids)];\r\n}\r\n\r\nfunction parsePaste(html) {\r\n  if (!html) return { k: \"ignored\", why: \"no-html\" };\r\n  const figma = FIGMA.exec(html);\r\n  const meta = META.exec(html);\r\n  if (!figma) return { k: \"ignored\", why: \"no-figma\" };\r\n  if (!meta) return { k: \"ignored\", why: \"no-figmeta\" };\r\n\r\n  let fig, envelope;\r\n  try {\r\n    fig = b64ToBytes(figma[1]);\r\n  } catch (e) {\r\n    return { k: \"ignored\", why: \"bad-figma\" };\r\n  }\r\n  try {\r\n    envelope = JSON.parse(new TextDecoder().decode(b64ToBytes(meta[1])));\r\n  } catch (e) {\r\n    return { k: \"ignored\", why: \"bad-figmeta\" };\r\n  }\r\n  if (!fig.length) return { k: \"ignored\", why: \"empty-figma\" };\r\n\r\n  return { k: \"copied\", fig, nodeIds: nodeIdsOf(envelope.selectedNodeData) };\r\n}\r\n\r\nconst app = document.getElementById('app');\r\nconst selfoldEl = document.getElementById('selfold');\r\nconst selbarEl = document.getElementById('selbar');\r\nconst seltxtEl = document.getElementById('seltxt');\r\nconst basketfoldEl = document.getElementById('basketfold');\r\nconst browsEl = document.getElementById('brows');\r\nconst go = document.getElementById('go');\r\nconst fill = document.getElementById('fill');\r\nlet labelEl = document.getElementById('label');\r\n\r\nfor (const [k, v] of Object.entries(FRAME)) {\r\n  document.documentElement.style.setProperty('--' + (k === 'pad' ? 'pad-x' : k), v + 'px');\r\n}\r\n\r\nconst SAVED_MS = 1500;\r\nconst REMOVE_MS = 150;\r\n\r\nlet panel = initial;\r\nlet lastKind = null;\r\nconst bags = {};\r\nlet keyHint = null;\r\n\r\nconst basket = new Map();\r\nconst removingIds = new Set();\r\nconst seenRows = new Set();\r\nlet selNodes = [];\r\n\r\nconst MOD = /Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl';\r\n\r\nconst MINUS_SVG = '<svg width=\"12\" height=\"12\" viewBox=\"0 0 12 12\" fill=\"none\" aria-hidden=\"true\"><path d=\"M2.75 6h6.5\" stroke=\"currentColor\" stroke-width=\"1.25\" stroke-linecap=\"round\"/></svg>';\r\n\r\nfunction post(msg) {\r\n  parent.postMessage({ pluginMessage: msg }, '*');\r\n}\r\n\r\nlet winH = 0;\r\nlet rafResize = 0;\r\nnew ResizeObserver(() => {\r\n  if (rafResize) return;\r\n  rafResize = requestAnimationFrame(() => {\r\n    rafResize = 0;\r\n    const h = Math.ceil(app.getBoundingClientRect().height);\r\n    if (h === winH || h <= 0) return;\r\n    winH = h;\r\n    post({ type: 'resize', height: h });\r\n  });\r\n}).observe(app);\r\n\r\nfunction setLabel(text, kind) {\r\n  if (kind === lastKind && labelEl.textContent === text) return;\r\n  if (kind === lastKind) {\r\n    labelEl.textContent = text;\r\n    return;\r\n  }\r\n  lastKind = kind;\r\n  const span = document.createElement('span');\r\n  span.className = 'label';\r\n  span.textContent = text;\r\n  labelEl.replaceWith(span);\r\n  labelEl = span;\r\n}\r\n\r\nfunction removeNode(id, rowEl) {\r\n  if (removingIds.has(id) || !basket.has(id)) return;\r\n  removingIds.add(id);\r\n  if (rowEl) rowEl.classList.add('removing');\r\n\r\n  setTimeout(() => {\r\n    removingIds.delete(id);\r\n    if (!basket.delete(id)) return;\r\n    seenRows.delete(id);\r\n    render();\r\n  }, REMOVE_MS);\r\n}\r\n\r\nfunction renderBasket() {\r\n  const entries = [...basket.values()];\r\n  const key = entries.map((n) => n.id).join('\\0');\r\n  if (key !== renderBasket.key) {\r\n    renderBasket.key = key;\r\n    const frag = document.createDocumentFragment();\r\n\r\n    entries.forEach((n, idx) => {\r\n      const row = document.createElement('div');\r\n      row.className = 'brow';\r\n      row.tabIndex = 0;\r\n      if (seenRows.has(n.id)) row.style.animation = 'none';\r\n      else {\r\n        row.style.animationDelay = Math.min(idx * 16, 96) + 'ms';\r\n        seenRows.add(n.id);\r\n      }\r\n      const nm = document.createElement('span');\r\n      nm.className = 'nm';\r\n      nm.textContent = n.name;\r\n      nm.title = n.name;\r\n\r\n      const pgn = document.createElement('span');\r\n      pgn.className = 'pgn';\r\n      pgn.textContent = n.page || '';\r\n      if (n.page) pgn.title = n.page;\r\n\r\n      const x = document.createElement('button');\r\n      x.type = 'button';\r\n      x.className = 'x act';\r\n      x.innerHTML = MINUS_SVG;\r\n      x.title = 'Remove';\r\n      x.setAttribute('aria-label', 'Remove ' + n.name);\r\n\r\n      x.addEventListener('click', (e) => {\r\n        e.stopPropagation();\r\n        removeNode(n.id, row);\r\n      });\r\n\r\n      row.addEventListener('keydown', (e) => {\r\n        if (e.key === 'Delete' || e.key === 'Backspace') {\r\n          e.preventDefault();\r\n          removeNode(n.id, row);\r\n        } else if (e.key === 'Enter' || e.key === ' ') {\r\n          e.preventDefault();\r\n          x.focus();\r\n        }\r\n      });\r\n\r\n      row.append(nm, pgn, x);\r\n      frag.appendChild(row);\r\n    });\r\n\r\n    browsEl.replaceChildren(frag);\r\n  }\r\n  markMore();\r\n}\r\n\r\nfunction markMore() {\r\n  browsEl.classList.toggle('more', browsEl.scrollTop + browsEl.clientHeight < browsEl.scrollHeight - 1);\r\n}\r\nbrowsEl.addEventListener('scroll', markMore, { passive: true });\r\n\r\nfunction renderControls() {\r\n  const count = basket.size;\r\n  const hasBasket = count > 0;\r\n  const fresh = selNodes.filter((nd) => !basket.has(nd.id));\r\n  const hasFresh = fresh.length > 0;\r\n\r\n  selfoldEl.classList.toggle('open', hasFresh);\r\n  if (hasFresh) {\r\n    seltxtEl.textContent = fresh.length + ' selected ' + (fresh.length === 1 ? 'layer' : 'layers');\r\n    selbarEl.title = 'Add to the export basket (or paste with ' + MOD + '+V)';\r\n  }\r\n\r\n  basketfoldEl.classList.toggle('open', hasBasket);\r\n  app.classList.toggle('compact', !hasBasket && !hasFresh);\r\n\r\n  const c = chrome(panel, count || null);\r\n  if (panel.k === 'idle') {\r\n    const idleText = hasBasket\r\n      ? 'Export ' + count + (count === 1 ? ' layer' : ' layers')\r\n      : 'Export document';\r\n    setLabel(idleText, 'idle');\r\n  } else {\r\n    setLabel(c.label, panel.k);\r\n  }\r\n\r\n  go.disabled = panel.k === 'idle' ? false : c.disabled;\r\n  go.dataset.tone = c.tone;\r\n  go.title = c.hint;\r\n  fill.classList.toggle('sweep', c.sweep);\r\n  fill.style.width = c.fill;\r\n}\r\n\r\nfunction render() {\r\n  renderControls();\r\n  renderBasket();\r\n}\r\n\r\nfunction dispatch(ev) {\r\n  const next = reduce(panel, ev);\r\n  if (next === panel) return;\r\n  panel = next;\r\n  renderControls();\r\n}\r\n\r\nfunction fail(error) {\r\n  console.error(error);\r\n  if (panel.k === 'running') dispatch({ type: 'fail', error });\r\n  else panel = { k: 'failed', error };\r\n  renderControls();\r\n  post({ type: 'notify', error: String(error).split('\\n')[0] });\r\n}\r\n\r\nfunction save(value) {\r\n  const enc = new TextEncoder();\r\n  const files = [{ name: 'design.json', data: enc.encode(JSON.stringify(value)) }];\r\n  for (const im of bags.doc || []) files.push({ name: im.path, data: b64ToBytes(im.b64) });\r\n  for (const k of Object.keys(bags)) delete bags[k];\r\n\r\n  const url = URL.createObjectURL(zipStore(files));\r\n  const a = document.createElement('a');\r\n  a.href = url;\r\n  a.download = 'roundtrip-doc-' + new Date().toISOString().replace(/[:.]/g, '-') + '.zip';\r\n  a.click();\r\n  setTimeout(() => URL.revokeObjectURL(url), 20000);\r\n}\r\n\r\nwindow.onmessage = (e) => {\r\n  const m = e.data && e.data.pluginMessage;\r\n  if (!m) return;\r\n  try {\r\n    if (m.type === 'image') {\r\n      const b = m.bag || 'doc';\r\n      if (!bags[b]) bags[b] = [];\r\n      bags[b].push({ path: m.path, b64: m.b64 });\r\n      return;\r\n    }\r\n    if (m.type === 'selection') {\r\n      selNodes = Array.isArray(m.nodes) ? m.nodes : [];\r\n      renderControls();\r\n      return;\r\n    }\r\n    if (m.type === 'resolved-nodes') {\r\n      const list = Array.isArray(m.nodes) ? m.nodes : [];\r\n      if (!list.length) {\r\n        post({ type: 'notify', text: 'No matching layers found in this file' });\r\n        return;\r\n      }\r\n      for (const node of list) basket.set(node.id, node);\r\n      render();\r\n      return;\r\n    }\r\n    if (m.type === 'progress') return dispatch({ type: 'progress', done: m.done, total: m.total });\r\n    if (m.type === 'images') return dispatch({ type: 'images', done: m.done, total: m.total });\r\n    if (m.type !== 'doc') return;\r\n    if (!m.ok) return fail(m.error);\r\n    save(m.value);\r\n    dispatch({ type: 'done' });\r\n    setTimeout(() => dispatch({ type: 'settle' }), SAVED_MS);\r\n  } catch (err) {\r\n    fail(String((err && err.stack) || err));\r\n  }\r\n};\r\n\r\nfunction start(nodeIds) {\r\n  for (const k of Object.keys(bags)) delete bags[k];\r\n  dispatch({ type: 'start' });\r\n  const msg = { type: 'export', nodeIds, fileKey: keyHint };\r\n  if (!nodeIds) msg.scope = 'document';\r\n  post(msg);\r\n}\r\n\r\ngo.addEventListener('click', () => {\r\n  if (go.disabled) return;\r\n  start(basket.size ? [...basket.keys()] : undefined);\r\n});\r\n\r\nfunction addSelection() {\r\n  const fresh = selNodes.filter((nd) => !basket.has(nd.id));\r\n  if (!fresh.length) return;\r\n  for (const nd of fresh) basket.set(nd.id, nd);\r\n  render();\r\n}\r\n\r\nselbarEl.addEventListener('click', addSelection);\r\n\r\ndocument.addEventListener('paste', (e) => {\r\n  if (panel.k === 'running') return;\r\n  const html = e.clipboardData && e.clipboardData.getData('text/html');\r\n  const p = parsePaste(html);\r\n  if (p.k !== 'copied') {\r\n    const key = fileKeyOf(e.clipboardData && e.clipboardData.getData('text/plain'));\r\n    if (key) {\r\n      e.preventDefault();\r\n      keyHint = key;\r\n      post({ type: 'notify', text: 'File key noted for the next export' });\r\n      return;\r\n    }\r\n    if (p.why !== 'no-html' && p.why !== 'no-figma') console.error('paste ignored: ' + p.why);\r\n    return;\r\n  }\r\n  e.preventDefault();\r\n  if (!p.nodeIds.length) return;\r\n  post({ type: 'resolve-nodes', nodeIds: p.nodeIds });\r\n});\r\n\r\nrender();\r\n\r\n</script>\r\n";
globalThis.__rtJob = async function (figma) {
  const TYPE_MAP = {
    RECTANGLE: "ROUNDED_RECTANGLE", COMPONENT: "SYMBOL", COMPONENT_SET: "COMPONENT_SET",
    INSTANCE: "INSTANCE", FRAME: "FRAME", GROUP: "GROUP", TEXT: "TEXT", VECTOR: "VECTOR",
    ELLIPSE: "ELLIPSE", LINE: "LINE", BOOLEAN_OPERATION: "BOOLEAN_OPERATION",
    SECTION: "SECTION", SLICE: "SLICE", STAR: "STAR", POLYGON: "REGULAR_POLYGON",
  };
  const lose = (id, member, why) => {
    throw new Error(`export-doc: cannot export ${member} of ${id}: ${why}`);
  };

  let fileKey = null, fileKeyError = null, editorType = null, rootName = null;
  try { fileKey = figma.fileKey ?? null; } catch (e) { fileKeyError = String((e && e.message) || e); }
  try { editorType = figma.editorType ?? null; } catch (e) {  }
  try { rootName = figma.root.name ?? null; } catch (e) {  }
  let fileKeySource = fileKey ? "plugin" : "none";

  const onProgress = typeof globalThis.__rtOnProgress === "function" ? globalThis.__rtOnProgress : null;
  const onImageRaw = typeof globalThis.__rtOnImage === "function" ? globalThis.__rtOnImage : null;
  const onImages = typeof globalThis.__rtOnImages === "function" ? globalThis.__rtOnImages : null;
  let done = 0;
  let total = 0;
  let bag = null;
  const progress = () => { if (onProgress) onProgress(done, total); };
  const emitImage = (imageFiles, path, b64) => {
    if (onImageRaw) onImageRaw(path, b64, bag);
    else imageFiles.push({ path, b64 });
  };

  const sizeOf = (n) => 1 + (n.type === "INSTANCE" ? 0 : (n.children ?? []).reduce((a, c) => a + sizeOf(c), 0));
  const previewsOf = (n) => (n.type === "COMPONENT" ? 1 : 0) + (n.type === "INSTANCE" ? 0 : (n.children ?? []).reduce((a, c) => a + previewsOf(c), 0));

  const numUnits = (u) => {
    const unit = u?.unit;
    if (unit === "AUTO") return { value: 100, units: "PERCENT" };
    if (unit === "PIXELS" || unit === "PERCENT") return { value: u.value, units: unit };
    throw new Error(`export-doc: unknown NumberUnits variant ${JSON.stringify(u)}`);
  };
  const mapColor = (c, a) => (c ? { r: c.r, g: c.g, b: c.b, a: a ?? c.a ?? 1 } : undefined);
  const mapEffects = (arr) =>
    (arr ?? []).map((e) => {
      const out = { type: e.type, visible: e.visible !== false, blendMode: e.blendMode ?? "NORMAL" };
      if (e.color) out.color = mapColor(e.color);
      if (e.offset) out.offset = { x: e.offset.x, y: e.offset.y };
      if (e.radius !== undefined) out.radius = e.radius;
      if (e.spread !== undefined) out.spread = e.spread;
      if (e.type === "DROP_SHADOW" || e.type === "INNER_SHADOW") out.showShadowBehindNode = true;
      return out;
    });
  const relative = (p, c) => {
    const [[a, b, tx], [cc, d, ty]] = p, det = a * d - b * cc;
    const ia = d / det, ib = -b / det, ic = -cc / det, id = a / det;
    const itx = -(ia * tx + ib * ty), ity = -(ic * tx + id * ty);
    return [
      [ia * c[0][0] + ib * c[1][0], ia * c[0][1] + ib * c[1][1], ia * c[0][2] + ib * c[1][2] + itx],
      [ic * c[0][0] + id * c[1][0], ic * c[0][1] + id * c[1][1], ic * c[0][2] + id * c[1][2] + ity],
    ];
  };
  const guidOf = (s) => { const [a, b] = s.replace(/^I/, "").split(":").map(Number); return { sessionID: a, localID: b }; };
  const extOf = (b) => b?.[0] === 0x89 && b?.[1] === 0x50 ? ".png" : b?.[0] === 0xFF && b?.[1] === 0xD8 ? ".jpg" : b?.[0] === 0x47 && b?.[1] === 0x49 ? ".gif" : b?.[0] === 0x52 && b?.[1] === 0x49 ? ".webp" : ".png";

  const extractScope = async (inputs, wantPreviews) => {
    const images = {};
    const imageFiles = [];
    const masters = new Map();
    const masterNodes = new Map();
    const setOf = new Map();
    const emitted = new Set();
    const rasterNodes = [];

    const RASTER_TYPES = new Set(["VECTOR", "ELLIPSE", "STAR", "POLYGON", "LINE", "BOOLEAN_OPERATION"]);
    const visibleFill = (n) => (n.fills ?? []).some((p) => p && p.visible !== false && p.type);
    const radiiOf = (n) => {
      if (n.cornerRadius === figma.mixed)
        return [n.topLeftRadius, n.topRightRadius, n.bottomLeftRadius, n.bottomRightRadius];
      return [n.cornerRadius];
    };
    const needsRaster = (n) => {
      if (RASTER_TYPES.has(n.type)) return true;
      if (!["RECTANGLE", "FRAME"].includes(n.type)) return false;
      return visibleFill(n) && radiiOf(n).some((r) => typeof r === "number" && r > 0);
    };
    const queueRaster = (n) => { if (needsRaster(n)) rasterNodes.push(n); };

    const LOOK_KEYS = ["fills", "strokes", "strokeWeight", "width", "height",
      "cornerRadius", "topLeftRadius", "topRightRadius", "bottomLeftRadius", "bottomRightRadius"];
    const lookOf = (n) => {
      const o = { width: n.width, height: n.height };
      for (const k of LOOK_KEYS) if (k in n) o[k] = n[k] === figma.mixed ? "mixed" : n[k];
      return JSON.stringify(o);
    };
    const memberById = (mc, id) => mc.findOne((x) => x.id === id);
    const queueInstanceRasters = async (inst) => {
      const seen = new Set();
      for (const n of inst.findAll(() => true)) {
        if (n.type === "INSTANCE") continue;
        if (!needsRaster(n)) continue;
        const sid = n.id.split(";").pop();
        if (seen.has(sid)) continue;
        seen.add(sid);
        const mm = memberById(await inst.getMainComponentAsync(), sid);
        if (mm && lookOf(n) === lookOf(mm)) continue;
        rasterNodes.push({ node: n, key: n.id });
      }
    };

    const mapPaint = (p) => {
      if (!p || !p.type) return p;
      const out = { type: p.type };
      if (p.visible !== undefined) out.visible = p.visible;
      if (p.opacity !== undefined) out.opacity = p.opacity;
      if (p.blendMode) out.blendMode = p.blendMode;
      if (p.type === "SOLID") { out.color = mapColor(p.color); return out; }
      if (p.type === "IMAGE") {
        const h = p.imageHash;
        if (h) {
          out.image = { hash: h };
          images[h] = `images/${h}.png`;
        }
        if (p.scaleMode) out.imageScaleMode = p.scaleMode;
        if (p.imageTransform) out.transform = {
          m00: p.imageTransform[0][0], m01: p.imageTransform[0][1], m02: p.imageTransform[0][2],
          m10: p.imageTransform[1][0], m11: p.imageTransform[1][1], m12: p.imageTransform[1][2],
        };
        return out;
      }
      if (p.gradientStops)
        out.gradientStops = p.gradientStops.map((s) => ({ position: s.position, color: mapColor(s.color) }));
      if (p.gradientTransform) out.gradientTransform = {
        m00: p.gradientTransform[0][0], m01: p.gradientTransform[0][1], m02: p.gradientTransform[0][2],
        m10: p.gradientTransform[1][0], m11: p.gradientTransform[1][1], m12: p.gradientTransform[1][2],
      };
      return out;
    };

    const membersOf = (n) => {
      const d = {};
      d.type = TYPE_MAP[n.type] ?? n.type;
      if (!TYPE_MAP[n.type]) lose(n.id, "type", n.type);
      d.name = n.name;
      if ("relativeTransform" in n && n.relativeTransform) {
        const pa = n.parent && "absoluteTransform" in n.parent ? n.parent.absoluteTransform : null;
        const t = pa && n.absoluteTransform ? relative(pa, n.absoluteTransform) : n.relativeTransform;
        d.transform = { m00: t[0][0], m01: t[0][1], m02: t[0][2], m10: t[1][0], m11: t[1][1], m12: t[1][2] };
      }
      if (n.width !== undefined && n.height !== undefined) d.size = { x: n.width, y: n.height };
      if (n.opacity !== undefined) d.opacity = n.opacity;
      if (n.visible !== undefined) d.visible = n.visible;
      if (n.locked) d.locked = true;
      if (Array.isArray(n.fills)) d.fillPaints = n.fills.map(mapPaint).filter(Boolean);
      if (Array.isArray(n.strokes)) d.strokePaints = n.strokes.map(mapPaint).filter(Boolean);
      if (n.strokeWeight === figma.mixed) {
        d.borderStrokeWeightsIndependent = true;
        d.borderTopWeight = n.strokeTopWeight;
        d.borderBottomWeight = n.strokeBottomWeight;
        d.borderLeftWeight = n.strokeLeftWeight;
        d.borderRightWeight = n.strokeRightWeight;
      } else if (n.strokeWeight !== undefined) d.strokeWeight = n.strokeWeight;
      if (n.strokeAlign) d.strokeAlign = n.strokeAlign;
      if (n.strokeJoin) d.strokeJoin = n.strokeJoin;
      if (Array.isArray(n.dashPattern) && n.dashPattern.length) d.dashPattern = n.dashPattern;
      if (Array.isArray(n.effects)) d.effects = mapEffects(n.effects);
      if (n.cornerRadius === figma.mixed) d.rectangleCornerRadiiIndependent = true;
      else if (n.cornerRadius !== undefined) d.cornerRadius = n.cornerRadius;
      for (const [api, wire] of [["topLeftRadius","rectangleTopLeftCornerRadius"],["topRightRadius","rectangleTopRightCornerRadius"],
        ["bottomLeftRadius","rectangleBottomLeftCornerRadius"],["bottomRightRadius","rectangleBottomRightCornerRadius"]])
        if (n[api] !== undefined) d[wire] = n[api];
      if (n.constraints) { d.horizontalConstraint = n.constraints.horizontal; d.verticalConstraint = n.constraints.vertical; }
      if ("clipsContent" in n) d.frameMaskDisabled = n.clipsContent === false;
      if ("isMask" in n) { d.mask = n.isMask === true; if (n.isMask && n.maskType) d.maskType = n.maskType; }
      if ("layoutMode" in n && n.layoutMode && n.layoutMode !== "NONE") {
        d.stackMode = n.layoutMode;
        if (n.itemSpacing !== undefined) d.stackSpacing = n.itemSpacing;
        if (n.primaryAxisAlignItems) d.stackPrimaryAlignItems = n.primaryAxisAlignItems;
        if (n.counterAxisAlignItems) d.stackCounterAlignItems = n.counterAxisAlignItems;
        const SIZE_MAP = { FIXED: "FIXED", AUTO: "RESIZE_TO_FIT_WITH_IMPLICIT_SIZE" };
        if (n.primaryAxisSizingMode) d.stackPrimarySizing = SIZE_MAP[n.primaryAxisSizingMode] ?? n.primaryAxisSizingMode;
        if (n.counterAxisSizingMode) d.stackCounterSizing = SIZE_MAP[n.counterAxisSizingMode] ?? n.counterAxisSizingMode;
        if (n.paddingLeft !== undefined) d.stackHorizontalPadding = n.paddingLeft;
        if (n.paddingTop !== undefined) d.stackVerticalPadding = n.paddingTop;
        if (n.paddingBottom !== undefined) d.stackPaddingBottom = n.paddingBottom;
        if (n.paddingRight !== undefined) d.stackPaddingRight = n.paddingRight;
      }
      if (n.type === "TEXT") {
        const chars = n.characters ?? "";
        d.textData = {
          characters: chars,
          lines: chars.split("\n").map(() => ({ lineType: "PLAIN", styleId: 0, indentationLevel: 0,
            sourceDirectionality: "AUTO", listStartOffset: 0, isFirstLineOfList: false })),
        };
        const RANGED = {
          fontName: (v) => ({ family: v.family, style: v.style, postscript: `${v.family}-${v.style.replace(/\s+/g, "")}` }),
          fontSize: (v) => v,
          letterSpacing: numUnits,
          lineHeight: numUnits,
          textCase: (v) => v,
          fills: (v) => v.map(mapPaint).filter(Boolean),
        };
        const WIRE = { fills: "fillPaints" };
        const mixed = Object.keys(RANGED).filter((k) => n[k] === figma.mixed);
        const segs = mixed.length ? n.getStyledTextSegments(mixed) : [];
        for (const [k, map] of Object.entries(RANGED)) {
          if (k === "fills" && !mixed.includes(k)) continue;
          const v = mixed.includes(k) ? segs[0]?.[k] : n[k];
          if (v !== undefined && v !== null) d[WIRE[k] ?? k] = map(v);
        }
        if (segs.length)
          d.styledTextSegments = segs.map((s) => {
            const o = { start: s.start, end: s.end };
            for (const k of mixed) o[k] = RANGED[k](s[k]);
            return o;
          });
        if (n.textAlignHorizontal) d.textAlignHorizontal = n.textAlignHorizontal;
        if (n.textAlignVertical) d.textAlignVertical = n.textAlignVertical;
        if (n.textAutoResize) d.textAutoResize = n.textAutoResize;
      }
      if (n.type === "VECTOR" || n.type === "BOOLEAN_OPERATION") {
        let vp;
        try { vp = n.vectorPaths; } catch (e) { lose(n.id, "vectorPaths", e.message); }
        if (Array.isArray(vp) && vp.length)
          d.fillGeometry = vp.map((p) => ({ path: p.data, windingRule: p.windingRule === "ODD" ? "EVENODD" : "NONZERO", overrideID: 0 }));
        if (n.type === "BOOLEAN_OPERATION" && n.booleanOperation) d.booleanOperation = n.booleanOperation;
      }
      return d;
    };

    const birthIds = (view, inst) => {
      const vs = view.children ?? [], ns = inst.children ?? [];
      if (vs.length !== ns.length) lose(inst.id, "overrideKey", "instance and master differ in shape");
      vs.forEach((v, i) => {
        const born = ns[i].id.split(";").pop();
        if (born !== v.id) v.overrideKey = guidOf(born);
        if (v.type !== "INSTANCE") birthIds(v, ns[i]);
      });
    };

    const needMaster = async (mc, inst) => {
      if (masters.has(mc.id)) return;
      total += sizeOf(mc);
      const view = await toView(mc, true);
      birthIds(view, inst);
      masters.set(mc.id, view);
      masterNodes.set(mc.id, mc);
    };

    const overridesOf = async (inst) => {
      for (const { id, overriddenFields } of inst.overrides ?? [])
        if (overriddenFields.some((f) => f === "vectorNetwork" || f === "vectorPaths")) lose(id, "override", "vector geometry");
      const out = [];
      for (const node of inst.findAll(() => true)) {
        const { type, fillGeometry, booleanOperation, ...shown } = membersOf(node);
        const entry = { guidPath: { guids: node.id.split(";").slice(1).map(guidOf) }, ...shown };
        if (node.type === "INSTANCE") {
          const mc = await node.getMainComponentAsync();
          if (!mc) lose(node.id, "mainComponent", "nested instance has no main component");
          await needMaster(mc, node);
          entry.overriddenSymbolID = guidOf(mc.id);
        }
        out.push(entry);
      }
      return out;
    };

    const toViewRaw = async (n, forMaster) => {
      const d = { id: n.id, ...membersOf(n) };
      if (!forMaster) emitted.add(n.id);
      if (n.type === "COMPONENT") {
        if (n.key) d.componentKey = n.key;
        if (n.parent?.type === "COMPONENT_SET") setOf.set(n.id, { id: n.parent.id, name: n.parent.name });
        masterNodes.set(n.id, n);
      }
      if (n.type === "INSTANCE") {
        let mc;
        try { mc = await n.getMainComponentAsync(); } catch (e) { lose(n.id, "mainComponent", e.message); }
        if (!mc) lose(n.id, "mainComponent", "instance has no main component");
        d.componentId = mc.id;
        await needMaster(mc, n);
        const ov = await overridesOf(n);
        if (ov.length) d.symbolData = { symbolOverrides: ov };
        await queueInstanceRasters(n);
        return d;
      }
      queueRaster(n);
      if (Array.isArray(n.children) && n.children.length) {
        d.children = [];
        for (const c of n.children) d.children.push(await toView(c, forMaster));
      }
      return d;
    };

    const toView = async (n, forMaster) => {
      const d = await toViewRaw(n, forMaster);
      done += 1;
      progress();
      return d;
    };

    const exportedFlat = [];
    const children = [];
    for (const input of inputs) {
      const view = [];
      for (const r of input.roots) view.push(await toView(r, false));
      children.push({ id: input.id, type: "CANVAS", name: input.name, children: view });
      exportedFlat.push(...input.roots);
    }

    const imageTotal = Object.keys(images).length;
    total += imageTotal;
    progress();
    let imageDone = 0;
    for (const h of Object.keys(images)) {
      const img = figma.getImageByHash(h);
      if (!img) lose(`image ${h}`, "bytes", "getImageByHash returned null");
      let bytes;
      try { bytes = await img.getBytesAsync(); } catch (e) { lose(`image ${h}`, "bytes", e.message); }
      images[h] = `images/${h}${extOf(bytes)}`;
      emitImage(imageFiles, images[h], figma.base64Encode(bytes));
      imageDone += 1;
      if (onImages) onImages(imageDone, imageTotal);
      done += 1;
      progress();
    }

    const rasters = {};
    const rasterTotal = rasterNodes.length;
    total += rasterTotal;
    progress();
    let rasterDone = 0;
    for (const entry of rasterNodes) {
      const n = entry.node ?? entry, key = entry.key ?? n.id;
      let node = n, clone = null;
      if ((n.children ?? []).length) {
        clone = n.clone();
        for (const c of [...clone.children]) c.remove();
        node = clone;
      }
      let bytes;
      try { bytes = await node.exportAsync({ format: "PNG", constraint: { type: "SCALE", value: 2 } }); }
      catch (e) { clone?.remove(); lose(key, "raster", e.message); }
      clone?.remove();
      const p = `rasters/${key.replace(/[:;]/g, "-")}.png`;
      emitImage(imageFiles, p, figma.base64Encode(bytes));
      rasters[key] = p;
      rasterDone += 1;
      if (onImages) onImages(rasterDone, rasterTotal);
      done += 1;
      progress();
    }

    const previews = {};
    if (wantPreviews) {
      total += [...masterNodes.keys()].filter((id) => !exportedFlat.includes(masterNodes.get(id))).length + exportedFlat.length;
      progress();
      for (const [id, mc] of masterNodes) {
        if (exportedFlat.includes(mc)) continue;
        let bytes;
        try { bytes = await mc.exportAsync({ format: "PNG", constraint: { type: "WIDTH", value: Math.max(1, Math.min(480, Math.round(mc.width))) } }); }
        catch (e) { continue; }
        const path = `previews/${id.replace(/[:;]/g, "-")}.png`;
        emitImage(imageFiles, path, figma.base64Encode(bytes));
        previews[id] = path;
        done += 1;
        progress();
      }
      for (const r of exportedFlat) {
        if (typeof r.exportAsync !== "function") continue;
        let bytes;
        try { bytes = await r.exportAsync({ format: "PNG", constraint: { type: "WIDTH", value: Math.max(1, Math.min(1920, Math.round(r.width))) } }); }
        catch (e) { lose(r.id, "preview", e.message); }
        const path = `previews/${r.id.replace(/[:;]/g, "-")}.png`;
        emitImage(imageFiles, path, figma.base64Encode(bytes));
        previews[r.id] = path;
        done += 1;
        progress();
      }
    }

    const orphanMasters = [...masters.values()].filter((m) => !emitted.has(m.id));
    const deps = [], sets = new Map();
    for (const m of orphanMasters) {
      const s = setOf.get(m.id);
      if (!s) { deps.push(m); continue; }
      if (!sets.has(s.id)) { const node = { id: s.id, type: "COMPONENT_SET", name: s.name, children: [] }; sets.set(s.id, node); deps.push(node); }
      sets.get(s.id).children.push(m);
    }
    if (deps.length)
      children.push({ id: "0:dependencies", type: "CANVAS", name: "Internal Only Canvas", children: deps });

    return {
      children, images, rasters, previews, imageFiles,
      masterIds: [...masters.keys()],
      selection: exportedFlat.map((r) => r.id),
    };
  };

  const assemble = (r, meta) => ({
    name: `${figma.root.name} (plugin export)`,
    document: { id: "0:0", type: "DOCUMENT", name: figma.root.name, children: r.children },
    images: r.images,
    ...(Object.keys(r.rasters).length ? { rasters: r.rasters } : {}),
    _origin: {
      kind: "plugin", fileKey, fileKeySource, capturedAt: new Date().toISOString(),
      ...(fileKeyError ? { fileKeyError } : {}),
      editorType, rootName,
      scope: meta.scope, selection: r.selection, masters: r.masterIds, previews: r.previews,
      ...(meta.pages ? { pages: meta.pages } : {}),
    },
    ...(r.imageFiles.length ? { _imageFiles: r.imageFiles } : {}),
  });

  const payload = globalThis.__rtPayload ?? {};
  if (!fileKey && typeof payload.fileKey === "string" && payload.fileKey) {
    fileKey = payload.fileKey;
    fileKeySource = "link";
  }

  if (payload.scope === "document") {
    const allPages = [...figma.root.children];
    const chosen = payload.pageIds && payload.pageIds.length
      ? allPages.filter((p) => payload.pageIds.includes(p.id))
      : allPages;
    if (!chosen.length) lose("pages", "scope", "no pages selected");
    const inputs = [];
    for (const page of chosen) {
      if (page !== figma.currentPage) await page.loadAsync();
      inputs.push({ id: page.id, name: page.name, roots: [...page.children] });
    }
    total = inputs.reduce((a, input) => a + input.roots.reduce((x, r) => x + sizeOf(r), 0), 0);
    progress();
    if (payload.out === "split") {
      const docs = [];
      for (const input of inputs) {
        bag = input.id;
        done = 0;
        total = input.roots.reduce((x, r) => x + sizeOf(r), 0);
        progress();
        const r = await extractScope([input], false);
        docs.push({ bag: input.id, doc: assemble(r, { scope: "page", pages: [{ id: input.id, name: input.name }] }) });
      }
      return { split: true, docs };
    }
    bag = null;
    const r = await extractScope(inputs, false);
    return assemble(r, { scope: "document", pages: inputs.map((i) => ({ id: i.id, name: i.name })) });
  }

  const wanted = payload.nodeIds ?? (payload.nodeId ? [payload.nodeId] : []);
  const picked = [];
  for (const id of wanted) {
    const n = await figma.getNodeByIdAsync(id);
    if (!n) lose(String(id), "nodeId", "not found");
    picked.push(n);
  }

  const selected = [...figma.currentPage.selection];
  let roots, scope;
  if (picked.length) {
    roots = picked;
    scope = "nodeIds";
  } else if (payload.scope === "selection") {
    if (!selected.length) lose("selection", "scope", "nothing selected");
    roots = selected;
    scope = "selection";
  } else if (payload.scope === "page") {
    roots = [];
    scope = "page";
  } else {
    roots = selected;
    scope = selected.length ? "selection" : "page";
  }
  const exported = roots.length ? roots : [...figma.currentPage.children];
  const previewEst = scope === "page" ? 0 : exported.reduce((a, r) => a + previewsOf(r) + 1, 0);
  total = exported.reduce((a, r) => a + sizeOf(r), 0) + previewEst;
  progress();
  bag = null;
  const input = { id: figma.currentPage.id, name: figma.currentPage.name, roots: exported };
  const r = await extractScope([input], scope !== "page");
  return assemble(r, { scope });
};

figma.showUI(UI_HTML, { width: 280, height: 39, title: "Roundtrip Export", themeColors: true });

const postSelection = () => {
  try {
    figma.ui.postMessage({
      type: "selection",
      nodes: figma.currentPage.selection.slice(0, 500).map((n) => ({ id: n.id, name: n.name, page: figma.currentPage.name })),
    });
  } catch (e) {}
};
figma.on("selectionchange", postSelection);
figma.on("currentpagechange", postSelection);

const FILE_KEY = (typeof figma.fileKey === "string" && figma.fileKey) || "_";
const PREFS_KEY = "roundtrip-export-prefs";
let prefsCache = {};
(async () => {
  try { prefsCache = (await figma.clientStorage.getAsync(PREFS_KEY)) || {}; } catch (e) { prefsCache = {}; }
  const files = prefsCache.files || {};
  figma.ui.postMessage({
    type: "prefs",
    value: { scope: prefsCache.scope, out: prefsCache.out, unchecked: files[FILE_KEY] || [] },
  });
})();

globalThis.__rtOnImage = (path, b64, bag) => {
  figma.ui.postMessage({ type: "image", path, b64, bag: bag ?? null });
};
globalThis.__rtOnImages = (done, total) => {
  figma.ui.postMessage({ type: "images", done, total });
};

let lastPost = 0;
globalThis.__rtOnProgress = (done, total) => {
  const now = Date.now();
  if (done !== total && now - lastPost < 80) return;
  lastPost = now;
  figma.ui.postMessage({ type: "progress", done, total });
};

figma.ui.onmessage = async (msg) => {
  if (!msg) return;
  if (msg.type === "resolve-nodes") {
    const nodes = [];
    for (const id of (msg.nodeIds || []).slice(0, 500)) {
      try {
        const n = await figma.getNodeByIdAsync(id);
        if (!n) continue;
        let cur = n;
        while (cur && cur.type !== "PAGE") cur = cur.parent;
        nodes.push({ id: n.id, name: n.name, page: cur ? cur.name : "" });
      } catch (e) {}
    }
    figma.ui.postMessage({ type: "resolved-nodes", nodes });
    return;
  }
  if (msg.type === "resize") {
    const h = Math.max(39, Math.min(227, Math.round(msg.height) || 39));
    figma.ui.resize(280, h);
    return;
  }
  if (msg.type === "notify") {
    try {
      if (msg.error) figma.notify(String(msg.error), { error: true, timeout: 8000 });
      else figma.notify(String(msg.text || ""));
    } catch (e) {}
    return;
  }
  if (msg.type === "prefs") {
    try {
      const v = msg.value || {};
      prefsCache.scope = v.scope;
      prefsCache.out = v.out;
      if (!prefsCache.files) prefsCache.files = {};
      prefsCache.files[FILE_KEY] = v.unchecked || [];
      delete prefsCache.unchecked;
      await figma.clientStorage.setAsync(PREFS_KEY, prefsCache);
    } catch (e) {}
    return;
  }
  if (msg.type !== "export") return;
  const payload = {};
  if (msg.nodeIds && msg.nodeIds.length) {
    const alive = [];
    for (const id of msg.nodeIds) { try { if (await figma.getNodeByIdAsync(id)) alive.push(id); } catch (e) {} }
    if (!alive.length) {
      figma.ui.postMessage({ type: "doc", ok: false, error: "Every collected node has been deleted; nothing to export." });
      return;
    }
    payload.nodeIds = alive;
  }
  if (typeof msg.fileKey === "string" && msg.fileKey) payload.fileKey = msg.fileKey;
  if (msg.scope === "document" || msg.scope === "page" || msg.scope === "selection") {
    payload.scope = msg.scope;
    if (msg.scope === "document") {
      if (msg.pageIds && msg.pageIds.length) payload.pageIds = msg.pageIds;
      if (msg.out === "split") payload.out = "split";
    }
  }
  globalThis.__rtPayload = Object.keys(payload).length ? payload : undefined;
  try {
    const value = await globalThis.__rtJob(figma);
    figma.ui.postMessage({ type: "doc", ok: true, value });
  } catch (e) {
    figma.ui.postMessage({ type: "doc", ok: false, error: String((e && e.stack) || e) });
  }
};

try { postSelection(); } catch (e) {}
