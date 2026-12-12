/* LENSY main entry point (ES module). */
import { today, addDays, diffDays, isDate, fmtDuration } from './js/dates.js';
import { LANGS, lang, t } from './js/i18n.js';
import {
  TYPES, S, ui, ringPrev, sides, eyeMax, stats, actualWorn,
  eyeDetailsEmpty, copyEyeDetails, applySettings, settingsBlob,
  isWornOn, activeTimerMs
} from './js/state.js';
import {
  SITE, sb, user, initSupabase, bindSyncHooks, persist, touch, flushPendingSync,
  sync, agreeConsent, declineConsent, queueOp, authSubmit, passSubmit,
  signOut, deleteAccount, wipeLocal, buildICS, shareOrDownload,
  exportData, handleImportFile
} from './js/sync.js';
import {
  canSW, registerSW, applySWUpdate, bindReminderHooks,
  mirror, absorbPending, enablePush, dropPush, notify, reminderTick, setReminder
} from './js/reminders.js';
import { VIEWS, vWelcome, buildModalHtml } from './js/views.js';

const app = document.getElementById('app');
const tabsEl = document.getElementById('tabs');
const modalEl = document.getElementById('modal');
const toastEl = document.getElementById('toast');

/* ---------- toast ---------- */
let toastTimer = 0;
function hideToast() {
  clearTimeout(toastTimer);
  ui.toast = null;
  if (toastEl) { toastEl.innerHTML = ''; toastEl.hidden = true; }
}
function showToast(text, undoFn) {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  ui.toast = { text, undoFn: undoFn || null };
  toastEl.innerHTML = `<div class="toast-box"><span>${text}</span>`
    + (undoFn ? `<button class="toast-undo" data-act="toast-undo">${t('toast.undo')}</button>` : '')
    + `</div>`;
  toastEl.hidden = false;
  toastTimer = setTimeout(hideToast, undoFn ? 6000 : 3000);
}

/* ---------- focus preservation across renders ---------- */
function captureFocus() {
  const a = document.activeElement;
  if (!a || !(a instanceof HTMLElement) || !app.contains(a)) return null;
  const attrs = ['data-act', 'data-date', 'data-val', 'data-side', 'data-field', 'data-setting'];
  const parts = [];
  attrs.forEach(k => {
    const v = a.getAttribute(k);
    if (v != null) parts.push(`[${k}="${CSS.escape(v)}"]`);
  });
  return parts.length ? a.tagName.toLowerCase() + parts.join('') : null;
}

function render() {
  const focusSel = captureFocus();
  document.documentElement.lang = lang();
  tabsEl.hidden = !S.onboarded;
  app.innerHTML = S.onboarded ? VIEWS[ui.tab]() : vWelcome();
  tabsEl.querySelectorAll('button').forEach(b => {
    b.querySelector('span').textContent = t('tab.' + b.dataset.tab);
    if (b.dataset.tab === ui.tab) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  app.querySelectorAll('.prog').forEach(el => {
    const id = el.dataset.ring, f = +el.dataset.frac, C = +el.dataset.c, prev = ringPrev[id];
    el.style.strokeDashoffset = C * (1 - (prev == null ? 0 : prev));
    ringPrev[id] = f;
    requestAnimationFrame(() => requestAnimationFrame(() => { el.style.strokeDashoffset = C * (1 - f); }));
  });
  if (focusSel && !ui.modal) {
    const next = app.querySelector(focusSel);
    if (next && next instanceof HTMLElement) { try { next.focus({ preventScroll: true }); } catch (e) {} }
  }
}

function softRender() {
  const a = document.activeElement;
  if (a && (a.tagName === 'INPUT' || a.tagName === 'SELECT') && app.contains(a)) return;
  render();
}

function applyTheme() {
  const r = document.documentElement;
  if (S.theme === 'auto') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', S.theme);
  document.querySelectorAll('meta[name=theme-color]').forEach((m, i) => {
    m.content = S.theme === 'dark' ? '#000000' : S.theme === 'light' ? '#F2F2F7' : (i ? '#000000' : '#F2F2F7');
  });
}

/* ---------- sheets / modals ---------- */
let lastFocus = null;
function openModal(o) {
  if (!ui.modal && document.activeElement instanceof HTMLElement) lastFocus = document.activeElement;
  ui.modal = o; renderModal();
}
function closeModal() {
  ui.modal = null; modalEl.innerHTML = '';
  if (lastFocus && lastFocus.isConnected) { try { lastFocus.focus(); } catch (e) {} }
  lastFocus = null;
}
function renderModal() {
  const o = ui.modal; if (!o) { modalEl.innerHTML = ''; return; }
  modalEl.innerHTML = buildModalHtml(o);
  const f = modalEl.querySelector('input,[data-act="modal-ok"],[data-act="consent-yes"],[data-act="modal-close"]');
  if (f) f.focus();
}
const locked = () => !!ui.modal && (ui.modal.kind === 'newpass' || ui.modal.kind === 'consent');
function authMsg(key, bad) {
  const el = document.getElementById('a-msg'); if (!el) return;
  el.textContent = key ? t(key) : ''; el.classList.toggle('bad', !!bad);
}
function busy(on) { const b = document.getElementById('a-go'); if (b) b.disabled = on; }

/* ---------- wire module hooks ---------- */
bindSyncHooks({ render, softRender, applyTheme, openModal, closeModal, authMsg, busy, mirror, enablePush, dropPush, showToast });
bindReminderHooks({ render, softRender });
initSupabase();

/* ---------- day logging helpers ---------- */
function setDay(d) {
  const td = today();
  if (d > td) return;
  const on = !S.log[d];
  if (on) { S.log[d] = true; delete S.skipped[d]; }
  else { delete S.log[d]; }
  if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
  let counted = false;
  if (d === td) {
    sides().forEach(s => {
      const e = S.eyes[s];
      if (e.type === 'daily' && e.stock != null) { e.stock = Math.max(0, Math.min(999, e.stock + (on ? -1 : 1))); counted = true; }
    });
    if (!on && S.timer && S.timer.inAt) { S.timer.inAt = null; counted = true; }
  }
  if (counted) touch(); else persist();
  queueOp(d, on); render();
}

function toggleDayEye(side) {
  const td = today();
  const lOn = isWornOn(td, 'left');
  const rOn = isWornOn(td, 'right');
  const nextL = side === 'left' ? !lOn : lOn;
  const nextR = side === 'right' ? !rOn : rOn;
  const prevAny = lOn || rOn;
  const nextAny = nextL || nextR;

  if (nextL && nextR) S.log[td] = true;
  else if (nextL) S.log[td] = 'left';
  else if (nextR) S.log[td] = 'right';
  else delete S.log[td];

  if (nextAny) delete S.skipped[td];
  const e = S.eyes[side];
  if (e.type === 'daily' && e.stock != null) {
    const turnedOn = side === 'left' ? nextL : nextR;
    e.stock = Math.max(0, Math.min(999, e.stock + (turnedOn ? -1 : 1)));
  }
  if (navigator.vibrate) try { navigator.vibrate(8); } catch (e) {}
  touch();
  if (prevAny !== nextAny) queueOp(td, nextAny);
  render();
}

function skipToday() {
  const td = today();
  if (S.log[td]) { delete S.log[td]; queueOp(td, false); }
  S.skipped[td] = true;
  if (S.timer && S.timer.inAt) S.timer.inAt = null;
  touch(); render();
}

function toggleWearTimer() {
  const td = today();
  if (!S.timer) S.timer = { on: true, maxHours: 14, inAt: null };
  if (activeTimerMs() != null) {
    S.timer.inAt = null;
    touch(); render();
    return;
  }
  S.timer.inAt = Date.now();
  // Automatically log today as worn when putting lenses in
  if (!S.log[td]) {
    S.log[td] = true;
    delete S.skipped[td];
    sides().forEach(s => {
      const e = S.eyes[s];
      if (e.type === 'daily' && e.stock != null && e.stock > 0) e.stock--;
    });
    queueOp(td, true);
  }
  touch(); render();
}

function finishOnboarding() {
  const e = S.eyes.left, td = today();
  if (e.type !== 'daily' && e.start < td) {
    const elapsed = diffDays(e.start, td);
    const maxWorn = Math.min(elapsed, eyeMax(e));
    const n = ui.alreadyWorn == null ? Math.min(elapsed, Math.max(0, eyeMax(e) - 1)) : Math.max(0, Math.min(maxWorn, ui.alreadyWorn));
    for (let i = 0; i < n; i++) {
      const d = addDays(td, -(i + 1));
      if (d >= e.start) S.log[d] = true;
    }
  }
  ui.alreadyWorn = null;
  S.onboarded = true;
  touch(); render(); window.scrollTo(0, 0);
}

/* ---------- events ---------- */
document.addEventListener('click', ev => {
  const el = ev.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act, val = el.dataset.val;
  switch (act) {
    case 'modal-close': if (ev.target === el && !locked()) closeModal(); return;
    case 'consent-yes': agreeConsent(); return;
    case 'consent-no': declineConsent(); return;
    case 'toast-undo': {
      const fn = ui.toast && ui.toast.undoFn;
      hideToast();
      if (fn) fn();
      return;
    }
    case 'sw-update': applySWUpdate(); return;
    case 'install': {
      const p = ui.installPrompt;
      if (!p) return;
      p.prompt();
      p.userChoice.finally(() => { ui.installPrompt = null; render(); });
      return;
    }
    case 'dismiss-ios': S.iosTipDismissed = true; touch(); render(); return;
    case 'stock': {
      const e = S.eyes[S.dual ? ui.side : 'left'], step = +val > 0 ? 1 : -1;
      e.stock = e.stock == null ? (step > 0 ? 1 : null) : (e.stock + step < 0 ? null : Math.min(999, e.stock + step));
      touch(); render(); return;
    }
    case 'more-details': ui.moreDetails = true; render(); return;
    case 'rx-card': openModal({ kind: 'rx' }); return;
    case 'modal-ok': { const fn = ui.modal && ui.modal.fn; closeModal(); if (fn) fn(); return; }
    case 'tab': if (ui.tab !== el.dataset.tab) { ui.tab = el.dataset.tab; ui.msg = ''; ui.sent = false; ui.impMsg = ''; render(); window.scrollTo(0, 0); } return;
    case 'day': setDay(el.dataset.date); return;
    case 'day-eye': toggleDayEye(el.dataset.side); return;
    case 'skip-today': skipToday(); return;
    case 'timer-toggle': toggleWearTimer(); return;
    case 'timer-on': {
      if (!S.timer) S.timer = { on: false, maxHours: 14, inAt: null };
      S.timer.on = !S.timer.on;
      if (!S.timer.on) S.timer.inAt = null;
      touch(); render(); return;
    }
    case 'start': finishOnboarding(); return;
    case 'newpair': {
      const side = el.dataset.side;
      openModal({
        kind: 'confirm',
        title: S.dual ? t('newlens.' + side) + '?' : t('new.title'),
        text: t('new.text'),
        ok: S.dual ? t('newlens.' + side) : t('new.ok'),
        fn: () => {
          const prevLeftStart = S.eyes.left.start;
          const prevRightStart = S.eyes.right.start;
          const prevStock = S.eyes[side].stock;
          const prevHistLen = S.history.length;
          const prev = S.eyes[side], st = stats(side);
          const wornCount = actualWorn(side);
          const elapsedCount = Math.max(0, diffDays(prev.start, today()));
          if (prev.type !== 'daily' && (wornCount > 0 || elapsedCount > 0)) {
            S.history.push({ side: S.dual ? side : 'both', start: prev.start, end: today(), worn: wornCount, elapsed: elapsedCount, max: st.max });
            if (S.history.length > 20) S.history = S.history.slice(-20);
          }
          S.eyes[side].start = today(); if (!S.dual) S.eyes.right.start = today();
          if (S.eyes[side].stock > 0) S.eyes[side].stock--;
          touch(); render();
          showToast(t('toast.newpair'), () => {
            S.eyes.left.start = prevLeftStart;
            S.eyes.right.start = prevRightStart;
            S.eyes[side].stock = prevStock;
            if (S.history.length > prevHistLen) S.history = S.history.slice(0, prevHistLen);
            touch(); render();
            showToast(t('toast.undone'));
          });
        }
      });
      return;
    }
    case 'month': { let m = ui.month.m + +val, y = ui.month.y; if (m < 0) { m = 11; y--; } if (m > 11) { m = 0; y++; } ui.month = { y, m }; render(); return; }
    case 'today-month': { const now = new Date(); ui.month = { y: now.getFullYear(), m: now.getMonth() }; render(); return; }
    case 'side': ui.side = val; render(); return;
    case 'detailSide': ui.detailSide = val; render(); return;
    case 'dualDetails': {
      S.dualDetails = !S.dualDetails;
      if (S.dualDetails && eyeDetailsEmpty(S.eyes.right) && !eyeDetailsEmpty(S.eyes.left)) copyEyeDetails(S.eyes.left, S.eyes.right);
      ui.detailSide = 'left';
      touch(); render(); return;
    }
    case 'type': {
      const s = S.dual ? ui.side : 'left';
      if (TYPES[val] && S.eyes[s].type !== val) { S.eyes[s].type = val; S.eyes[s].start = today(); if (!S.dual) { S.eyes.right.type = val; S.eyes.right.start = today(); } ui.alreadyWorn = null; }
      if (S.onboarded) touch(); else persist();
      render(); return;
    }
    case 'dual': {
      S.dual = !S.dual; ui.side = 'left';
      if (S.dual) {
        if (eyeDetailsEmpty(S.eyes.right) && !eyeDetailsEmpty(S.eyes.left)) copyEyeDetails(S.eyes.left, S.eyes.right);
        if (S.eyes.right.stock == null && S.eyes.left.stock != null) S.eyes.right.stock = S.eyes.left.stock;
      }
      touch(); render(); return;
    }
    case 'count': S.count = val === 'calendar' ? 'calendar' : 'worn'; touch(); render(); return;
    case 'theme': S.theme = val; applySettings(settingsBlob()); applyTheme(); touch(); render(); return;
    case 'notif': setReminder(!S.notif.on); return;
    case 'test': notify().then(ok => { ui.sent = ok; ui.msg = ok ? '' : 'rem.testfail'; render(); }); return;
    case 'ics': shareOrDownload(new File([buildICS()], 'lensy.ics', { type: 'text/calendar' })); showToast(t('toast.ics')); return;
    case 'export': exportData(); return;
    case 'import': { const inp = document.getElementById('imp-file'); if (inp) { inp.value = ''; inp.click(); } return; }
    case 'auth': if (sb) openModal({ kind: 'auth', mode: 'in' }); return;
    case 'auth-mode': { const e = document.getElementById('a-email'); openModal({ kind: 'auth', mode: val, email: e ? e.value : '' }); return; }
    case 'oauth': if (sb && (val === 'google' || val === 'apple')) sb.auth.signInWithOAuth({ provider: val, options: { redirectTo: SITE } }).catch(() => authMsg('a.err', true)); return;
    case 'signout': openModal({ kind: 'confirm', title: t('out.title'), text: t('out.text'), ok: t('set.signout'), fn: signOut }); return;
    case 'delete': openModal({ kind: 'confirm', title: t('del.title'), text: t('del.text'), ok: t('del.ok'), destructive: true, fn: deleteAccount }); return;
    case 'clear': openModal({ kind: 'confirm', title: t('erase.title'), text: t('erase.text'), ok: t('erase.ok'), destructive: true, fn: wipeLocal }); return;
  }
});

document.addEventListener('submit', ev => {
  ev.preventDefault();
  if (ev.target.id === 'auth-form' && sb) authSubmit();
  if (ev.target.id === 'pass-form' && sb) passSubmit();
});

document.addEventListener('input', ev => {
  const el = ev.target, f = el.dataset.field;
  if (!f || f === 'start') return;
  if (f === 'alreadyWorn') {
    const n = parseInt(el.value, 10);
    ui.alreadyWorn = Number.isInteger(n) && n >= 0 ? n : 0;
    return;
  }
  if (f === 'stock') {
    const s = S.dual ? ui.side : 'left';
    if (el.value === '') { S.eyes[s].stock = null; touch(); return; }
    const n = parseInt(el.value, 10);
    if (Number.isInteger(n) && n >= 0 && n <= 999) { S.eyes[s].stock = n; touch(); }
    return;
  }
  if (f === 'days') {
    const n = parseInt(el.value, 10);
    if (Number.isInteger(n) && n >= 2 && n <= 365) {
      const s = S.dual ? ui.side : 'left';
      S.eyes[s].days = n; if (!S.dual) S.eyes.right.days = n;
      if (S.onboarded) touch(); else persist();
    }
    return;
  }
  const s = S.dual ? ui.side : (S.dualDetails ? ui.detailSide : 'left');
  const v = el.value.slice(0, 120);
  S.eyes[s][f] = v;
  if (!S.dual && !S.dualDetails) S.eyes.right[f] = v;
  if (S.onboarded) touch(); else persist();
});

document.addEventListener('change', ev => {
  const el = ev.target;
  if (el.id === 'imp-file' && el.files && el.files[0]) { handleImportFile(el.files[0]); return; }
  if (el.dataset.field === 'stock') {
    const s = S.dual ? ui.side : 'left';
    if (el.value.trim() === '') S.eyes[s].stock = null;
    else S.eyes[s].stock = Math.max(0, Math.min(999, parseInt(el.value, 10) || 0));
    touch(); render(); return;
  }
  if (el.dataset.field === 'days') {
    const n = Math.max(2, Math.min(365, parseInt(el.value, 10) || 30));
    const s = S.dual ? ui.side : 'left';
    S.eyes[s].days = n; if (!S.dual) S.eyes.right.days = n;
    if (S.onboarded) touch(); else persist();
    render(); return;
  }
  if (el.dataset.field === 'start') {
    if (isDate(el.value) && el.value <= today()) {
      S.eyes[S.dual ? ui.side : 'left'].start = el.value; if (!S.dual) S.eyes.right.start = el.value;
      ui.alreadyWorn = null;
      if (S.onboarded) touch(); else persist();
    }
    render(); return;
  }
  if (el.dataset.setting === 'lang') { S.lang = LANGS.includes(el.value) ? el.value : 'auto'; touch(); render(); return; }
  if (el.dataset.setting === 'timerMax') {
    if (!S.timer) S.timer = { on: true, maxHours: 14, inAt: null };
    S.timer.maxHours = Math.max(4, Math.min(24, parseInt(el.value, 10) || 14));
    touch(); render(); return;
  }
  if (el.dataset.setting === 'time' && /^([01]\d|2[0-3]):[0-5]\d$/.test(el.value)) {
    S.notif.time = el.value; try { localStorage.removeItem('lensy_v1_asked'); } catch (e) {}
    touch();
  }
});

document.addEventListener('keydown', ev => {
  if (!ui.modal) return;
  if (ev.key === 'Escape' && !locked()) { closeModal(); return; }
  if (ev.key === 'Tab') {
    const focusable = Array.from(modalEl.querySelectorAll('a[href],button:not(:disabled),input:not(:disabled),select:not(:disabled),[tabindex]:not([tabindex="-1"])'));
    if (!focusable.length) return;
    const first = focusable[0], last = focusable[focusable.length - 1];
    if (ev.shiftKey && document.activeElement === first) { ev.preventDefault(); last.focus(); }
    else if (!ev.shiftKey && document.activeElement === last) { ev.preventDefault(); first.focus(); }
  }
});

window.addEventListener('beforeinstallprompt', ev => {
  ev.preventDefault();
  ui.installPrompt = ev;
  softRender();
});

let shownDay = today();
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') {
    absorbPending(); sync();
    if (shownDay !== today()) { shownDay = today(); softRender(); }
  } else {
    flushPendingSync();
    reminderTick();
  }
});
window.addEventListener('pagehide', () => flushPendingSync());
window.addEventListener('online', () => sync());
window.addEventListener('languagechange', () => { if (S.lang === 'auto') { persist(); softRender(); if (sb && user) touch(); } });

setInterval(() => {
  reminderTick();
  if (shownDay !== today() && document.visibilityState === 'visible') { shownDay = today(); softRender(); return; }
  // Live-update wear-time timer display without full DOM rebuild
  const ms = activeTimerMs();
  const el = document.getElementById('timer-elapsed');
  if (ms != null && el) {
    el.textContent = fmtDuration(ms);
    if (ms >= S.timer.maxHours * 3600000 && !el.closest('.timer-bar').classList.contains('warn')) softRender();
  }
}, 60000);

if (canSW) navigator.serviceWorker.addEventListener('message', e => {
  if (e.data && e.data.type === 'lensy-pending') { absorbPending(); sync(); }
});

/* ---------- start ---------- */
try {
  registerSW();
  applyTheme(); render(); mirror(); absorbPending();
  if (sb && /error_description=/.test(location.hash + location.search)) {
    history.replaceState(null, '', SITE);
    openModal({ kind: 'auth', mode: 'in' }); authMsg('a.err', true);
  }
} catch (err) {
  app.textContent = 'LENSY could not start: ' + (err && err.message);
}
