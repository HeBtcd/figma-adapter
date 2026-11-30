import { readFileSync, writeFileSync, mkdirSync } from "node:fs";

const code = readFileSync("code.js", "utf8");
const m = code.match(/const UI_HTML = ("(?:[^"\\]|\\.)*");/);
if (!m) { console.error("no UI_HTML"); process.exit(1); }
const ui = JSON.parse(m[1]);
mkdirSync(".preview", { recursive: true });
writeFileSync(".preview/ui.html", ui);

const harness = `<!doctype html><meta charset=utf-8>
<body style="margin:0;background:#1e1e1e">
<iframe id=f src="ui.html" style="width:320px;border:0;display:block;background:#2c2c2c"></iframe>
<script>
const f = document.getElementById('f');
const report = (kind, data) => fetch('/report', { method: 'POST', body: JSON.stringify({ kind, data, t: performance.now() | 0 }) });
const pages = [
  { id: '0:1', name: 'Home', current: true },
  { id: '0:2', name: 'Components', current: false },
  { id: '0:3', name: 'Marketing pages', current: false },
  { id: '0:4', name: 'Mobile flows', current: false },
  { id: '0:5', name: 'Archive', current: false },
  { id: '0:6', name: 'Playground', current: false },
  { id: '0:7', name: 'Empty states', current: false },
];
function reply(msg) { f.contentWindow.postMessage({ pluginMessage: msg }, '*'); }
window.onmessage = (e) => {
  const m = e.data && e.data.pluginMessage;
  if (!m) return;
  if (m.type === 'export') report('export', { nodeIds: m.nodeIds, scope: m.scope, pageIds: m.pageIds });
  if (m.type === 'resize') {
    f.style.height = m.height + 'px';
    report('resize', m.height);
  }
  if (m.type === 'pages') setTimeout(() => reply({ type: 'pages', list: pages }), 120);
  if (m.type === 'resolve-nodes') setTimeout(() => reply({ type: 'resolved-nodes', nodes: (m.nodeIds || []).map((id) => ({ id, name: 'Pasted ' + id, page: 'Components' })) }), 40);
};
function probe(tag) {
  try {
    const d = f.contentDocument;
    report('probe', {
      tag,
      appH: Math.round(d.getElementById('app').getBoundingClientRect().height),
      basketHidden: d.getElementById('basket').hidden,
      brows: d.getElementById('brows').children.length,
      disabled: d.getElementById('go').disabled,
      iframeH: f.style.height,
    });
  } catch (err) { report('probe-error', tag + ': ' + err.message); }
}
f.onload = () => {
  const q = location.search + location.hash;
  if (q.includes('static')) { const st = f.contentDocument.createElement('style'); st.textContent = '*{transition:none!important;animation:none!important}'; f.contentDocument.head.appendChild(st); }
  if (q.includes('squint')) { f.style.filter = 'blur(5px)'; }
  const onePage = q.includes('onepage');
  f.contentWindow.addEventListener('error', (ev) => report('jserror', ev.message + ' @' + ev.lineno));
  setTimeout(() => reply({ type: 'pages', list: onePage ? [pages[0]] : pages }), 150);
  setTimeout(() => reply({ type: 'prefs', value: { unchecked: q.includes('uncheck') ? ['0:2','0:4','0:6'] : [] } }), 200);
  if (!q.includes('nosel')) setTimeout(() => reply({ type: 'selection', nodes: [{id:'10:1',name:'Header / nav',page:'Home'},{id:'10:2',name:'Hero illustration',page:'Home'}] }), 250);
  if (q.includes('pasted')) setTimeout(() => reply({ type: 'resolved-nodes', nodes: [{id:'20:1',name:'Primary CTA',page:'Components'},{id:'30:1',name:'Hero Banner',page:'Marketing pages'}] }), 300);
  setTimeout(() => probe('t+400'), 800);
  setTimeout(() => probe('t+2000'), 2400);
  setTimeout(() => report('done', {}), 2500);
};
<\/script>`;
writeFileSync(".preview/index.html", harness);
console.log("preview written");
