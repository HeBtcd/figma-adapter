const app = document.getElementById('app');
const go = document.getElementById('go');
const fill = document.getElementById('fill');
const addrowEl = document.getElementById('addrow');
const addtxtEl = document.getElementById('addtxt');
const addkbdEl = document.getElementById('addkbd');
const basketEl = document.getElementById('basket');
const browsEl = document.getElementById('brows');
const bcountEl = document.getElementById('bcount');
const bclearEl = document.getElementById('bclear');
let labelEl = document.getElementById('label');

for (const [k, v] of Object.entries(FRAME)) document.documentElement.style.setProperty('--' + k, v + 'px');

// Dwell of the "Saved" state, during which the button is disabled, so this is a direct tax
// on repeat exporters, not free confirmation time. Bounds: reading the word "Saved" costs
// ~400 ms (must exceed), habitual re-export friction becomes noticeable past ~2 s (must not).
// 1.5 s sits inside the interval with no claim to finer precision.
const SAVED_MS = 1500;

let panel = initial;
let lastKind = null;
const bags = {};
let keyHint = null;

// One concept: the export basket. Empty = export entire document; non-empty = export
// exactly the pasted/curated layers (across any pages).
const basket = new Map();
// Canvas selection mirror, fed by the backend's selectionchange posts. Drives only the
// add row's label and state; the basket itself never auto-populates.
let selNodes = [];

// The keycap lives inside the add row permanently: the keyboard path is taught where the
// mouse path acts, one surface for both gestures. Platform modifier is real (Cmd on
// macOS), not a guess.
const MOD = /Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl';
addkbdEl.textContent = MOD + ' V';

function post(msg) {
  parent.postMessage({ pluginMessage: msg }, '*');
}

let winH = 0;
new ResizeObserver(() => {
  const h = Math.ceil(app.getBoundingClientRect().height);
  if (h === winH) return;
  winH = h;
  post({ type: 'resize', height: h });
}).observe(app);

function setLabel(text, kind) {
  if (kind === lastKind) { labelEl.textContent = text; return; }
  lastKind = kind;
  const span = document.createElement('span');
  span.className = 'label';
  span.textContent = text;
  labelEl.replaceWith(span);
  labelEl = span;
}

function renderBasket() {
  const key = [...basket.keys()].join();
  if (key === renderBasket.key) return;
  renderBasket.key = key;
  browsEl.replaceChildren(...[...basket.values()].map((n) => {
    const row = document.createElement('div');
    row.className = 'brow';
    row.tabIndex = 0;
    const nm = document.createElement('span');
    nm.className = 'nm';
    nm.textContent = n.name;
    const pgn = document.createElement('span');
    pgn.className = 'pgn';
    pgn.textContent = n.page;
    const x = document.createElement('span');
    x.className = 'x';
    x.textContent = '−';
    row.append(nm, pgn, x);
    x.title = 'Remove';
    const remove = () => {
      row.classList.add('removing');
      setTimeout(() => { basket.delete(n.id); render(); }, 160);
    };
    x.onclick = remove;
    row.onkeydown = (e) => {
      if (e.key !== ' ' && e.key !== 'Enter' && e.key !== 'Delete' && e.key !== 'Backspace') return;
      e.preventDefault();
      remove();
    };
    return row;
  }));
  markMore();
}

function markMore() {
  browsEl.classList.toggle('more', browsEl.scrollTop + browsEl.clientHeight < browsEl.scrollHeight - 1);
}
browsEl.addEventListener('scroll', markMore, { passive: true });

function render() {
  const c = chrome(panel, basket.size || null);
  if (panel.k === 'idle') setLabel('Export', 'idle');
  else setLabel(c.label, panel.k);
  go.disabled = panel.k === 'idle' ? false : c.disabled;
  go.dataset.tone = c.tone;
  go.title = c.hint;
  fill.classList.toggle('sweep', c.sweep);
  fill.style.width = c.fill;

  // Fresh = selected in canvas but not yet collected. The row tells exactly what a click
  // will do ("Add 2 selected") or what is missing ("Select on canvas to add").
  const fresh = selNodes.filter((nd) => !basket.has(nd.id));
  const on = fresh.length > 0;
  addrowEl.classList.toggle('on', on);
  addrowEl.setAttribute('aria-disabled', on ? 'false' : 'true');
  addtxtEl.textContent = on
    ? 'Add ' + fresh.length + ' selected'
    : selNodes.length ? 'Selected layers already added' : 'Select on canvas to add';
  addrowEl.title = on
    ? 'Collect the canvas selection into the export basket'
    : selNodes.length ? 'Everything selected is already in the basket' : 'Select layers on the canvas first, or paste with ' + MOD + '+V';

  const hasBasket = basket.size > 0;
  basketEl.hidden = !hasBasket;
  bcountEl.textContent = hasBasket ? basket.size + (basket.size === 1 ? ' layer' : ' layers') : '';
  renderBasket();
}

function dispatch(ev) {
  const next = reduce(panel, ev);
  if (next === panel) return;
  panel = next;
  render();
}

function fail(error) {
  console.error(error);
  if (panel.k === 'running') dispatch({ type: 'fail', error });
  else panel = { k: 'failed', error };
  render();
  post({ type: 'notify', error: String(error).split('\n')[0] });
}

function save(value) {
  const enc = new TextEncoder();
  const files = [{ name: 'design.json', data: enc.encode(JSON.stringify(value)) }];
  for (const im of bags.doc || []) files.push({ name: im.path, data: b64ToBytes(im.b64) });
  for (const k of Object.keys(bags)) delete bags[k];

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
    if (m.type === 'image') {
      const b = m.bag || 'doc';
      if (!bags[b]) bags[b] = [];
      bags[b].push({ path: m.path, b64: m.b64 });
      return;
    }
    if (m.type === 'selection') {
      selNodes = Array.isArray(m.nodes) ? m.nodes : [];
      return render();
    }
    if (m.type === 'resolved-nodes') {
      const list = Array.isArray(m.nodes) ? m.nodes : [];
      if (!list.length) {
        post({ type: 'notify', text: 'No matching layers found in this file' });
        return;
      }
      for (const node of list) basket.set(node.id, node);
      return render();
    }
    if (m.type === 'progress') return dispatch({ type: 'progress', done: m.done, total: m.total });
    if (m.type === 'images') return dispatch({ type: 'images', done: m.done, total: m.total });
    if (m.type !== 'doc') return;
    if (!m.ok) return fail(m.error);
    save(m.value);
    dispatch({ type: 'done' });
    setTimeout(() => dispatch({ type: 'settle' }), SAVED_MS);
  } catch (err) {
    fail(String((err && err.stack) || err));
  }
};

function start(nodeIds) {
  for (const k of Object.keys(bags)) delete bags[k];
  dispatch({ type: 'start' });
  const msg = { type: 'export', nodeIds, fileKey: keyHint };
  if (!nodeIds) msg.scope = 'document';
  post(msg);
}

go.onclick = () => {
  if (go.disabled) return;
  start(basket.size ? [...basket.keys()] : undefined);
};

bclearEl.onclick = () => {
  basket.clear();
  render();
};

function addSelection() {
  const fresh = selNodes.filter((nd) => !basket.has(nd.id));
  if (!fresh.length) return;
  for (const nd of fresh) basket.set(nd.id, nd);
  render();
}

addrowEl.onclick = addSelection;
addrowEl.onkeydown = (e) => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  e.preventDefault();
  addSelection();
};

document.addEventListener('paste', (e) => {
  if (panel.k === 'running') return;
  const html = e.clipboardData && e.clipboardData.getData('text/html');
  const p = parsePaste(html);
  if (p.k !== 'copied') {
    const key = fileKeyOf(e.clipboardData && e.clipboardData.getData('text/plain'));
    if (key) {
      e.preventDefault();
      keyHint = key;
      post({ type: 'notify', text: 'File key noted for the next export' });
      return;
    }
    if (p.why !== 'no-html' && p.why !== 'no-figma') console.error('paste ignored: ' + p.why);
    return;
  }
  e.preventDefault();
  if (!p.nodeIds.length) return;
  post({ type: 'resolve-nodes', nodeIds: p.nodeIds });
});

render();
