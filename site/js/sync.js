/* Account sync, persistence, calendar export (.ics / Google), and JSON backup/restore. */
import { today, addDays, isDate } from './dates.js';
import { lang, t } from './i18n.js';
import { CFG, KEY, S, ui, defaults, replaceState, applySettings, settingsBlob, sides, stats, clearRingPrev } from './state.js';

export const SITE = location.origin + location.pathname.replace(/index\.html$/, '');

let hooks = {
  render: () => {},
  softRender: () => {},
  applyTheme: () => {},
  openModal: () => {},
  closeModal: () => {},
  authMsg: () => {},
  busy: () => {},
  mirror: () => {},
  enablePush: async () => false,
  dropPush: async () => {},
  showToast: () => {}
};

export function bindSyncHooks(h) { hooks = { ...hooks, ...h }; }

export let sb = null;
export let user = null;
let syncing = false;
let pushTimer = 0;
let opsTimer = 0;
let declined = false;
let pendingSettingsPush = false;

export function initSupabase() {
  if (CFG.supabaseUrl && CFG.supabaseKey && self.supabase && self.supabase.createClient) {
    try {
      sb = self.supabase.createClient(CFG.supabaseUrl, CFG.supabaseKey, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
      });
      // Never call back into the client from inside this callback; defer instead.
      sb.auth.onAuthStateChange((event, session) => setTimeout(() => onAuth(event, session), 0));
    } catch (e) { sb = null; }
  }
}

export function persist() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
  hooks.mirror();
}

export function setSyncErr(on) {
  if (ui.syncErr !== on) { ui.syncErr = on; hooks.softRender(); }
}

export function touch() {
  S.updated = Date.now();
  persist();
  if (sb && user) {
    pendingSettingsPush = true;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(() => {
      pendingSettingsPush = false;
      pushSettings().then(() => setSyncErr(false), () => setSyncErr(true));
    }, 700);
  }
}

// Flush pending debounced syncs immediately when the app goes to background or closes.
export function flushPendingSync() {
  if (!sb || !user || !S.consent) return;
  if (pendingSettingsPush) {
    clearTimeout(pushTimer);
    pendingSettingsPush = false;
    pushSettings().then(() => setSyncErr(false), () => setSyncErr(true));
  }
  if (S.ops.length) {
    clearTimeout(opsTimer);
    flushOps(user.id).then(() => setSyncErr(false), () => setSyncErr(true));
  }
}

function onAuth(event, session) {
  const next = session ? session.user : null;
  if (event === 'PASSWORD_RECOVERY') { user = next; hooks.openModal({ kind: 'newpass' }); return; }
  if (next && (!user || user.id !== next.id)) {
    user = next;
    if (ui.modal && ui.modal.kind === 'auth') hooks.closeModal();
    hooks.render();
    sync();
  } else if (!next && user) {
    user = null;
    if (declined) { declined = false; hooks.render(); }
    else wipeLocal();
  }
}

export function wipeLocal() {
  const keep = { lang: S.lang, theme: S.theme, iosTipDismissed: S.iosTipDismissed };
  try { localStorage.removeItem(KEY); localStorage.removeItem(KEY + '_asked'); } catch (e) {}
  const fresh = defaults();
  Object.assign(fresh, keep);
  replaceState(fresh);
  clearRingPrev();
  ui.month = null; ui.tab = 'today'; ui.msg = ''; ui.syncErr = false; ui.alreadyWorn = null;
  persist(); hooks.applyTheme(); hooks.render(); window.scrollTo(0, 0);
}

function tz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; } }

export async function flushOps(uid) {
  if (!S.ops.length || !S.consent || !sb) return;
  const n = S.ops.length, m = {};
  S.ops.forEach(o => { m[o.d] = o.on; });
  const add = Object.keys(m).filter(d => m[d]), del = Object.keys(m).filter(d => !m[d]);
  if (add.length) {
    const { error } = await sb.from('wear_days').upsert(add.map(day => ({ user_id: uid, day })), { onConflict: 'user_id,day', ignoreDuplicates: true });
    if (error) throw error;
  }
  if (del.length) {
    const { error } = await sb.from('wear_days').delete().eq('user_id', uid).in('day', del);
    if (error) throw error;
  }
  S.ops = S.ops.slice(n);
  persist();
}

export async function pushSettings() {
  if (!sb || !user || !S.consent) return;
  const row = {
    user_id: user.id,
    data: settingsBlob(),
    reminder_on: S.notif.on,
    reminder_time: S.notif.time,
    tz: tz(),
    lang: lang(),
    consent_at: S.consent,
    consent_version: 1,
    updated_at: new Date(S.updated || Date.now()).toISOString()
  };
  const { error } = await sb.from('settings').upsert(row, { onConflict: 'user_id' });
  if (error) throw error;
}

export async function sync() {
  if (!sb || !user || syncing) return;
  syncing = true; const uid = user.id;
  try {
    if (S.uid !== uid) {
      if (S.uid) {
        const keep = { lang: S.lang, theme: S.theme, iosTipDismissed: S.iosTipDismissed };
        const fresh = defaults(); Object.assign(fresh, keep);
        replaceState(fresh);
      } else {
        Object.keys(S.log).forEach(d => S.ops.push({ d, on: true }));
      }
      S.uid = uid; S.fresh = true; S.consent = null; persist();
    }
    const { data: row, error } = await sb.from('settings').select('data,updated_at,consent_at').eq('user_id', uid).maybeSingle();
    if (error) throw error;
    if (row && row.consent_at) S.consent = row.consent_at;
    if (!S.consent) { hooks.openModal({ kind: 'consent' }); return; }
    await flushOps(uid);
    const days = {};
    for (let from = 0; ; from += 1000) {
      const { data, error: e2 } = await sb.from('wear_days').select('day').eq('user_id', uid).order('day').range(from, from + 999);
      if (e2) throw e2;
      data.forEach(r => { if (isDate(r.day)) days[r.day] = true; });
      if (data.length < 1000) break;
    }
    // Preserve local single-eye overrides before remote merge
    Object.keys(S.log).forEach(d => { if ((S.log[d] === 'left' || S.log[d] === 'right') && days[d]) days[d] = S.log[d]; });
    S.ops.forEach(o => { if (o.on) days[o.d] = S.log[o.d] || true; else delete days[o.d]; });
    S.log = days;
    const remote = row ? Date.parse(row.updated_at) || 0 : 0;
    const hasData = row && row.data && typeof row.data === 'object' && row.data.eyes;
    if (hasData && (S.fresh || remote > S.updated)) {
      applySettings(row.data);
      S.updated = remote;
      S.onboarded = row.data.onboarded !== false;
      hooks.applyTheme();
    } else if (!row || !row.consent_at || S.updated > remote) {
      if (!S.updated) S.updated = Date.now();
      await pushSettings();
    }
    S.fresh = false; ui.syncErr = false; persist();
    if (S.notif.on && 'Notification' in window && Notification.permission === 'granted') hooks.enablePush().catch(() => {});
  } catch (e) { ui.syncErr = true; }
  finally { syncing = false; hooks.softRender(); }
}

export function agreeConsent() { S.consent = new Date().toISOString(); persist(); hooks.closeModal(); sync(); }
export async function declineConsent() {
  hooks.closeModal(); S.uid = null; S.ops = []; S.fresh = false; S.consent = null; persist();
  declined = true;
  try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
  if (user) { user = null; declined = false; hooks.render(); }
}

export function queueOp(d, on) {
  if (!sb || !user) return;
  S.ops.push({ d, on }); persist();
  clearTimeout(opsTimer);
  opsTimer = setTimeout(() => flushOps(user.id).then(() => setSyncErr(false), () => setSyncErr(true)), 400);
}

export async function authSubmit() {
  const o = ui.modal, email = (document.getElementById('a-email').value || '').trim().toLowerCase();
  const passEl = document.getElementById('a-pass'), pass = passEl ? passEl.value : '';
  o.email = email;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return hooks.authMsg('a.invalid', true);
  if (o.mode === 'up' && pass.length < 8) return hooks.authMsg('a.short', true);
  hooks.authMsg(''); hooks.busy(true);
  try {
    if (o.mode === 'in') {
      const { error } = await sb.auth.signInWithPassword({ email, password: pass });
      if (error) hooks.authMsg(error.status === 400 ? 'a.bad' : 'a.err', true);
    } else if (o.mode === 'up') {
      const { data, error } = await sb.auth.signUp({ email, password: pass, options: { emailRedirectTo: SITE } });
      if (error) hooks.authMsg(/password/i.test(error.message || '') ? 'a.short' : 'a.err', true);
      else if (!data.session) hooks.authMsg('a.confirm');
    } else {
      await sb.auth.resetPasswordForEmail(email, { redirectTo: SITE });
      hooks.authMsg('a.sent');
    }
  } catch (e) { hooks.authMsg('a.err', true); }
  hooks.busy(false);
}

export async function passSubmit() {
  const pass = document.getElementById('a-pass').value;
  if (pass.length < 8) return hooks.authMsg('a.short', true);
  hooks.busy(true);
  try {
    const { error } = await sb.auth.updateUser({ password: pass });
    if (error) hooks.authMsg('a.err', true); else { hooks.closeModal(); hooks.render(); sync(); }
  } catch (e) { hooks.authMsg('a.err', true); }
  hooks.busy(false);
}

export async function signOut() {
  try { await flushOps(user.id); } catch (e) {}
  await hooks.dropPush();
  try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
  if (user) { user = null; wipeLocal(); }
}

export async function deleteAccount() {
  try {
    const { data, error } = await sb.functions.invoke('lensy', { body: { action: 'delete' } });
    if (error || !data || !data.ok) throw error || new Error('failed');
    await hooks.dropPush();
    try { await sb.auth.signOut({ scope: 'local' }); } catch (e) {}
    user = null; wipeLocal();
  } catch (e) {
    ui.msg = '';
    hooks.openModal({ kind: 'confirm', title: t('del.title'), text: t('del.fail'), ok: t('del.ok'), destructive: true, fn: deleteAccount });
  }
}

/* ---------- calendar export & backup ---------- */
export function replaceDates() {
  return sides().map(s => { const st = stats(s); return st.last ? { side: s, date: addDays(st.last, 1) } : null; }).filter(Boolean);
}

export function googleLinks() {
  return replaceDates().map(r => {
    const title = t('ics.replace') + (S.dual ? ' (' + t('eye.' + r.side) + ')' : '');
    return {
      url: 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent(title) + '&dates=' + r.date.replace(/-/g, '') + '/' + addDays(r.date, 1).replace(/-/g, ''),
      label: S.dual ? t('cal.google.eye', { eye: t('eye.' + r.side) }) : t('cal.google')
    };
  });
}

export function buildICS() {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//LENSY//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
  const ev = (uid, from, to, sum, alarm) => {
    L.push('BEGIN:VEVENT', 'UID:' + uid + '@lensy', 'DTSTAMP:' + stamp, 'DTSTART;VALUE=DATE:' + from.replace(/-/g, ''), 'DTEND;VALUE=DATE:' + addDays(to, 1).replace(/-/g, ''), 'SUMMARY:' + sum, 'TRANSP:TRANSPARENT');
    if (alarm) L.push('BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:' + sum, 'TRIGGER:PT9H', 'END:VALARM');
    L.push('END:VEVENT');
  };
  const days = Object.keys(S.log).sort();
  for (let i = 0; i < days.length; i++) {
    const a = days[i]; let b = a;
    while (i + 1 < days.length && days[i + 1] === addDays(b, 1)) b = days[++i];
    ev('worn-' + a, a, b, t('ics.worn'), false);
  }
  replaceDates().forEach(r => ev('replace-' + r.side + '-' + r.date, r.date, r.date, t('ics.replace') + (S.dual ? ' (' + t('eye.' + r.side) + ')' : ''), true));
  L.push('END:VCALENDAR');
  return L.join('\r\n');
}

export function download(file) {
  const a = document.createElement('a'), u = URL.createObjectURL(file);
  a.href = u; a.download = file.name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(u), 4000);
}

export function shareOrDownload(file) {
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    navigator.share({ files: [file], title: 'LENSY' }).catch(e => { if (e && e.name !== 'AbortError') download(file); });
  } else {
    download(file);
  }
}

export function exportData() {
  const eyeLog = {};
  Object.keys(S.log).forEach(d => { if (S.log[d] === 'left' || S.log[d] === 'right') eyeLog[d] = S.log[d]; });
  const out = {
    app: 'LENSY',
    exported: new Date().toISOString(),
    account: user ? user.email : null,
    consentGiven: S.consent,
    lenses: S.eyes,
    wearDays: Object.keys(S.log).sort(),
    eyeLog,
    skippedDays: Object.keys(S.skipped).sort(),
    history: S.history,
    settings: { dual: S.dual, dualDetails: S.dualDetails, count: S.count, reminder: S.notif, timer: S.timer, language: S.lang, appearance: S.theme }
  };
  download(new File([JSON.stringify(out, null, 2)], 'lensy-data.json', { type: 'application/json' }));
  hooks.showToast(t('toast.exported'));
}

export function parseBackup(raw) {
  if (!raw || typeof raw !== 'object' || raw.app !== 'LENSY' || !raw.lenses || typeof raw.lenses !== 'object' || !Array.isArray(raw.wearDays)) return null;
  const days = {}, td = today();
  raw.wearDays.forEach(d => { if (isDate(d) && d <= td) days[d] = true; });
  if (raw.eyeLog && typeof raw.eyeLog === 'object') {
    Object.keys(raw.eyeLog).forEach(d => {
      const v = raw.eyeLog[d];
      if (days[d] && (v === 'left' || v === 'right')) days[d] = v;
    });
  }
  const skipped = {};
  if (Array.isArray(raw.skippedDays)) raw.skippedDays.forEach(d => { if (isDate(d) && d <= td) skipped[d] = true; });
  const set = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const blob = {
    eyes: raw.lenses,
    dual: set.dual,
    dualDetails: set.dualDetails,
    history: raw.history,
    count: set.count,
    notif: set.reminder,
    timer: set.timer,
    skipped,
    lang: set.language,
    theme: set.appearance
  };
  return { blob, days };
}

export function applyBackup(parsed) {
  const prevDays = Object.keys(S.log);
  const nextDays = Object.keys(parsed.days);
  S.log = parsed.days;
  applySettings(parsed.blob);
  S.onboarded = true;
  if (sb && user) {
    prevDays.forEach(d => { if (!S.log[d]) S.ops.push({ d, on: false }); });
    nextDays.forEach(d => { if (!prevDays.includes(d)) S.ops.push({ d, on: true }); });
    clearTimeout(opsTimer);
    opsTimer = setTimeout(() => flushOps(user.id).then(() => setSyncErr(false), () => setSyncErr(true)), 400);
  }
  ui.impMsg = 'imp.done'; ui.impErr = false;
  hooks.applyTheme(); touch(); hooks.render();
}

export function handleImportFile(file) {
  if (!file || file.size > 2 * 1024 * 1024) { ui.impMsg = 'imp.bad'; ui.impErr = true; hooks.render(); return; }
  const reader = new FileReader();
  reader.onload = () => {
    let parsed = null;
    try { parsed = parseBackup(JSON.parse(String(reader.result || ''))); } catch (e) {}
    if (!parsed) { ui.impMsg = 'imp.bad'; ui.impErr = true; hooks.render(); return; }
    const count = Object.keys(parsed.days).length;
    hooks.openModal({ kind: 'confirm', title: t('imp.title'), text: t('imp.text', { n: count }), ok: t('imp.ok'), fn: () => applyBackup(parsed) });
  };
  reader.onerror = () => { ui.impMsg = 'imp.bad'; ui.impErr = true; hooks.render(); };
  reader.readAsText(file);
}
