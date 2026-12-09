import { FRAME, STAGE_HEIGHT, initial, reduce, chrome } from './panel.js';
import { zipStore, b64ToBytes } from './zip.js';
import { parsePaste, fileKeyOf } from './paste.js';

const app = document.getElementById('app');
const selfoldEl = document.getElementById('selfold');
const selbarEl = document.getElementById('selbar');
const seltxtEl = document.getElementById('seltxt');
const basketfoldEl = document.getElementById('basketfold');
const browsEl = document.getElementById('brows');
const stagefoldEl = document.getElementById('stagefold');
const stageEl = document.getElementById('stage');
const snapbaseEl = document.getElementById('snapbase');
const snapcolorEl = document.getElementById('snapcolor');
const curtainbarEl = document.getElementById('curtainbar');
const go = document.getElementById('go');
const fill = document.getElementById('fill');
const btnrowEl = document.getElementById('btnrow');
const metaEl = document.getElementById('meta');
let verbEl = document.getElementById('verb');

for (const [k, v] of Object.entries(FRAME)) {
  document.documentElement.style.setProperty('--' + (k === 'pad' ? 'pad-x' : k), v + 'px');
}
document.documentElement.style.setProperty('--stage-h', STAGE_HEIGHT + 'px');

const SAVED_MS = 1500;
const REMOVE_MS = 150;

let panel = initial;
let lastVerb = null;
let targetRatio = 0;
let smoothRatio = 0;
let revealRaf = 0;
const docImages = new Map();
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

function applyReveal(ratio) {
  const pct = (-15 + ratio * 130).toFixed(2) + '%';
  stageEl.style.setProperty('--reveal', pct);
  curtainbarEl.style.width = (ratio * 100).toFixed(2) + '%';
}

function stepReveal() {
  revealRaf = 0;
  const diff = targetRatio - smoothRatio;
  if (Math.abs(diff) <= 0.002) {
    smoothRatio = targetRatio;
    applyReveal(smoothRatio);
    return;
  }
  smoothRatio += diff * 0.22;
  applyReveal(smoothRatio);
  revealRaf = requestAnimationFrame(stepReveal);
}

function setRevealTarget(ratio, snap = false) {
  const clamped = Math.max(0, Math.min(1, Number(ratio) || 0));
  targetRatio = Math.max(targetRatio, clamped);
  if (snap) {
    if (revealRaf) { cancelAnimationFrame(revealRaf); revealRaf = 0; }
    smoothRatio = targetRatio;
    applyReveal(smoothRatio);
    return;
  }
  if (!revealRaf && typeof requestAnimationFrame === 'function') {
    revealRaf = requestAnimationFrame(stepReveal);
  }
}

function resetStage(hide = true) {
  if (revealRaf) { cancelAnimationFrame(revealRaf); revealRaf = 0; }
  targetRatio = 0;
  smoothRatio = 0;
  applyReveal(0);
  if (hide) {
    stagefoldEl.classList.remove('open');
    stageEl.classList.remove('contain');
    snapbaseEl.removeAttribute('src');
    snapcolorEl.removeAttribute('src');
  }
}

function setButtonText(verb, meta) {
  if (lastVerb !== verb) {
    lastVerb = verb;
    const span = document.createElement('span');
    span.className = 'verb';
    span.textContent = verb;
    verbEl.replaceWith(span);
    verbEl = span;
  }
  const metaStr = meta || '';
  if (metaEl.textContent !== metaStr) metaEl.textContent = metaStr;
  btnrowEl.classList.toggle('has-meta', Boolean(metaStr));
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
  const exporting = panel.k === 'running' || panel.k === 'saved';

  selfoldEl.classList.toggle('open', !exporting && hasFresh);
  if (hasFresh) {
    seltxtEl.textContent = fresh.length + ' selected ' + (fresh.length === 1 ? 'layer' : 'layers');
    selbarEl.title = 'Add to the export basket (or paste with ' + MOD + '+V)';
  }

  basketfoldEl.classList.toggle('open', !exporting && hasBasket);
  app.classList.toggle('exporting', panel.k === 'running');
  app.classList.toggle('compact', exporting ? panel.k === 'saved' : (!hasBasket && !hasFresh));

  const c = chrome(panel, count);
  setButtonText(c.verb, c.meta);
  if (c.ratio !== null) {
    setRevealTarget(c.ratio);
  }

  go.disabled = c.disabled;
  go.dataset.tone = c.tone;
  if (c.phase) go.dataset.phase = c.phase;
  else delete go.dataset.phase;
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
  resetStage(true);
  if (panel.k === 'running') dispatch({ type: 'fail', error });
  else panel = { k: 'failed', error };
  renderControls();
  post({ type: 'notify', error: String(error).split('\n')[0] });
}

function save(value) {
  const enc = new TextEncoder();
  const files = [{ name: 'design.json', data: enc.encode(JSON.stringify(value)) }];
  for (const [path, data] of docImages) files.push({ name: path, data });
  docImages.clear();

  const blob = zipStore(files);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'roundtrip-doc-' + new Date().toISOString().replace(/[:.]/g, '-') + '.zip';
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
  return blob.size;
}

window.onmessage = (e) => {
  const m = e.data && e.data.pluginMessage;
  if (!m) return;
  try {
    if (m.type === 'snapshot') {
      if (m.b64) {
        const uri = 'data:image/png;base64,' + m.b64;
        snapbaseEl.src = uri;
        snapcolorEl.src = uri;
        const ar = m.height > 0 ? m.width / m.height : 1;
        const useContain = Math.max(m.width || 0, m.height || 0) < 160 || ar < 0.9 || ar > 2.6;
        stageEl.classList.toggle('contain', useContain);
        if (panel.k === 'running') stagefoldEl.classList.add('open');
      }
      return;
    }
    if (m.type === 'image') {
      docImages.set(m.path, b64ToBytes(m.b64));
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
    if (m.type === 'progress') {
      dispatch({
        type: 'progress',
        phase: m.phase,
        done: m.done,
        total: m.total,
        weightDone: m.weightDone,
        weightTotal: m.weightTotal,
      });
      return;
    }
    if (m.type !== 'doc') return;
    if (!m.ok) return fail(m.error);
    setRevealTarget(1, true);
    dispatch({ type: 'progress', phase: 'pack', done: 0, total: 1, weightDone: 1, weightTotal: 1 });
    const finishPack = () => {
      try {
        const bytes = save(m.value);
        resetStage(true);
        dispatch({ type: 'done', bytes });
        setTimeout(() => dispatch({ type: 'settle' }), SAVED_MS);
      } catch (err) {
        fail(String((err && err.stack) || err));
      }
    };
    if (typeof requestAnimationFrame === 'function') requestAnimationFrame(finishPack);
    else finishPack();
  } catch (err) {
    fail(String((err && err.stack) || err));
  }
};

function start(nodeIds) {
  docImages.clear();
  resetStage(true);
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
