/* Service worker lifecycle, push subscriptions, and local/server reminders. */
import { today, isDate } from './dates.js';
import { t } from './i18n.js';
import { CFG, KEY, S, ui, sides } from './state.js';
import { sb, user, persist, touch, queueOp } from './sync.js';

export const canSW = 'serviceWorker' in navigator && /^https?:$/.test(location.protocol);
const STATE_URL = new URL('./__lensy_state', location.href).href;
const PENDING_URL = new URL('./__lensy_pending', location.href).href;
const SKIPPED_URL = new URL('./__lensy_skipped', location.href).href;

let swReg = null;
let hooks = { render: () => {}, softRender: () => {} };
export function bindReminderHooks(h) { hooks = { ...hooks, ...h }; }

export function server() { return !!(sb && user && S.consent && CFG.vapidPublicKey); }

export function registerSW() {
  if (!canSW) return;
  navigator.serviceWorker.register('./sw.js').then(reg => {
    swReg = reg;
    if (reg.waiting && navigator.serviceWorker.controller) {
      ui.updateReady = true;
      hooks.softRender();
    }
    reg.addEventListener('updatefound', () => {
      const next = reg.installing;
      if (!next) return;
      next.addEventListener('statechange', () => {
        if (next.state === 'installed' && navigator.serviceWorker.controller) {
          ui.updateReady = true;
          hooks.softRender();
        }
      });
    });
  }).catch(() => {});

  let reloaded = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!reloaded && ui.updateReady) {
      reloaded = true;
      location.reload();
    }
  });
}

export function applySWUpdate() {
  if (swReg && swReg.waiting) {
    swReg.waiting.postMessage({ type: 'SKIP_WAITING' });
  } else {
    location.reload();
  }
}

export function getReg() {
  if (!canSW) return Promise.resolve(null);
  return Promise.race([navigator.serviceWorker.ready, new Promise(r => setTimeout(() => r(null), 3000))]).catch(() => null);
}

export function mirror() {
  if (!canSW || !window.caches) return;
  const body = JSON.stringify({
    notif: S.notif,
    log: S.log,
    skipped: S.skipped,
    server: server(),
    text: { body: t('notif.body'), yes: t('yes'), no: t('no') }
  });
  caches.open('lensy-state').then(c => c.put(STATE_URL, new Response(body, { headers: { 'Content-Type': 'application/json' } }))).catch(() => {});
}

export async function absorbPending() {
  if (!canSW || !window.caches) return;
  try {
    const c = await caches.open('lensy-state');
    let changed = false, counted = false;
    const td = today();

    const r = await c.match(PENDING_URL);
    if (r) {
      const list = await r.json(); await c.delete(PENDING_URL);
      (Array.isArray(list) ? list : []).forEach(d => {
        if (isDate(d) && d <= td && !S.log[d]) {
          S.log[d] = true; delete S.skipped[d]; queueOp(d, true); changed = true;
          if (d === td) sides().forEach(s => { const e = S.eyes[s]; if (e.type === 'daily' && e.stock != null && e.stock > 0) { e.stock--; counted = true; } });
        }
      });
    }

    const rSkip = await c.match(SKIPPED_URL);
    if (rSkip) {
      const list = await rSkip.json(); await c.delete(SKIPPED_URL);
      (Array.isArray(list) ? list : []).forEach(d => {
        if (isDate(d) && d <= td && !S.log[d] && !S.skipped[d]) {
          S.skipped[d] = true; counted = true;
        }
      });
    }

    if (counted) { touch(); hooks.softRender(); }
    else if (changed) { persist(); hooks.softRender(); }
  } catch (e) {}
}

function b64uBytes(s) {
  const b = atob(s.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((s.length + 3) % 4));
  return Uint8Array.from(b, ch => ch.charCodeAt(0));
}

export async function enablePush() {
  if (!server()) return false;
  const reg = await getReg();
  if (!reg || !reg.pushManager) return false;
  const opts = { userVisibleOnly: true, applicationServerKey: b64uBytes(CFG.vapidPublicKey) };
  let sub = await reg.pushManager.getSubscription();
  if (!sub) {
    try { sub = await reg.pushManager.subscribe(opts); }
    catch (e) { const old = await reg.pushManager.getSubscription(); if (old) await old.unsubscribe(); sub = await reg.pushManager.subscribe(opts); }
  }
  const j = sub.toJSON();
  const { error } = await sb.from('push_subscriptions').upsert({
    endpoint: j.endpoint,
    user_id: user.id,
    p256dh: j.keys.p256dh,
    auth: j.keys.auth
  }, { onConflict: 'endpoint' });
  if (error) throw error;
  return true;
}

export async function dropPush() {
  try {
    const reg = await getReg(), sub = reg && reg.pushManager && await reg.pushManager.getSubscription();
    if (!sub) return;
    if (sb && user) await sb.from('push_subscriptions').delete().eq('endpoint', sub.endpoint);
    await sub.unsubscribe();
  } catch (e) {}
}

export async function notify() {
  try {
    const reg = await getReg();
    if (!reg || !('Notification' in window) || Notification.permission !== 'granted') return false;
    await reg.showNotification('LENSY', {
      body: t('notif.body'),
      tag: 'lensy-daily',
      renotify: true,
      icon: 'icon-192.png',
      badge: 'icon-192.png',
      data: { date: today() },
      actions: [{ action: 'yes', title: t('yes') }, { action: 'no', title: t('no') }]
    });
    return true;
  } catch (e) { return false; }
}

export function reminderTick() {
  if (!S.notif.on || server() || document.visibilityState === 'visible') return;
  const td = today(), now = new Date(), tm = S.notif.time.split(':').map(Number);
  if (S.log[td] || S.skipped[td] || now.getHours() * 60 + now.getMinutes() < tm[0] * 60 + tm[1]) return;
  try { if (localStorage.getItem(KEY + '_asked') === td) return; } catch (e) {}
  notify().then(ok => { if (ok) try { localStorage.setItem(KEY + '_asked', td); } catch (e) {} });
}

export async function setReminder(on) {
  ui.msg = ''; ui.sent = false;
  if (!on) { S.notif.on = false; touch(); hooks.render(); return; }
  if (!('Notification' in window) || !canSW) { ui.msg = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'rem.ios' : 'rem.unsupported'; hooks.render(); return; }
  let p = Notification.permission;
  if (p === 'default') { try { p = await Notification.requestPermission(); } catch (e) { p = 'denied'; } }
  if (p !== 'granted') { ui.msg = 'rem.blocked'; hooks.render(); return; }
  S.notif.on = true;
  if (server()) { try { await enablePush(); } catch (e) { ui.msg = 'rem.fail'; } }
  else { const reg = await getReg(); if (reg && reg.periodicSync) reg.periodicSync.register('lensy-reminder', { minInterval: 6 * 3600 * 1000 }).catch(() => {}); }
  touch(); hooks.render();
}
