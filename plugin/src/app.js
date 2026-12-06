import { FRAME, initial, reduce, chrome } from './panel.js';
import { zipStore, b64ToBytes } from './zip.js';
import { parsePaste, fileKeyOf } from './paste.js';

const app = document.getElementById('app');
const selfoldEl = document.getElementById('selfold');
const selbarEl = document.getElementById('selbar');
const seltxtEl = document.getElementById('seltxt');
const basketfoldEl = document.getElementById('basketfold');
const browsEl = document.getElementById('brows');
const go = document.getElementById('go');
const fill = document.getElementById('fill');
let labelEl = document.getElementById('label');

for (const [k, v] of Object.entries(FRAME)) {
  document.documentElement.style.setProperty('--' + (k === 'pad' ? 'pad-x' : k), v + 'px');
}

const SAVED_MS = 1500;
const REMOVE_MS = 150;

let panel = initial;
let lastKind = null;
const docImages = [];
let keyHint = null;

const basket = new Map();
const removingIds = new Set();
const seenRows = new Set();
let selNodes = [];

const MOD = /Mac/i.test(navigator.platform) ? '⌘' : 'Ctrl';

const MINUS_SVG = '<svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2.75 6h6.5" stroke="currentColor" stroke-width="1.25" stroke-linecap="round"/></svg>';

function post(msg) {
  parent.postMessage({ pluginMessage: msg }, '*');
}

let winH = 0;
let rafResize = 0;
new ResizeObserver(() => {
  if (rafResize) return;
  rafResize = requestAnimationFrame(() => {
    rafResize = 0;
    const h = Math.ceil(app.getBoundingClientRect().height);
    if (h === winH || h <= 0) return;
    winH = h;
    post({ type: 'resize', height: h });
  });
}).observe(app);

function setLabel(text, kind) {
  if (kind === lastKind && labelEl.textContent === text) return;
  if (kind === lastKind) {
    labelEl.textContent = text;
    return;
  }
  lastKind = kind;
  const span = document.createElement('span');
  span.className = 'label';
  span.textContent = text;
  labelEl.replaceWith(span);
  labelEl = span;
}

function removeNode(id, rowEl) {
  if (removingIds.has(id) || !basket.has(id)) return;
  removingIds.add(id);
  if (rowEl) rowEl.classList.add('removing');

  setTimeout(() => {
    removingIds.delete(id);
    if (!basket.delete(id)) return;
    seenRows.delete(id);
    render();
  }, REMOVE_MS);
}

function renderBasket() {
  const entries = [...basket.values()];
  const key = entries.map((n) => n.id).join('\0');
  if (key !== renderBasket.key) {
    renderBasket.key = key;
    const frag = document.createDocumentFragment();

    entries.forEach((n, idx) => {
      const row = document.createElement('div');
      row.className = 'brow';
      row.tabIndex = 0;
      if (seenRows.has(n.id)) row.style.animation = 'none';
      else {
        row.style.animationDelay = Math.min(idx * 16, 96) + 'ms';
        seenRows.add(n.id);
      }
      const nm = document.createElement('span');
      nm.className = 'nm';
      nm.textContent = n.name;
      nm.title = n.name;

      const pgn = document.createElement('span');
      pgn.className = 'pgn';
      pgn.textContent = n.page || '';
      if (n.page) pgn.title = n.page;

      const x = document.createElement('button');
      x.type = 'button';
      x.className = 'x act';
      x.innerHTML = MINUS_SVG;
      x.title = 'Remove';
      x.setAttribute('aria-label', 'Remove ' + n.name);

      x.addEventListener('click', (e) => {
        e.stopPropagation();
        removeNode(n.id, row);
      });

      row.addEventListener('keydown', (e) => {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          e.preventDefault();
          removeNode(n.id, row);
        } else if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          x.focus();
        }
      });

      row.append(nm, pgn, x);
      frag.appendChild(row);
    });

    browsEl.replaceChildren(frag);
  }
  markMore();
}

function markMore() {
  browsEl.classList.toggle('more', browsEl.scrollTop + browsEl.clientHeight < browsEl.scrollHeight - 1);
}
browsEl.addEventListener('scroll', markMore, { passive: true });

function renderControls() {
  const count = basket.size;
  const hasBasket = count > 0;
  const fresh = selNodes.filter((nd) => !basket.has(nd.id));
  const hasFresh = fresh.length > 0;

  selfoldEl.classList.toggle('open', hasFresh);
  if (hasFresh) {
    seltxtEl.textContent = fresh.length + ' selected ' + (fresh.length === 1 ? 'layer' : 'layers');
    selbarEl.title = 'Add to the export basket (or paste with ' + MOD + '+V)';
  }

  basketfoldEl.classList.toggle('open', hasBasket);
  app.classList.toggle('compact', !hasBasket && !hasFresh);

  const c = chrome(panel, count || null);
  if (panel.k === 'idle') {
    const idleText = hasBasket
      ? 'Export ' + count + (count === 1 ? ' layer' : ' layers')
      : 'Export document';
    setLabel(idleText, 'idle');
  } else {
    setLabel(c.label, panel.k);
  }

  go.disabled = panel.k === 'idle' ? false : c.disabled;
  go.dataset.tone = c.tone;
  go.title = c.hint;
  fill.classList.toggle('sweep', c.sweep);
  fill.style.width = c.fill;
}

function render() {
  renderControls();
  renderBasket();
}

function dispatch(ev) {
  const next = reduce(panel, ev);
  if (next === panel) return;
  panel = next;
  renderControls();
}

function fail(error) {
  console.error(error);
  if (panel.k === 'running') dispatch({ type: 'fail', error });
  else panel = { k: 'failed', error };
  renderControls();
  post({ type: 'notify', error: String(error).split('\n')[0] });
}

function save(value) {
  const enc = new TextEncoder();
  const files = [{ name: 'design.json', data: enc.encode(JSON.stringify(value)) }];
  for (const im of docImages) files.push({ name: im.path, data: b64ToBytes(im.b64) });
  docImages.length = 0;

  const url = URL.createObjectURL(zipStore(files));
  const a = document.createElement('a');
  a.href = url;
  a.download = 'roundtrip-doc-' + new Date().toISOString().replace(/[:.]/g, '-') + '.zip';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}

window.onmessage = (e) => {
  const m = e.data && e.data.pluginMessage;
  if (!m) return;
  try {
    if (m.type === 'image') {
      docImages.push({ path: m.path, b64: m.b64 });
      return;
    }
    if (m.type === 'selection') {
      selNodes = Array.isArray(m.nodes) ? m.nodes : [];
      renderControls();
      return;
    }
    if (m.type === 'resolved-nodes') {
      const list = Array.isArray(m.nodes) ? m.nodes : [];
      if (!list.length) {
        post({ type: 'notify', text: 'No matching layers found in this file' });
        return;
      }
      for (const node of list) basket.set(node.id, node);
      render();
      return;
    }
    if (m.type === 'progress') return dispatch({ type: 'progress', done: m.done, total: m.total });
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
  docImages.length = 0;
  dispatch({ type: 'start' });
  const msg = { type: 'export', nodeIds, fileKey: keyHint };
  if (!nodeIds) msg.scope = 'document';
  post(msg);
}

go.addEventListener('click', () => {
  if (go.disabled) return;
  start(basket.size ? [...basket.keys()] : undefined);
});

function addSelection() {
  const fresh = selNodes.filter((nd) => !basket.has(nd.id));
  if (!fresh.length) return;
  for (const nd of fresh) basket.set(nd.id, nd);
  render();
}

selbarEl.addEventListener('click', addSelection);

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
