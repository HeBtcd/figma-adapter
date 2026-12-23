import {
  FRAME,
  STAGE_WIDTH,
  STAGE_HEIGHT,
  ROW_HEIGHT,
  ROW_INSET,
  HALF_ROW,
  LIST_MAX_HEIGHT,
  WELL_PAD,
  GAP,
  RADIUS_OUTER,
  RADIUS_INNER,
  RADIUS_KEYCAP,
  TEXT_INSET,
  ICON_SIZE,
  initial,
  reduce,
  chrome,
} from './panel.js';
import { MOTION_MS, poseOf, createTransition, sampleTransition, frameToPose } from './motion.js';
import { FINISH_DURATION_MS, FINISH_SETTLE_BUFFER_MS, hashSeed, createDotFieldLoader } from './dot-field.js';
import { zipStore, b64ToBytes } from './zip.js';
import { parsePaste, fileKeyOf } from './paste.js';
import { parseHostMessage } from './protocol.js';

const appEl = document.getElementById('app');
const bodyaccEl = document.getElementById('bodyacc');
const queuepanelEl = document.getElementById('queuepanel');
const queuewellEl = document.getElementById('queuewell');
const browsEl = document.getElementById('brows');
const scrollthumbEl = document.getElementById('scrollthumb');
const tipEl = document.getElementById('tip');
const errwrapEl = document.getElementById('errwrap');
const errtxtEl = document.getElementById('errtxt');
const errcopyEl = document.getElementById('errcopy');
const errcloseEl = document.getElementById('errclose');
const stagepanelEl = document.getElementById('stagepanel');
const dotCanvasEl = document.getElementById('dotcanvas');
const orbEl = document.getElementById('orb');
const dockstatusEl = document.getElementById('dockstatus');
const statusiconslotEl = document.getElementById('statusiconslot');
const statusEl = document.getElementById('status');
const metaEl = document.getElementById('meta');
const pinslotEl = document.getElementById('pinslot');
const pinEl = document.getElementById('pin');
const clearslotEl = document.getElementById('clearslot');
const qclearEl = document.getElementById('qclear');
const goslotEl = document.getElementById('goslot');
const go = document.getElementById('go');
const cancelslotEl = document.getElementById('cancelslot');
const cancelbtnEl = document.getElementById('cancelbtn');
const liveEl = document.getElementById('live');

const loader = createDotFieldLoader(dotCanvasEl, {
  orbCircles: orbEl ? [...orbEl.querySelectorAll('circle')] : [],
  getDark: () => !document.documentElement.classList.contains('figma-light'),
  defaultWidth: STAGE_WIDTH,
  defaultHeight: STAGE_HEIGHT,
});

const CSS_VARS = {
  '--width': FRAME.width,
  '--pad-x': FRAME.pad,
  '--btn': FRAME.btn,
  '--stage-h': STAGE_HEIGHT,
  '--row': ROW_HEIGHT,
  '--row-inset': ROW_INSET,
  '--half-row': HALF_ROW,
  '--list-max-h': LIST_MAX_HEIGHT,
  '--well-pad': WELL_PAD,
  '--gap': GAP,
  '--r-outer': RADIUS_OUTER,
  '--r-inner': RADIUS_INNER,
  '--r-keycap': RADIUS_KEYCAP,
  '--text-inset': TEXT_INSET,
  '--icon': ICON_SIZE,
};
for (const [k, v] of Object.entries(CSS_VARS)) {
  document.documentElement.style.setProperty(k, `${v}px`);
}

const IS_MAC = typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || navigator.userAgent || '');
const CLEAR_KBD = IS_MAC ? '⌘⌫' : '⌃⌫';
const MOD_PEEK_KEY = IS_MAC ? 'Meta' : 'Control';
if (qclearEl) qclearEl.dataset.kbd = CLEAR_KBD;

// Saved hold: exceeds WebGL completion sweep (FINISH_DURATION_MS + FINISH_SETTLE_BUFFER_MS = 690ms) + ~710ms read dwell (ms).
const SAVED_MS = Math.max(FINISH_DURATION_MS + FINISH_SETTLE_BUFFER_MS + 710, 1400);

// Tooltip hover rest delay before first open, matching Radix/macOS rest threshold (ms).
const TIP_OPEN_DELAY_MS = 380;

// Radix skipDelayDuration window for zero-delay neighbor-to-neighbor tooltip handoff (ms).
const TIP_SKIP_WINDOW_MS = 300;

// Clearance gap between tooltip pill and target button on 2px/4px optical spacing (px).
const TIP_GAP = 6;

// In-place Copy -> checkmark dwell duration matching SAVED_MS (ms).
const COPY_CONFIRM_MS = 1400;

// Overlay scrollbar thumb fade delay after scrolling stops (ms).
const SCROLL_THUMB_FADE_MS = 600;

// Minimum draggable/visible overlay thumb height (px).
const MIN_THUMB_H = 20;

// Duplicate paste highlight pulse duration on matching queue rows (ms).
const DUP_FLASH_MS = 480;

// Hold-modifier dwell before showing button keycap badges; exceeds fast Ctrl+V paste chord so pasting never flashes keycaps (ms).
const MOD_PEEK_DELAY_MS = 220;

const reducedMotionQuery = typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-reduced-motion: reduce)')
  : null;

let panel = initial;
let lastAnnouncement = '';
let settleTimer = 0;
let lastArchive = null;
let copyTimer = 0;
let scrollFadeTimer = 0;
let dupFlashTimer = 0;
let modPeekTimer = 0;
let exportRunId = 0;
let lastSentH = -1;
let loaderAlive = false;

let tipTarget = null;
let tipOpenTimer = 0;
let lastTipCloseMs = 0;

const docImages = new Map();
let keyHint = null;
const basket = new Map();
let selNodes = [];

function clearLastArchive() {
  if (!lastArchive) return;
  try { URL.revokeObjectURL(lastArchive.url); } catch (e) { console.error('[plugin:revoke]', e); }
  lastArchive = null;
}
function setLastArchive(archive) {
  clearLastArchive();
  lastArchive = archive;
}
if (typeof window !== 'undefined') {
  window.addEventListener('unload', clearLastArchive);
}

let currentPose = poseOf();
let currentFrame = sampleTransition(createTransition(currentPose, currentPose, 0), 0);
let activeTr = null;
let trStartMs = 0;
let trRaf = 0;

function post(msg) {
  parent.postMessage({ pluginMessage: msg }, '*');
}

function announce(text) {
  const s = String(text || '').trim();
  if (!s || s === lastAnnouncement) return;
  lastAnnouncement = s;
  liveEl.textContent = s;
}

function markMore() {
  const scrollable = browsEl.classList.contains('is-scrollable') && browsEl.scrollHeight > browsEl.clientHeight + 1;
  queuewellEl.classList.toggle('has-scroll', scrollable);
  if (!scrollable) {
    browsEl.classList.remove('top-more', 'bot-more');
    scrollthumbEl.style.height = '0px';
    scrollthumbEl.style.transform = '';
    return;
  }
  const top = browsEl.scrollTop > 1;
  const bot = browsEl.scrollTop + browsEl.clientHeight < browsEl.scrollHeight - 1;
  browsEl.classList.toggle('top-more', top);
  browsEl.classList.toggle('bot-more', bot);

  const trackH = browsEl.clientHeight;
  const thumbH = Math.max(MIN_THUMB_H, Math.round((trackH * trackH) / browsEl.scrollHeight));
  const maxScroll = Math.max(1, browsEl.scrollHeight - trackH);
  const thumbY = Math.round((browsEl.scrollTop / maxScroll) * (trackH - thumbH));
  scrollthumbEl.style.height = `${thumbH}px`;
  scrollthumbEl.style.transform = `translateY(${thumbY}px)`;
}
browsEl.addEventListener('scroll', () => {
  markMore();
  if (!queuewellEl.classList.contains('has-scroll')) return;
  queuewellEl.classList.add('is-scrolling');
  if (scrollFadeTimer) clearTimeout(scrollFadeTimer);
  scrollFadeTimer = setTimeout(() => {
    scrollFadeTimer = 0;
    queuewellEl.classList.remove('is-scrolling');
  }, SCROLL_THUMB_FADE_MS);
}, { passive: true });

function renderTipContent(el) {
  tipEl.textContent = el.dataset.tip || '';
  if (el.dataset.kbd) {
    const kbd = document.createElement('kbd');
    kbd.textContent = el.dataset.kbd;
    tipEl.appendChild(kbd);
  }
}

function positionTip(el) {
  const text = el && el.dataset ? el.dataset.tip : '';
  if (!text) return hideTip();
  renderTipContent(el);
  const rect = el.getBoundingClientRect();
  if (!rect.width && !rect.height) return hideTip();
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const tipW = tipEl.offsetWidth;
  const tipH = tipEl.offsetHeight;
  let left = Math.max(FRAME.pad, Math.min(vw - FRAME.pad - tipW, Math.round(rect.left + rect.width / 2 - tipW / 2)));
  let top;
  if (rect.top >= tipH + TIP_GAP) {
    top = Math.round(rect.top - tipH - TIP_GAP);
  } else if (vh - rect.bottom >= tipH + TIP_GAP) {
    top = Math.round(rect.bottom + TIP_GAP);
  } else {
    left = Math.max(FRAME.pad, Math.round(rect.left - tipW - TIP_GAP));
    top = Math.round(rect.top + (rect.height - tipH) / 2);
  }
  tipEl.style.left = `${left}px`;
  tipEl.style.top = `${top}px`;
  tipEl.classList.add('is-open');
  tipEl.setAttribute('aria-hidden', 'false');
}

function hideTip() {
  if (tipOpenTimer) {
    clearTimeout(tipOpenTimer);
    tipOpenTimer = 0;
  }
  if (tipEl.classList.contains('is-open')) {
    lastTipCloseMs = performance.now();
  }
  tipEl.classList.remove('is-open');
  tipEl.setAttribute('aria-hidden', 'true');
  tipTarget = null;
}

function showTip(el, { immediate = false } = {}) {
  if (!el || !el.dataset || !el.dataset.tip || el.disabled) {
    hideTip();
    return;
  }
  if (tipOpenTimer) {
    clearTimeout(tipOpenTimer);
    tipOpenTimer = 0;
  }
  tipTarget = el;
  const skip = immediate || tipEl.classList.contains('is-open') || performance.now() - lastTipCloseMs <= TIP_SKIP_WINDOW_MS;
  if (skip) {
    positionTip(el);
    return;
  }
  tipOpenTimer = setTimeout(() => {
    tipOpenTimer = 0;
    if (tipTarget === el && !el.disabled) {
      positionTip(el);
    }
  }, TIP_OPEN_DELAY_MS);
}

document.addEventListener('pointerover', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
  if (!el || el.disabled) return;
  if (tipTarget !== el) showTip(el, { immediate: false });
});
document.addEventListener('pointerout', (e) => {
  if (!tipTarget) return;
  if (tipTarget.contains(e.target) && (!e.relatedTarget || !tipTarget.contains(e.relatedTarget))) {
    hideTip();
  }
});
document.addEventListener('focusin', (e) => {
  const el = e.target && e.target.closest ? e.target.closest('[data-tip]') : null;
  if (!el || el.disabled) return;
  if (el.matches && el.matches(':focus-visible')) {
    showTip(el, { immediate: true });
  }
});
document.addEventListener('focusout', (e) => {
  if (tipTarget && (tipTarget === e.target || tipTarget.contains(e.target))) {
    hideTip();
  }
});
document.addEventListener('pointerdown', () => {
  hideTip();
  hideKeycaps();
});

function hideKeycaps() {
  if (modPeekTimer) {
    clearTimeout(modPeekTimer);
    modPeekTimer = 0;
  }
  appEl.classList.remove('show-keys');
}

function scheduleKeycapPeek() {
  if (modPeekTimer || appEl.classList.contains('show-keys')) return;
  modPeekTimer = setTimeout(() => {
    modPeekTimer = 0;
    appEl.classList.add('show-keys');
  }, MOD_PEEK_DELAY_MS);
}

window.addEventListener('blur', hideKeycaps);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hideKeycaps();
});

function applySlot(el, width, opacity, btn, tabOk) {
  el.style.width = `${width}px`;
  el.style.opacity = String(opacity);
  el.style.pointerEvents = opacity > 0.05 ? 'auto' : 'none';
  el.style.overflow = width >= FRAME.btn - 0.1 ? 'visible' : 'hidden';
  if (btn) {
    const enabled = Boolean(tabOk && width > 4);
    btn.disabled = !enabled;
    btn.tabIndex = enabled ? 0 : -1;
  }
}

function applyFrame(frame) {
  currentFrame = frame;

  if (frame.hostH !== lastSentH) {
    lastSentH = frame.hostH;
    post({ type: 'resize', height: frame.hostH });
  }

  bodyaccEl.style.height = `${frame.bodyH}px`;

  queuepanelEl.style.opacity = String(frame.queueOpacity);
  queuepanelEl.style.transform = `translateY(${frame.queueY}px)`;
  queuepanelEl.style.visibility = frame.queueVisible ? 'visible' : 'hidden';
  queuepanelEl.style.pointerEvents = frame.queueOpacity > 0.05 ? 'auto' : 'none';

  stagepanelEl.style.opacity = String(frame.stageOpacity);
  stagepanelEl.style.transform = `translateY(${frame.stageY}px)`;
  stagepanelEl.style.visibility = frame.stageVisible ? 'visible' : 'hidden';
  stagepanelEl.style.pointerEvents = frame.stageOpacity > 0.05 ? 'auto' : 'none';

  errwrapEl.style.height = `${frame.errH}px`;
  errwrapEl.style.opacity = String(frame.errOpacity);
  errwrapEl.style.visibility = frame.errVisible ? 'visible' : 'hidden';
  const errEnabled = frame.errOpacity > 0.05 && panel.k === 'failed';
  errcopyEl.disabled = !errEnabled;
  errcloseEl.disabled = !errEnabled;

  statusiconslotEl.style.width = `${frame.statusIconW}px`;
  statusiconslotEl.style.opacity = String(frame.statusIconOpacity);

  applySlot(pinslotEl, frame.pinW, frame.pinOpacity, pinEl, panel.k !== 'running' && panel.k !== 'saved');
  applySlot(clearslotEl, frame.clearW, frame.clearOpacity, qclearEl, panel.k !== 'running' && panel.k !== 'saved');
  applySlot(goslotEl, frame.goW, frame.goOpacity, go, panel.k !== 'running');
  applySlot(cancelslotEl, frame.cancelW, frame.cancelOpacity, cancelbtnEl, panel.k === 'running');

  browsEl.classList.toggle('is-scrollable', frame.scrollable);
  markMore();

  if (tipTarget && (
    tipTarget.disabled ||
    (tipTarget.closest && tipTarget.closest('#queuepanel') && !frame.queueVisible) ||
    (tipTarget.closest && tipTarget.closest('#errwrap') && !errEnabled)
  )) {
    hideTip();
  }

  if (!frame.stageKeepAlive && loaderAlive) {
    loaderAlive = false;
    loader.stop();
    loader.clearImage();
  }
}

function posesEqual(a, b) {
  for (const key of Object.keys(a)) {
    if (a[key] !== b[key]) return false;
  }
  return true;
}

function tickTransition(now) {
  trRaf = 0;
  if (!activeTr) return;
  const elapsed = now - trStartMs;
  const frame = sampleTransition(activeTr, elapsed);
  applyFrame(frame);
  if (frame.done) {
    currentPose = activeTr.to;
    activeTr = null;
  } else if (typeof requestAnimationFrame === 'function') {
    trRaf = requestAnimationFrame(tickTransition);
  }
}

function transitionTo(nextPose) {
  const goal = activeTr ? activeTr.to : currentPose;
  if (posesEqual(goal, nextPose)) return;

  const reduced = Boolean(reducedMotionQuery && reducedMotionQuery.matches);
  if (reduced || typeof requestAnimationFrame !== 'function') {
    if (trRaf) {
      cancelAnimationFrame(trRaf);
      trRaf = 0;
    }
    const tr = createTransition(nextPose, nextPose, 0);
    activeTr = tr;
    currentPose = nextPose;
    applyFrame(sampleTransition(tr, 0));
    activeTr = null;
    return;
  }

  const startPose = frameToPose(currentFrame, currentPose);
  activeTr = createTransition(startPose, nextPose, MOTION_MS);
  trStartMs = performance.now();
  if (!trRaf) {
    trRaf = requestAnimationFrame(tickTransition);
  }
}

if (typeof window !== 'undefined') {
  window.__rtMotion = {
    getTransition: () => activeTr,
    getFrame: () => currentFrame,
    scrub: (u) => {
      const tr = activeTr || createTransition(currentPose, currentPose, 0);
      if (trRaf) {
        cancelAnimationFrame(trRaf);
        trRaf = 0;
      }
      const clamped = Math.max(0, Math.min(1, Number(u) || 0));
      const frame = sampleTransition(tr, clamped * tr.durationMs);
      applyFrame(frame);
      if (clamped >= 1) {
        currentPose = tr.to;
        activeTr = null;
      }
      return frame;
    },
  };
}

function resetStage(stopImmediately = false) {
  if (settleTimer) {
    clearTimeout(settleTimer);
    settleTimer = 0;
  }
  if (stopImmediately && loaderAlive) {
    loaderAlive = false;
    loader.stop();
  }
}

function scheduleSettle(delay = SAVED_MS) {
  if (settleTimer) clearTimeout(settleTimer);
  settleTimer = setTimeout(() => {
    settleTimer = 0;
    if (panel.k !== 'saved') return;
    resetStage(false);
    dispatch({ type: 'settle' });
  }, delay);
}

function nextFocusAfterRemove(rowEl) {
  const rows = [...browsEl.querySelectorAll('.qrow')];
  const idx = rows.indexOf(rowEl);
  if (idx === -1) return go;
  return rows[idx + 1] || rows[idx - 1] || go;
}

function removeNode(id, rowEl, restoreFocus = false) {
  if (!basket.has(id)) return;
  if (restoreFocus) {
    const target = nextFocusAfterRemove(rowEl);
    if (target && typeof target.focus === 'function') target.focus();
  }
  basket.delete(id);
  render();
}

function createQueueRow(n) {
  const row = document.createElement('div');
  row.className = 'qrow';
  row.tabIndex = 0;
  row.dataset.id = n.id;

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
  x.className = 'btn btn-ghost x';
  const closeIcon = cancelbtnEl && cancelbtnEl.querySelector('svg');
  if (closeIcon) x.appendChild(closeIcon.cloneNode(true));
  x.dataset.tip = 'Remove';
  x.dataset.kbd = '⌫';
  x.setAttribute('aria-label', 'Remove ' + n.name);

  x.addEventListener('click', (e) => {
    e.stopPropagation();
    const byKeyboard = e.detail === 0;
    if (!byKeyboard) x.blur();
    removeNode(row.dataset.id, row, byKeyboard);
  });

  row.addEventListener('click', () => {
    post({ type: 'focus-node', id: row.dataset.id });
  });
  row.addEventListener('keydown', (e) => {
    if (!e.ctrlKey && !e.metaKey && (e.key === 'Delete' || e.key === 'Backspace')) {
      e.preventDefault();
      removeNode(row.dataset.id, row, true);
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      post({ type: 'focus-node', id: row.dataset.id });
    }
  });

  row.append(nm, pgn, x);
  return row;
}

function renderBasket() {
  const entries = [...basket.values()];

  const activeBefore = browsEl.contains(document.activeElement)
    ? document.activeElement.closest('.qrow')?.dataset?.id || null
    : null;

  const existing = new Map();
  for (const el of [...browsEl.querySelectorAll('.qrow')]) {
    existing.set(el.dataset.id, el);
  }

  const wantedIds = new Set(entries.map((n) => n.id));
  for (const [id, el] of existing) {
    if (!wantedIds.has(id)) {
      el.remove();
      existing.delete(id);
    }
  }

  let cursor = null;
  for (const n of entries) {
    let row = existing.get(n.id);
    if (!row) {
      row = createQueueRow(n);
    } else {
      const nm = row.querySelector('.nm');
      if (nm && nm.textContent !== n.name) {
        nm.textContent = n.name;
        nm.title = n.name;
      }
      const pgn = row.querySelector('.pgn');
      const pgStr = n.page || '';
      if (pgn && pgn.textContent !== pgStr) {
        pgn.textContent = pgStr;
        if (pgStr) pgn.title = pgStr;
        else pgn.removeAttribute('title');
      }
    }
    const ref = cursor ? cursor.nextElementSibling : browsEl.firstElementChild;
    if (ref !== row) browsEl.insertBefore(row, ref);
    cursor = row;
  }

  if (activeBefore) {
    const still = existing.get(activeBefore);
    if (still && document.activeElement !== still) still.focus();
  }

  const pages = new Set(entries.map((n) => n.page).filter(Boolean));
  browsEl.classList.toggle('multi-page', pages.size > 1);

  markMore();
}

function activeTargetIds() {
  if (basket.size) return [...basket.keys()];
  if (selNodes.length) return selNodes.map((n) => n.id);
  return undefined;
}

function renderControls() {
  const queueCount = basket.size;
  const fresh = selNodes.filter((nd) => !basket.has(nd.id));
  const exporting = panel.k === 'running' || panel.k === 'saved';
  const activeCount = queueCount || selNodes.length;
  const c = chrome(panel, activeCount);

  const idleLabel = queueCount > 0
    ? (queueCount === 1 ? '1 layer' : `${queueCount} layers`)
    : selNodes.length > 0
      ? `${selNodes.length} selected`
      : 'Document';

  const statusText = (c.tone === 'running' || c.tone === 'saved')
    ? c.verb
    : c.tone === 'failed'
      ? 'Failed'
      : idleLabel;

  dockstatusEl.dataset.tone = c.tone;
  statusEl.textContent = statusText;
  metaEl.textContent = (c.tone === 'running' || c.tone === 'saved') ? c.meta : '';

  go.dataset.tone = c.tone;
  go.className = c.tone === 'saved' ? 'btn btn-sec' : 'btn btn-primary';
  go.setAttribute('aria-label', c.tone === 'saved' ? 'Save again' : c.label);
  go.dataset.tip = c.tone === 'failed' ? 'Retry' : c.tone === 'saved' ? 'Save again' : 'Export';

  if (panel.k === 'failed') {
    errtxtEl.textContent = c.hint || 'Failed';
  }

  if (!exporting && fresh.length > 0) {
    const label = fresh.length === 1
      ? `Pin "${fresh[0].name}" to queue`
      : `Pin ${fresh.length} selected layers to queue`;
    pinEl.dataset.tip = 'Pin';
    pinEl.setAttribute('aria-label', label);
  }
  if (tipTarget && tipEl.classList.contains('is-open') && (tipTarget === go || tipTarget === pinEl || tipTarget === cancelbtnEl)) {
    positionTip(tipTarget);
  }

  if (panel.k === 'running') {
    loader.setProgress(c.phase || 'scan', c.ratio);
    announce(c.verb);
  } else if (panel.k === 'saved') {
    announce(c.label);
  } else if (panel.k === 'failed') {
    announce(c.hint || 'Failed');
  }

  transitionTo(poseOf({
    k: panel.k,
    queueCount,
    hasFreshSel: fresh.length > 0,
    hasError: panel.k === 'failed',
  }));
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

function resetCopyState() {
  if (copyTimer) {
    clearTimeout(copyTimer);
    copyTimer = 0;
  }
  delete errcopyEl.dataset.copied;
  errcopyEl.dataset.tip = 'Copy';
}

function flashDuplicates(dupIds) {
  if (dupFlashTimer) {
    clearTimeout(dupFlashTimer);
    dupFlashTimer = 0;
  }
  const want = new Set(dupIds);
  let first = null;
  for (const row of browsEl.querySelectorAll('.qrow')) {
    const hit = want.has(row.dataset.id);
    row.classList.toggle('is-dup', hit);
    if (hit && !first) first = row;
  }
  if (first && typeof first.scrollIntoView === 'function') {
    first.scrollIntoView({ block: 'nearest' });
  }
  dupFlashTimer = setTimeout(() => {
    dupFlashTimer = 0;
    for (const row of browsEl.querySelectorAll('.qrow.is-dup')) {
      row.classList.remove('is-dup');
    }
  }, DUP_FLASH_MS);
}

function fail(error) {
  console.error(error);
  resetCopyState();
  resetStage(false);
  dispatch({ type: 'fail', error });
  post({ type: 'notify', error: String(error).split('\n')[0] });
}

function buildZipArchive(value) {
  const enc = new TextEncoder();
  const files = [{ name: 'design.json', data: enc.encode(JSON.stringify(value)) }];
  for (const [path, data] of docImages) files.push({ name: path, data });
  docImages.clear();

  const blob = zipStore(files);
  const url = URL.createObjectURL(blob);
  const filename = 'roundtrip-doc-' + new Date().toISOString().replace(/[:.]/g, '-') + '.zip';
  return { url, filename, bytes: blob.size };
}

function triggerDownload(archive) {
  const a = document.createElement('a');
  a.href = archive.url;
  a.download = archive.filename;
  a.rel = 'noopener';
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  a.remove();
}

window.onmessage = (e) => {
  const raw = e.data && e.data.pluginMessage;
  if (!raw) return;
  try {
    const m = parseHostMessage(raw);
    if (m?.type === 'scan-tick') {
      post(m);
      return;
    }
    if (!m) return;
    if (m.type === 'cancelled') {
      if (m.runId != null && m.runId !== exportRunId) return;
      resetStage(false);
      dispatch({ type: 'cancel' });
      announce('Export cancelled');
      return;
    }
    if (m.type === 'snapshot') {
      if (m.runId != null && m.runId !== exportRunId) return;
      if (m.b64 && (panel.k === 'running' || panel.k === 'saved')) {
        loader.setImage('data:image/png;base64,' + m.b64, m.width, m.height, { index: m.index, total: m.total });
      }
      return;
    }
    if (m.type === 'image') {
      if (m.runId != null && m.runId !== exportRunId) return;
      if (panel.k === 'running') {
        docImages.set(m.path, b64ToBytes(m.b64));
      }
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
      const dupIds = [];
      for (const node of list) {
        if (basket.has(node.id)) dupIds.push(node.id);
        basket.set(node.id, node);
      }
      render();
      if (dupIds.length) {
        flashDuplicates(dupIds);
        announce(dupIds.length === list.length ? 'Already in queue' : `Added ${list.length - dupIds.length} layers`);
      }
      return;
    }
    if (m.type === 'progress') {
      if (m.runId != null && m.runId !== exportRunId) return;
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
    if (m.runId != null && m.runId !== exportRunId) return;
    if (!m.ok) return fail(m.error);

    if (panel.k !== 'running') return;
    try {
      const archive = buildZipArchive(m.value);
      setLastArchive(archive);
      triggerDownload(archive);
      loader.complete();
      dispatch({ type: 'done', bytes: archive.bytes });
      scheduleSettle(SAVED_MS);
    } catch (err) {
      fail(String((err && err.stack) || err));
    }
  } catch (err) {
    fail(String((err && err.stack) || err));
  }
};

function start(nodeIds) {
  if (panel.k === 'running') return;
  go.disabled = true;
  if (settleTimer) {
    clearTimeout(settleTimer);
    settleTimer = 0;
  }
  clearLastArchive();
  const runId = ++exportRunId;
  resetCopyState();
  docImages.clear();
  loader.clearImage();
  loaderAlive = true;
  dispatch({ type: 'start' });
  const targetKey = nodeIds && nodeIds.length ? [...nodeIds].sort().join(',') : 'document';
  const seedKey = keyHint ? `${keyHint}|${targetKey}` : targetKey;
  loader.start({ seed: hashSeed(seedKey) });
  const msg = { type: 'export', runId, nodeIds, fileKey: keyHint };
  if (!nodeIds) msg.scope = 'document';
  post(msg);
}

go.addEventListener('click', () => {
  if (go.disabled) return;
  if (panel.k === 'saved' && lastArchive) {
    triggerDownload(lastArchive);
    scheduleSettle(SAVED_MS);
    return;
  }
  start(activeTargetIds());
});

pinEl.addEventListener('click', () => {
  const fresh = selNodes.filter((nd) => !basket.has(nd.id));
  if (!fresh.length) return;
  for (const nd of fresh) basket.set(nd.id, nd);
  render();
});

qclearEl.addEventListener('click', () => {
  if (!basket.size) return;
  basket.clear();
  render();
});

cancelbtnEl.addEventListener('click', () => {
  if (panel.k !== 'running') return;
  const cancelledRunId = exportRunId;
  exportRunId += 1;
  post({ type: 'cancel', runId: cancelledRunId });
  resetStage(false);
  dispatch({ type: 'cancel' });
  announce('Export cancelled');
});

errcopyEl.addEventListener('click', async () => {
  const full = String((panel && panel.error) || errtxtEl.textContent || '');
  if (!full) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(full);
    } else {
      const ta = document.createElement('textarea');
      ta.value = full;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      ta.remove();
    }
    errcopyEl.dataset.copied = '1';
    errcopyEl.dataset.tip = 'Copied';
    if (tipTarget === errcopyEl && tipEl.classList.contains('is-open')) {
      positionTip(errcopyEl);
    }
    announce('Copied error to clipboard');
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyTimer = 0;
      delete errcopyEl.dataset.copied;
      errcopyEl.dataset.tip = 'Copy';
      if (tipTarget === errcopyEl && tipEl.classList.contains('is-open')) {
        positionTip(errcopyEl);
      }
    }, COPY_CONFIRM_MS);
  } catch (e) {
    console.error('[plugin:copy]', e);
    post({ type: 'notify', error: 'Copy failed: ' + String((e && e.message) || e) });
  }
});

errcloseEl.addEventListener('click', () => {
  resetCopyState();
  dispatch({ type: 'dismissError' });
});

document.addEventListener('keydown', (e) => {
  if (e.key === MOD_PEEK_KEY) {
    if (!e.repeat && !e.shiftKey && !e.altKey) scheduleKeycapPeek();
    return;
  }
  hideKeycaps();

  if (e.key === 'Escape') {
    hideTip();
    if (panel.k === 'running') {
      e.preventDefault();
      cancelbtnEl.click();
    } else if (panel.k === 'failed' && !errcloseEl.disabled) {
      e.preventDefault();
      errcloseEl.click();
    }
    return;
  }
  if (e.key === 'Enter' && panel.k !== 'running' && !go.disabled) {
    if (e.ctrlKey || e.metaKey || document.activeElement === document.body || document.activeElement === go) {
      e.preventDefault();
      go.click();
    }
    return;
  }
  if (!e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey) {
    if (e.code === 'KeyP' && !pinEl.disabled) {
      e.preventDefault();
      pinEl.click();
      return;
    }
    if (e.code === 'KeyC' && panel.k === 'failed' && !errcopyEl.disabled) {
      e.preventDefault();
      errcopyEl.click();
      return;
    }
  }
  if ((IS_MAC ? e.metaKey : e.ctrlKey) && !e.altKey && !e.shiftKey && (e.key === 'Backspace' || e.key === 'Delete') && !qclearEl.disabled) {
    e.preventDefault();
    qclearEl.click();
  }
});

document.addEventListener('keyup', (e) => {
  if (e.key === MOD_PEEK_KEY || (IS_MAC ? !e.metaKey : !e.ctrlKey)) {
    hideKeycaps();
  }
});

document.addEventListener('paste', (e) => {
  if (panel.k === 'running') return;
  const html = e.clipboardData && e.clipboardData.getData('text/html');
  const p = parsePaste(html);
  if (p.k !== 'copied') {
    const key = fileKeyOf(e.clipboardData && e.clipboardData.getData('text/plain'));
    if (key) {
      e.preventDefault();
      keyHint = key;
      post({ type: 'notify', text: 'File key linked for the next export' });
      return;
    }
    if (p.why !== 'no-html' && p.why !== 'no-figma') console.error('paste ignored: ' + p.why);
    return;
  }
  e.preventDefault();
  if (!p.nodeIds.length) return;
  post({ type: 'resolve-nodes', nodeIds: p.nodeIds });
});

applyFrame(currentFrame);
render();
