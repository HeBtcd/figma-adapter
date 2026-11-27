const go = document.getElementById('go');
const fill = document.getElementById('fill');
let labelEl = document.getElementById('label');

for (const [k, v] of Object.entries(FRAME)) document.documentElement.style.setProperty('--' + k, v + 'px');

const SAVED_MS = 1500;

let panel = initial;
let selected = 0;
let lastKind = null;
const images = [];
let own = null;
let keyHint = null;

function setLabel(text, kind) {
  if (kind === lastKind) { labelEl.textContent = text; return; }
  lastKind = kind;
  const span = document.createElement('span');
  span.className = 'label';
  span.textContent = text;
  labelEl.replaceWith(span);
  labelEl = span;
}

function render() {
  const c = chrome(panel, selected);
  setLabel(c.label, panel.k);
  go.disabled = c.disabled;
  go.dataset.tone = c.tone;
  go.title = c.hint;
  fill.classList.toggle('sweep', c.sweep);
  fill.style.width = c.fill;
}

function dispatch(ev) {
  const next = reduce(panel, ev);
  if (next === panel) return;
  panel = next;
  render();
}

function save(doc) {
  const enc = new TextEncoder();
  const files = [{ name: 'design.json', data: enc.encode(JSON.stringify(doc)) }];
  for (const im of images) files.push({ name: im.path, data: b64ToBytes(im.b64) });
  images.length = 0;
  if (own) files.push({ name: 'selection.fig', data: own.fig });
  own = null;

  const a = document.createElement('a');
  a.href = URL.createObjectURL(zipStore(files));
  a.download = 'roundtrip-doc-' + new Date().toISOString().replace(/[:.]/g, '-') + '.zip';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 20000);
}

window.onmessage = (e) => {
  const m = e.data && e.data.pluginMessage;
  if (!m) return;
  try {
    if (m.type === 'image') { images.push({ path: m.path, b64: m.b64 }); return; }
    if (m.type === 'selection') {
      selected = m.count;
      if (panel.k === 'idle') render();
      return;
    }
    if (m.type === 'progress') return dispatch({ type: 'progress', done: m.done, total: m.total });
    if (m.type === 'images') return dispatch({ type: 'images', done: m.done, total: m.total });
    if (m.type !== 'doc') return;
    if (!m.ok) {
      console.error(m.error);
      return dispatch({ type: 'fail', error: m.error });
    }
    save(m.value);
    dispatch({ type: 'done' });
    setTimeout(() => dispatch({ type: 'settle' }), SAVED_MS);
  } catch (err) {
    console.error(err);
    panel = { k: 'failed', error: String((err && err.stack) || err) };
    render();
  }
};

function start(nodeIds) {
  images.length = 0;
  dispatch({ type: 'start' });
  parent.postMessage({ pluginMessage: { type: 'export', nodeIds, fileKey: keyHint } }, '*');
}

go.onclick = () => {
  if (go.disabled) return;
  own = null;
  start();
};

document.addEventListener('paste', (e) => {
  if (panel.k !== 'idle') return;
  const html = e.clipboardData && e.clipboardData.getData('text/html');
  const p = parsePaste(html);
  if (p.k !== 'copied') {
    const key = fileKeyOf(e.clipboardData && e.clipboardData.getData('text/plain'));
    if (key) {
      e.preventDefault();
      keyHint = key;
      setLabel('File key captured for export', 'hint');
      return;
    }
    if (p.why !== 'no-html' && p.why !== 'no-figma') console.error('paste ignored: ' + p.why);
    return;
  }
  e.preventDefault();
  own = { fig: p.fig };
  start(p.nodeIds);
});

requestAnimationFrame(render);
