/* View renderers (Welcome, Today, Calendar, Lenses, Settings) and Modal sheets. */
import { pad, today, diffDays, esc, fmtDuration } from './dates.js';
import { LANGS, LANG_NAME, systemLang, locale, t, fmt, fmtShort, nDays } from './i18n.js';
import {
  CFG, TYPES, S, ui, sides, eyeMax, stats, streak,
  stockLow, stockText, shopLink, shopBlock, isWornOn,
  eyeDetailsEmpty, hasExtraDetails, activeTimerMs
} from './state.js';
import { sb, user, googleLinks } from './sync.js';

export const CHECK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';
const MINUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>';
const PLUS = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>';
const CLOCK = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>';
const CARD_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10h4M7 14h10"/></svg>';

const seg = (act, opts, cur, extra) => `<div class="seg ${extra || ''}" role="group">` + opts.map(o => `<button data-act="${act}" data-val="${o[0]}" aria-pressed="${o[0] === cur}">${o[1]}</button>`).join('') + '</div>';
const sw = (act, on, label) => `<button class="switch" role="switch" aria-checked="${on}" aria-label="${esc(label)}" data-act="${act}"></button>`;
const head = (title, sub) => `<header class="head">${sub ? `<p class="date">${sub}</p>` : ''}<h1>${title}</h1></header>`;
const typeSeg = cur => seg('type', Object.keys(TYPES).map(k => [k, t('type.' + k)]), cur);
const daysRow = e => e.type !== 'custom' ? '' : `<label class="row"><span class="k">${t(S.dual ? 'lens.days.eye' : 'lens.days')}</span><input type="number" inputmode="numeric" min="2" max="365" data-field="days" value="${eyeMax(e)}"></label>`;
const openedRow = e => e.type === 'daily' ? '' : `<label class="row"><span class="k">${t('lens.opened')}</span><input type="date" data-field="start" value="${e.start}" max="${today()}"></label>`;

function isIosBrowser() {
  const ios = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const standalone = !!(window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || !!navigator.standalone;
  return ios && !standalone;
}

function updateBanner() {
  if (!ui.updateReady) return '';
  return `<div class="banner" role="status"><span>${t('update.ready')}</span><button class="banner-btn" data-act="sw-update">${t('update.reload')}</button></div>`;
}

function ring(id, st, big) {
  const size = big ? 232 : 138, swWidth = big ? 22 : 15, r = (size - swWidth) / 2, C = 2 * Math.PI * r, c = size / 2;
  let center = '';
  let aria = '';
  if (st.daily) {
    center = st.used
      ? `<strong class="ring-check">${CHECK}</strong><span>${t('cal.worn')}</span>`
      : `<strong>1</strong><span>${t('day.unit')}</span>`;
    aria = st.used ? t('daily.worn') : t('daily.fresh');
  } else {
    const unit = st.left === 1 ? t('day.unit') : t('days.unit');
    center = `<strong>${st.left}</strong><span>${unit}</span>`;
    aria = st.left === 1 ? t('day.left') : t('days.left', { n: st.left });
  }
  return `<div class="ring ${big ? 'lg' : 'sm'} ${st.tone}" role="img" aria-label="${esc(aria)}">`
    + `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`
    + `<defs><linearGradient id="g-${id}" x1="0" y1="0" x2="1" y2="1"><stop class="s1" offset="0"/><stop class="s2" offset="1"/></linearGradient></defs>`
    + `<circle class="track" cx="${c}" cy="${c}" r="${r}" fill="none" stroke-width="${swWidth}"/>`
    + `<circle class="prog${st.frac <= 0 ? ' empty' : ''}" data-ring="${id}" data-frac="${st.frac}" data-c="${C}" cx="${c}" cy="${c}" r="${r}" fill="none" stroke="url(#g-${id})" stroke-width="${swWidth}" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C}"/>`
    + `</svg><div class="ring-c round">${center}</div></div>`;
}

function say(st, side) {
  let b, s = '', cls = '';
  if (st.daily) {
    b = t(st.used ? 'daily.worn' : 'daily.fresh');
    s = st.used ? t('daily.wornSub') : '';
  } else if (st.over) {
    b = t(side ? 'over.eye' : 'over');
    s = side ? '' : t('over.sub');
    cls = 'over';
  } else if (st.lastToday) {
    b = t('lastday');
    s = t('lastday.sub');
    cls = 'warn';
  } else {
    b = t('until', { d: fmtShort(st.last) });
    s = t('day.of', { u: Math.min(st.used, st.max), m: st.max });
    cls = st.tone === 'warn' ? 'warn' : '';
  }
  return `<p class="say ${cls}"><b>${b}</b>${s ? `<span>${s}</span>` : ''}</p>`;
}

/* ---------- views ---------- */
export function vWelcome() {
  const e = S.eyes.left;
  const td = today();
  const elapsed = e.type !== 'daily' && e.start < td ? diffDays(e.start, td) : 0;
  let alreadyRow = '';
  if (elapsed > 0) {
    const maxWorn = Math.min(elapsed, eyeMax(e));
    const curVal = ui.alreadyWorn == null ? Math.min(elapsed, Math.max(0, eyeMax(e) - 1)) : Math.min(ui.alreadyWorn, maxWorn);
    alreadyRow = `<label class="row"><span class="k">${t('w.alreadyWorn')}</span><input type="number" inputmode="numeric" min="0" max="${maxWorn}" data-field="alreadyWorn" value="${curVal}"></label>`;
  }
  return `<section class="welcome"><img src="icon-192.png" alt="" width="84" height="84"><h1>LENSY</h1><p class="lead">${t('w.lead')}</p>`
    + `<section class="group"><h2>${t('w.which')}</h2><div class="list"><div class="row stack">${typeSeg(e.type)}</div>${daysRow(e)}${openedRow(e)}${alreadyRow}`
    + `<label class="row"><span class="k">${t('f.brand')}</span><input type="text" autocomplete="off" data-field="brand" value="${esc(e.brand)}" placeholder="Acuvue Oasys" maxlength="120"></label></div>`
    + (elapsed > 0 ? `<p class="note">${t('w.alreadyWorn.note')}</p>` : '')
    + `</section>`
    + `<button class="btn primary" data-act="start">${t('w.start')}</button>`
    + (sb ? `<button class="link" data-act="auth">${t('w.have')}</button>` : '')
    + `<p class="foot"><a href="privacy.html">${t('privacy')}</a></p></section>`;
}

function timerCard() {
  if (!S.timer || !S.timer.on) return '';
  const ms = activeTimerMs();
  if (ms == null) {
    return `<div class="timer-bar"><button class="timer-btn" data-act="timer-toggle">${CLOCK}<span>${t('timer.in')}</span></button></div>`;
  }
  const over = ms >= S.timer.maxHours * 3600000;
  const inDate = new Date(S.timer.inAt);
  const since = pad(inDate.getHours()) + ':' + pad(inDate.getMinutes());
  return `<div class="timer-bar active${over ? ' warn' : ''}">`
    + `<div class="timer-info"><strong class="round" id="timer-elapsed">${fmtDuration(ms)}</strong><span>${over ? t('timer.over', { h: S.timer.maxHours }) : t('timer.since', { t: since })}</span></div>`
    + `<button class="timer-stop" data-act="timer-toggle">${t('timer.out')}</button></div>`;
}

export function vToday() {
  const td = today(), logVal = S.log[td], worn = !!logVal, skipped = !worn && !!S.skipped[td];
  let h = updateBanner() + head(t('tab.today'), fmt(td, { weekday: 'long', day: 'numeric', month: 'long' }));
  const st = sides().map(stats);
  if (!S.dual) h += `<section class="card hero">${ring('left', st[0], true)}${say(st[0])}</section>`;
  else h += '<section class="card hero duo">' + ['left', 'right'].map((s, i) => `<div class="eye"><h2>${t('eye.' + s)}</h2>${ring(s, st[i], false)}${say(st[i], s)}</div>`).join('') + '</section>';

  const logBtn = worn
    ? `<button class="btn done" data-act="day" data-date="${td}" aria-pressed="true">${CHECK}${t('logged')}</button>`
    : skipped
      ? `<button class="btn plain" data-act="day" data-date="${td}" aria-pressed="false">${t('glasses.done')}</button>`
      : `<button class="btn primary" data-act="day" data-date="${td}" aria-pressed="false">${t('log')}</button>`;

  const overSides = sides().filter((s, i) => st[i].over);
  if (overSides.length) {
    overSides.forEach(s => { h += `<button class="btn primary" data-act="newpair" data-side="${s}">${S.dual ? t('newlens.' + s) : t('newpair')}</button>`; });
    h += worn
      ? `<button class="btn done" data-act="day" data-date="${td}" aria-pressed="true">${CHECK}${t('logged')}</button>`
      : `<button class="link" data-act="day" data-date="${td}">${t('log')}</button>`;
    if (S.dual) sides().forEach((s, i) => { if (!st[i].daily && !st[i].over) h += `<button class="link" data-act="newpair" data-side="${s}">${t('newlens.' + s)}</button>`; });
  } else {
    h += logBtn;
    if (worn) h += `<p class="hint">${t('undo')}</p>`;
    else if (skipped) h += `<p class="hint">${t('glasses.undo')}</p>`;
    else h += `<button class="link subtle" data-act="skip-today">${t('glasses')}</button>`;

    if (S.dual) {
      const lOn = isWornOn(td, 'left'), rOn = isWornOn(td, 'right');
      h += `<div class="eye-toggles" role="group" aria-label="${t('set.dual')}">`
        + `<button class="chip${lOn ? ' on' : ''}" data-act="day-eye" data-side="left" aria-pressed="${lOn}">${lOn ? CHECK : ''}${t('log.left')}</button>`
        + `<button class="chip${rOn ? ' on' : ''}" data-act="day-eye" data-side="right" aria-pressed="${rOn}">${rOn ? CHECK : ''}${t('log.right')}</button>`
        + `</div>`;
    }

    sides().forEach((s, i) => { if (!st[i].daily) h += `<button class="link" data-act="newpair" data-side="${s}">${S.dual ? t('newlens.' + s) : t('newpair')}</button>`; });
  }

  h += timerCard();

  let shop = '';
  sides().forEach((s, i) => {
    const low = stockLow(s);
    if (low) h += `<p class="stockline">${stockText(s)}</p>`;
    if (low || (S.eyes[s].stock == null && (st[i].over || st[i].tone === 'warn'))) shop += shopBlock(s);
  });
  if (shop) h += shop + `<p class="hint">${t('shop.ad')}</p>`;
  return h;
}

export function vCalendar() {
  const td = today(), now = new Date();
  if (!ui.month) ui.month = { y: now.getFullYear(), m: now.getMonth() };
  const y = ui.month.y, m = ui.month.m, first = new Date(y, m, 1);
  const isCurMonth = y === now.getFullYear() && m === now.getMonth();
  const offset = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate();
  const lasts = {}, notes = [];
  sides().forEach(s => {
    const st = stats(s), who = S.dual ? t('eye.' + s) + ': ' : '';
    if (st.daily) return;
    if (st.over) notes.push(`<p class="note warn">${who}${t('cal.due')}.</p>`);
    else if (st.last) {
      if (!lasts[st.last]) lasts[st.last] = [];
      lasts[st.last].push(s);
      notes.push(`<p class="note">${who}${t('cal.until', { d: fmt(st.last, { weekday: 'long', day: 'numeric', month: 'long' }) })}${S.count === 'worn' ? t('cal.ifdaily') : ''}.</p>`);
    }
  });
  let h = updateBanner() + head(t('tab.calendar'));
  h += `<section class="card cal"><div class="cal-nav"><h2>${new Intl.DateTimeFormat(locale(), { month: 'long', year: 'numeric' }).format(first)}</h2><div>`
    + (isCurMonth ? '' : `<button class="cal-today" data-act="today-month">${t('cal.today')}</button>`)
    + `<button data-act="month" data-val="-1" aria-label="${t('cal.prev')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14.5 5.5L8 12l6.5 6.5"/></svg></button>`
    + `<button data-act="month" data-val="1" aria-label="${t('cal.next')}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.5 5.5L16 12l-6.5 6.5"/></svg></button>`
    + '</div></div><div class="grid">';
  for (let i = 0; i < 7; i++) h += `<span class="wd" aria-hidden="true">${new Intl.DateTimeFormat(locale(), { weekday: 'narrow' }).format(new Date(2024, 0, 1 + i))}</span>`;
  for (let b = 0; b < offset; b++) h += '<span class="blank"></span>';
  let count = 0;
  for (let d = 1; d <= n; d++) {
    const ds = y + '-' + pad(m + 1) + '-' + pad(d), logV = S.log[ds], w = !!logV, fut = ds > td;
    const partial = S.dual && (logV === 'left' || logV === 'right');
    const lastSides = lasts[ds];
    if (w) count++;
    let badge = '';
    if (S.dual && lastSides) {
      const txt = lastSides.length === 2 ? t('eye.l') + t('eye.r') : t(lastSides[0] === 'left' ? 'eye.l' : 'eye.r');
      badge = `<em class="cal-badge" aria-hidden="true">${txt}</em>`;
    } else if (partial) {
      badge = `<em class="cal-badge eye-only" aria-hidden="true">${t(logV === 'left' ? 'eye.l' : 'eye.r')}</em>`;
    }
    const lastLabel = lastSides ? ', ' + t('cal.last') + (S.dual ? ' (' + lastSides.map(s => t('eye.' + s)).join(', ') + ')' : '') : '';
    h += `<button data-act="day" data-date="${ds}"${fut ? ' disabled' : ''} class="${w ? 'is-worn ' : ''}${partial ? 'is-partial ' : ''}${ds === td ? 'is-today ' : ''}${fut ? 'is-future ' : ''}${lastSides ? 'is-last' : ''}" aria-label="${fmt(ds, { day: 'numeric', month: 'long' })}${w ? ', ' + t('cal.worn') : ''}${lastLabel}"${fut ? '' : ` aria-pressed="${w}"`}><span class="dot">${d}${badge}</span></button>`;
  }
  h += `</div><div class="legend"><span><i class="a"></i>${t('cal.worn')}</span><span><i class="b"></i>${t('cal.last')}</span></div>`
    + `<p class="cal-hint">${t('cal.hint')}</p></section>`;
  if (notes.length) h += `<section class="group">${notes.join('')}</section>`;
  const avg = S.history.length ? Math.round(S.history.reduce((a, x) => a + x.worn, 0) / S.history.length) : null;
  h += '<section class="group"><div class="list">'
    + `<div class="row"><span class="k">${t('cal.month')}</span><span class="v">${nDays(count)}</span></div>`
    + `<div class="row"><span class="k">${t('cal.all')}</span><span class="v">${nDays(Object.keys(S.log).length)}</span></div>`
    + `<div class="row"><span class="k">${t('cal.streak')}</span><span class="v">${nDays(streak())}</span></div>`
    + (avg != null ? `<div class="row"><span class="k">${t('cal.history.avg')}</span><span class="v">${nDays(avg)}</span></div>` : '')
    + '</div></section>';
  if (S.history.length) {
    h += `<section class="group"><h2>${t('cal.history')}</h2><div class="list">`
      + S.history.slice(-5).reverse().map(x => {
        const who = x.side === 'left' || x.side === 'right' ? t('eye.' + x.side) + ' · ' : '';
        const span = fmt(x.start, { day: 'numeric', month: 'short' }) + ' – ' + fmt(x.end, { day: 'numeric', month: 'short' });
        return `<div class="row"><span class="k">${who}${span}</span><span class="v">${nDays(x.worn)}</span></div>`;
      }).join('') + '</div></section>';
  }
  const gLinks = googleLinks();
  h += `<section class="group"><div class="list"><button class="row action" data-act="ics"><span class="k">${t('cal.export')}</span></button>`
    + gLinks.map(g => `<a class="row action" href="${g.url}" target="_blank" rel="noopener noreferrer"><span class="k">${g.label}</span></a>`).join('')
    + '</div></section>';
  return h;
}

export function vLenses() {
  const side = S.dual ? ui.side : 'left', e = S.eyes[side];
  const dSide = S.dual ? ui.side : (S.dualDetails ? ui.detailSide : 'left'), de = S.eyes[dSide];
  const showMore = ui.moreDetails || hasExtraDetails(S.eyes.left) || hasExtraDetails(S.eyes.right);
  let h = updateBanner() + head(t('tab.lenses'));
  if (S.dual) h += seg('side', [['left', t('eye.left')], ['right', t('eye.right')]], side, 'top');
  h += `<section class="group"><h2>${t('lens.schedule')}</h2><div class="list"><div class="row stack">${typeSeg(e.type)}</div>${daysRow(e)}${openedRow(e)}`
    + `<div class="row"><span class="k">${t(e.type === 'daily' ? 'f.stock.daily' : S.dual ? 'f.stock.lens' : 'f.stock')}</span><span class="stepper">`
    + `<button data-act="stock" data-val="-1" aria-label="${t('stock.less')}"${e.stock == null ? ' disabled' : ''}>${MINUS}</button>`
    + `<input class="stepper-in round" type="number" inputmode="numeric" min="0" max="999" data-field="stock" aria-label="${t('stock.input')}" placeholder="–" value="${e.stock == null ? '' : e.stock}">`
    + `<button data-act="stock" data-val="1" aria-label="${t('stock.more')}">${PLUS}</button></span></div></div></section>`;

  h += `<section class="group"><h2>${t('lens.details')}</h2><div class="list">`;
  if (!S.dual) {
    h += `<div class="row"><span class="k">${t('lens.dualDetails')}</span>${sw('dualDetails', S.dualDetails, t('lens.dualDetails'))}</div>`;
    if (S.dualDetails) h += `<div class="row stack">${seg('detailSide', [['left', t('eye.left')], ['right', t('eye.right')]], ui.detailSide)}</div>`;
  }
  const baseFields = [['brand', 'Acuvue Oasys', 'text'], ['power', '−2.50', 'text']];
  const extraFields = [['cyl', '−0.75', 'text'], ['axis', '180°', 'numeric'], ['add', '+1.50', 'text']];
  const endFields = [['bc', '8.5', 'decimal'], ['dia', '14.0', 'decimal'], ['notes', t('ph.notes'), 'text']];
  const renderField = f => `<label class="row"><span class="k">${t('f.' + f[0])}</span><input type="text" inputmode="${f[2]}" autocomplete="off" data-field="${f[0]}" value="${esc(de[f[0]])}" placeholder="${esc(f[1])}" maxlength="120"></label>`;

  baseFields.forEach(f => { h += renderField(f); });
  if (showMore) {
    extraFields.forEach(f => { h += renderField(f); });
  } else {
    h += `<button class="row action" data-act="more-details"><span class="k">${t('lens.moreDetails')}</span><span class="v">+</span></button>`;
  }
  endFields.forEach(f => { h += renderField(f); });
  h += '</div></section>';

  // Prescription card button
  h += `<section class="group"><div class="list"><button class="row action" data-act="rx-card"><span class="k rx-k">${CARD_ICON}${t('rx.btn')}</span></button></div></section>`;

  const link = shopLink(dSide);
  if (link) h += `<section class="group"><div class="list"><a class="row action" href="${link}" target="_blank" rel="sponsored noopener noreferrer"><span class="k">${t('shop.order')}</span></a></div><p class="note">${t('shop.ad')}</p></section>`;
  return h;
}

export function vSettings() {
  let h = updateBanner() + head(t('tab.settings'));

  if (ui.installPrompt) {
    h += `<section class="group"><div class="list"><button class="row action" data-act="install"><span class="k">${t('set.install')}</span></button></div><p class="note">${t('set.install.note')}</p></section>`;
  } else if (isIosBrowser() && !S.iosTipDismissed) {
    h += `<div class="tip-card"><p>${t('ios.tip')}</p><button class="link subtle" data-act="dismiss-ios">${t('ios.dismiss')}</button></div>`;
  }

  h += `<section class="group"><h2>${t('set.account')}</h2>`;
  if (!sb) h += `<p class="note">${t('set.nocloud')}</p>`;
  else if (!user) h += `<div class="list"><button class="row action" data-act="auth"><span class="k">${t('set.signin')}</span></button></div><p class="note">${t('set.signin.note')}</p>`;
  else h += `<div class="list"><div class="row"><span class="k">${t('a.email')}</span><span class="v">${esc(user.email || '')}</span></div>`
    + `<button class="row action" data-act="signout"><span class="k">${t('set.signout')}</span></button></div>`
    + (ui.syncErr ? `<p class="note warn">${t('set.syncerr')}</p>` : '');
  h += '</section>';

  h += `<section class="group"><div class="list"><div class="row"><span class="k">${t('set.dual')}</span>${sw('dual', S.dual, t('set.dual'))}</div></div></section>`;
  h += `<section class="group"><h2>${t('set.count')}</h2><div class="list"><div class="row stack">${seg('count', [['worn', t('count.worn')], ['calendar', t('count.calendar')]], S.count)}</div></div><p class="note">${t('set.count.note')}</p></section>`;

  // Wear-time timer setting
  h += `<section class="group"><h2>${t('timer.setting')}</h2><div class="list"><div class="row"><span class="k">${t('timer.setting')}</span>${sw('timer-on', !!(S.timer && S.timer.on), t('timer.setting'))}</div>`;
  if (S.timer && S.timer.on) {
    h += `<label class="row"><span class="k">${t('timer.max')}</span><input type="number" inputmode="numeric" min="4" max="24" data-setting="timerMax" value="${S.timer.maxHours}"></label>`;
  }
  h += `</div><p class="note">${t('timer.note')}</p></section>`;

  h += `<section class="group"><h2>${t('set.reminder')}</h2><div class="list"><div class="row"><span class="k">${t('set.ask')}</span>${sw('notif', S.notif.on, t('set.reminder'))}</div>`;
  if (S.notif.on) h += `<label class="row"><span class="k">${t('set.time')}</span><input type="time" data-setting="time" value="${S.notif.time}"></label>`
    + `<button class="row action" data-act="test"><span class="k">${ui.sent ? t('set.sent') : t('set.test')}</span></button>`;
  h += `</div><p class="note${ui.msg ? ' warn' : ''}">${ui.msg ? t(ui.msg) : t(sb && user ? 'rem.cloud' : sb ? 'rem.local' : 'rem.cloud')}</p></section>`;

  const langOpts = [['auto', t('lang.auto') + ' (' + LANG_NAME[systemLang()] + ')']].concat(LANGS.map(l => [l, LANG_NAME[l]]));
  h += `<section class="group"><div class="list"><label class="row"><span class="k">${t('set.language')}</span><span class="pick"><select data-setting="lang">`
    + langOpts.map(o => `<option value="${o[0]}"${o[0] === S.lang ? ' selected' : ''}${o[0] === 'auto' ? '' : ` lang="${o[0]}"`}>${esc(o[1])}</option>`).join('')
    + `</select><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 10l4-4 4 4M8 14l4 4 4-4"/></svg></span></label></div></section>`;
  h += `<section class="group"><h2>${t('set.look')}</h2><div class="list"><div class="row stack">${seg('theme', [['auto', t('look.auto')], ['light', t('look.light')], ['dark', t('look.dark')]], S.theme)}</div></div></section>`;
  h += `<section class="group"><h2>${t('set.data')}</h2><div class="list">`
    + `<button class="row action" data-act="export"><span class="k">${t('set.export')}</span></button>`
    + `<button class="row action" data-act="import"><span class="k">${t('set.import')}</span></button></div>`
    + `<input type="file" id="imp-file" accept="application/json,.json" hidden>`
    + (ui.impMsg ? `<p class="note${ui.impErr ? ' warn' : ''}">${t(ui.impMsg)}</p>` : '') + '</section>';
  h += `<section class="group"><div class="list">${user ? `<button class="row danger" data-act="delete">${t('set.delete')}</button>` : `<button class="row danger" data-act="clear">${t('set.erase')}</button>`}</div></section>`;
  h += `<section class="group"><div class="list"><a class="row action" href="privacy.html"><span class="k">${t('set.privacy')}</span></a></div></section>`;
  const op = CFG.operator && typeof CFG.operator.name === 'string' ? CFG.operator.name.trim() : '';
  return h + `<p class="foot">LENSY 3.3${op ? ' \u00b7 ' + esc(op) : ''}<br>${t('foot.med')}<br>${t('foot')}</p>`;
}

export const VIEWS = { today: vToday, calendar: vCalendar, lenses: vLenses, settings: vSettings };

function rxCardHtml() {
  const split = S.dual || S.dualDetails;
  const fields = ['brand', 'power', 'cyl', 'axis', 'add', 'bc', 'dia', 'notes'];
  const l = S.eyes.left, r = S.eyes.right;
  const empty = eyeDetailsEmpty(l) && (!split || eyeDetailsEmpty(r));
  if (empty) {
    return `<h2 id="sh-t">${t('rx.title')}</h2><p>${t('rx.empty')}</p><button class="btn first plain" data-act="modal-close">${t('close')}</button>`;
  }
  const activeFields = fields.filter(k => (l[k] && l[k].trim()) || (split && r[k] && r[k].trim()));
  let table = '<div class="rx-card">';
  if (split) {
    table += `<div class="rx-head"><span></span><strong>${t('eye.left')}</strong><strong>${t('eye.right')}</strong></div>`;
    activeFields.forEach(k => {
      table += `<div class="rx-row"><span class="rx-k">${t('f.' + k)}</span><span class="rx-v">${esc(l[k] || '–')}</span><span class="rx-v">${esc(r[k] || '–')}</span></div>`;
    });
  } else {
    table += `<div class="rx-head single"><span>${t('rx.both')}</span></div>`;
    activeFields.forEach(k => {
      table += `<div class="rx-row single"><span class="rx-k">${t('f.' + k)}</span><span class="rx-v">${esc(l[k] || '–')}</span></div>`;
    });
  }
  table += '</div>';
  return `<h2 id="sh-t">${t('rx.title')}</h2>${table}<button class="btn first plain" data-act="modal-close">${t('close')}</button>`;
}

export function buildModalHtml(o) {
  let box = '';
  if (o.kind === 'confirm') {
    box = `<h2 id="sh-t">${o.title}</h2><p>${o.text}</p>`
      + `<button class="btn first ${o.destructive ? 'destructive' : 'primary'}" data-act="modal-ok">${o.ok}</button>`
      + `<button class="btn plain" data-act="modal-close">${t('cancel')}</button>`;
  } else if (o.kind === 'rx') {
    box = rxCardHtml();
  } else if (o.kind === 'auth') {
    const m = o.mode;
    box = `<h2 id="sh-t">${t(m === 'up' ? 'a.up' : m === 'reset' ? 'a.reset' : 'a.in')}</h2>`;
    if (m !== 'reset') {
      box += `<button class="btn first outline" data-act="oauth" data-val="google">${t('a.google')}</button>`;
      if (CFG.apple) box += `<button class="btn outline" data-act="oauth" data-val="apple">${t('a.apple')}</button>`;
      box += `<div class="or">${t('a.or')}</div>`;
    }
    box += '<form id="auth-form" novalidate>'
      + `<input class="field" id="a-email" type="email" inputmode="email" autocomplete="email" autocapitalize="none" spellcheck="false" maxlength="254" placeholder="${t('a.email')}" aria-label="${t('a.email')}" value="${esc(o.email || '')}">`
      + (m === 'reset' ? '' : `<input class="field" id="a-pass" type="password" autocomplete="${m === 'up' ? 'new-password' : 'current-password'}" maxlength="128" placeholder="${t(m === 'up' ? 'a.newpass' : 'a.pass')}" aria-label="${t('a.pass')}">`)
      + `<p class="msg" id="a-msg" role="status"></p>`
      + `<button class="btn primary" type="submit" id="a-go">${t(m === 'up' ? 'a.up' : m === 'reset' ? 'a.send' : 'a.in')}</button></form>`
      + '<div class="links">'
      + `<button class="link" data-act="auth-mode" data-val="${m === 'in' ? 'up' : 'in'}">${t(m === 'in' ? 'a.toUp' : 'a.toIn')}</button>`
      + (m === 'in' ? `<button class="link" data-act="auth-mode" data-val="reset">${t('a.forgot')}</button>` : `<a class="link" href="privacy.html" target="_blank" rel="noopener">${t('privacy')}</a>`) + '</div>';
  } else if (o.kind === 'consent') {
    box = `<h2 id="sh-t">${t('c.title')}</h2><p>${t('c.text')}</p><p><a href="privacy.html" target="_blank" rel="noopener">${t('privacy')}</a></p>`
      + `<button class="btn first primary" data-act="consent-yes">${t('c.ok')}</button><button class="btn plain" data-act="consent-no">${t('c.no')}</button>`;
  } else if (o.kind === 'newpass') {
    box = `<h2 id="sh-t">${t('a.setpass')}</h2><form id="pass-form" novalidate>`
      + `<input class="field" id="a-pass" type="password" autocomplete="new-password" maxlength="128" placeholder="${t('a.newpass')}" aria-label="${t('a.newpass')}">`
      + `<p class="msg" id="a-msg" role="status"></p><button class="btn primary" type="submit" id="a-go">${t('a.save')}</button></form>`;
  }
  return `<div class="scrim" data-act="modal-close"><div class="sheet" role="dialog" aria-modal="true" aria-labelledby="sh-t"><div class="box">${box}</div></div></div>`;
}
