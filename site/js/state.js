/* Application state, validation, lens maths, stock, and helpers. */
import { today, addDays, diffDays, isDate, esc } from './dates.js';
import { LANGS, t, setLangGetter } from './i18n.js';

export const CFG = self.LENSY_CONFIG || {};
export const KEY = 'lensy_v1';
export const TYPES = { daily: 1, weekly: 7, biweekly: 14, monthly: 30, custom: 30 };
export const DETAIL_FIELDS = ['brand', 'power', 'cyl', 'axis', 'add', 'bc', 'dia', 'notes'];
export const EXTRA_FIELDS = ['cyl', 'axis', 'add'];

export function blankEye() {
  return { type: 'monthly', days: 30, start: today(), stock: null, brand: '', power: '', cyl: '', axis: '', add: '', bc: '', dia: '', notes: '' };
}

export function defaults() {
  return {
    eyes: { left: blankEye(), right: blankEye() },
    dual: false,
    dualDetails: false,
    log: {},        // { 'YYYY-MM-DD': true | 'left' | 'right' }
    skipped: {},    // { 'YYYY-MM-DD': true } — "Glasses day / Not today"
    history: [],
    count: 'worn',
    notif: { on: false, time: '20:00' },
    timer: { on: false, maxHours: 14, inAt: null },
    theme: 'auto',
    lang: 'auto',
    iosTipDismissed: false,
    onboarded: false,
    updated: 0,
    uid: null,
    fresh: false,
    ops: [],
    consent: null
  };
}

export function eyeMax(e) {
  if (e && e.type === 'custom') return Number.isInteger(e.days) && e.days >= 2 && e.days <= 365 ? e.days : 30;
  return (e && TYPES[e.type]) || 30;
}
export function eyeDetailsEmpty(e) { return !e || DETAIL_FIELDS.every(k => !e[k]); }
export function hasExtraDetails(e) { return !!e && EXTRA_FIELDS.some(k => !!(e[k] && e[k].trim())); }
export function copyEyeDetails(from, to) { DETAIL_FIELDS.forEach(k => { to[k] = from[k]; }); }

export function cleanEye(e) {
  const b = blankEye();
  if (!e || typeof e !== 'object') return b;
  if (TYPES[e.type]) b.type = e.type;
  if (Number.isInteger(e.days) && e.days >= 2 && e.days <= 365) b.days = e.days;
  if (isDate(e.start) && e.start <= addDays(today(), 1)) b.start = e.start;
  if (Number.isInteger(e.stock) && e.stock >= 0 && e.stock <= 999) b.stock = e.stock;
  DETAIL_FIELDS.forEach(k => { if (typeof e[k] === 'string') b[k] = e[k].slice(0, 120); });
  return b;
}

export function cleanHistory(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.filter(x => x && isDate(x.start) && isDate(x.end) && Number.isInteger(x.worn) && x.worn >= 0 && x.worn <= 999)
    .slice(-20)
    .map(x => ({
      side: x.side === 'left' || x.side === 'right' ? x.side : 'both',
      start: x.start,
      end: x.end,
      worn: x.worn,
      elapsed: Number.isInteger(x.elapsed) && x.elapsed >= 0 && x.elapsed <= 999 ? x.elapsed : Math.max(0, diffDays(x.start, x.end)),
      max: Number.isInteger(x.max) && x.max >= 1 && x.max <= 365 ? x.max : 30
    }));
}

function cleanSkipped(raw) {
  const out = {};
  if (!raw || typeof raw !== 'object') return out;
  const cutoff = addDays(today(), -60);
  Object.keys(raw).forEach(k => { if (isDate(k) && raw[k] && k >= cutoff) out[k] = true; });
  return out;
}

function cleanTimer(raw) {
  const t0 = { on: false, maxHours: 14, inAt: null };
  if (!raw || typeof raw !== 'object') return t0;
  t0.on = !!raw.on;
  if (Number.isInteger(raw.maxHours) && raw.maxHours >= 4 && raw.maxHours <= 24) t0.maxHours = raw.maxHours;
  if (typeof raw.inAt === 'number' && Number.isFinite(raw.inAt) && raw.inAt > 0) {
    // Only keep an active timer from today
    const d = new Date(raw.inAt);
    const localDay = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    if (localDay === today()) t0.inAt = raw.inAt;
  }
  return t0;
}

export function applySettings(raw, d) {
  d = d || S;
  if (!raw || typeof raw !== 'object') return d;
  d.eyes = { left: cleanEye(raw.eyes && raw.eyes.left), right: cleanEye(raw.eyes && raw.eyes.right) };
  d.dual = !!raw.dual;
  d.dualDetails = !!raw.dualDetails;
  d.history = cleanHistory(raw.history);
  d.count = raw.count === 'calendar' ? 'calendar' : 'worn';
  d.notif = { on: !!(raw.notif && raw.notif.on), time: raw.notif && /^([01]\d|2[0-3]):[0-5]\d$/.test(raw.notif.time || '') ? raw.notif.time : '20:00' };
  d.timer = cleanTimer(raw.timer);
  d.skipped = cleanSkipped(raw.skipped);
  d.theme = raw.theme === 'light' || raw.theme === 'dark' ? raw.theme : 'auto';
  d.lang = LANGS.includes(raw.lang) ? raw.lang : 'auto';
  if (typeof raw.iosTipDismissed === 'boolean') d.iosTipDismissed = raw.iosTipDismissed;
  // Restore single-eye wear overrides if present
  if (raw.eyeLog && typeof raw.eyeLog === 'object') {
    Object.keys(raw.eyeLog).forEach(k => {
      const v = raw.eyeLog[k];
      if (isDate(k) && (v === 'left' || v === 'right') && d.log && d.log[k]) d.log[k] = v;
    });
  }
  return d;
}

export function settingsBlob() {
  // Store only single-eye overrides in settings JSON so wear_days stays compact & backward-compatible
  const eyeLog = {};
  Object.keys(S.log).forEach(d => { if (S.log[d] === 'left' || S.log[d] === 'right') eyeLog[d] = S.log[d]; });
  return {
    eyes: S.eyes,
    dual: S.dual,
    dualDetails: S.dualDetails,
    history: S.history,
    count: S.count,
    notif: S.notif,
    timer: S.timer,
    skipped: S.skipped,
    eyeLog,
    theme: S.theme,
    lang: S.lang,
    iosTipDismissed: S.iosTipDismissed,
    onboarded: S.onboarded
  };
}

export function load() {
  const d = defaults();
  let raw = null;
  try { raw = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
  if (!raw || typeof raw !== 'object') return d;
  if (raw.log && typeof raw.log === 'object') {
    Object.keys(raw.log).forEach(k => {
      const v = raw.log[k];
      if (isDate(k) && v) d.log[k] = (v === 'left' || v === 'right') ? v : true;
    });
  }
  applySettings(raw, d);
  d.onboarded = raw.onboarded !== false;
  d.updated = Number(raw.updated) || 0;
  d.uid = typeof raw.uid === 'string' ? raw.uid : null;
  d.fresh = !!raw.fresh;
  d.consent = typeof raw.consent === 'string' && !isNaN(Date.parse(raw.consent)) ? raw.consent : null;
  if (Array.isArray(raw.ops)) d.ops = raw.ops.filter(o => o && isDate(o.d)).map(o => ({ d: o.d, on: !!o.on }));
  return d;
}

export let S = load();
export function replaceState(next) { S = next; }

setLangGetter(() => S.lang);

export const ui = {
  tab: 'today',
  side: 'left',
  detailSide: 'left',
  month: null,
  modal: null,
  msg: '',
  sent: false,
  syncErr: false,
  impMsg: '',
  impErr: false,
  moreDetails: false,
  alreadyWorn: null,     // mid-pair onboarding helper
  updateReady: false,    // SW update banner
  installPrompt: null,   // Android beforeinstallprompt event
  toast: null,           // { text, undoFn? }
  lastPairUndo: null     // snapshot for quick undo after starting a new pair
};

export let ringPrev = {};
export function clearRingPrev() { ringPrev = {}; }

/* ---------- lens maths ---------- */
export const sides = () => S.dual ? ['left', 'right'] : ['left'];

export function isWornOn(day, side) {
  const v = S.log[day];
  if (!v) return false;
  if (!S.dual || !side) return true;
  return v === true || v === side;
}

export function actualWorn(side) {
  const eye = S.eyes[side], td = today();
  return Object.keys(S.log).filter(d => d >= eye.start && d <= td && isWornOn(d, side)).length;
}

export function stats(side) {
  const eye = S.eyes[side], max = eyeMax(eye), td = today(), wornToday = isWornOn(td, side);
  const r = { type: eye.type, max, daily: eye.type === 'daily', last: null, tone: 'ok', lastToday: false, over: false, wornToday };
  if (r.daily) { r.used = wornToday ? 1 : 0; r.left = 1 - r.used; r.frac = r.left; return r; }
  if (S.count === 'calendar') {
    r.used = Math.max(0, diffDays(eye.start, td));
    r.over = r.used >= max;
    if (!r.over) {
      r.last = addDays(eye.start, max - 1);
      r.lastToday = r.last === td;
    }
  } else {
    r.used = actualWorn(side);
    r.lastToday = r.used === max && wornToday;
    r.over = r.used > max || (r.used === max && !wornToday);
    if (r.used < max) r.last = addDays(td, max - r.used - (wornToday ? 0 : 1));
  }
  r.left = Math.max(0, max - r.used);
  r.frac = r.left / max;
  r.tone = r.over ? 'over' : (r.lastToday || r.frac <= .25) ? 'warn' : 'ok';
  return r;
}

export function streak() {
  let d = today(), n = 0;
  if (!S.log[d]) d = addDays(d, -1);
  while (S.log[d]) { n++; d = addDays(d, -1); }
  return n;
}

/* ---------- stock and reordering ---------- */
export function stockLow(side) {
  const e = S.eyes[side];
  return e.stock != null && e.stock <= (e.type === 'daily' ? 10 : 1);
}
export function stockText(side) {
  const e = S.eyes[side], n = e.stock, k = e.type === 'daily' ? 'stockd' : S.dual ? 'stockl' : 'stock';
  return (S.dual ? t('eye.' + side) + ': ' : '') + t(k + '.' + (n === 0 ? '0' : n === 1 ? '1' : 'n'), { n });
}
export function shopLink(side) {
  const u = CFG.shopUrl, brand = (S.eyes[side].brand || '').trim();
  if (typeof u !== 'string' || !/^https:\/\/[^\s"'<>]+$/.test(u) || u.indexOf('{brand}') < 0 || !brand) return '';
  return esc(u.replace('{brand}', encodeURIComponent(brand)));
}
export function shopBlock(side) {
  const link = shopLink(side); if (!link) return '';
  return `<a class="link" href="${link}" target="_blank" rel="sponsored noopener noreferrer">${S.dual ? t('eye.' + side) + ': ' : ''}${t('shop.order')}</a>`;
}

export function activeTimerMs() {
  if (!S.timer || !S.timer.on || !S.timer.inAt) return null;
  const d = new Date(S.timer.inAt);
  const localDay = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  if (localDay !== today()) { S.timer.inAt = null; return null; }
  return Math.max(0, Date.now() - S.timer.inAt);
}
