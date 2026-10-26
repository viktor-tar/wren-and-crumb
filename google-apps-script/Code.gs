/**
 * Wren & Crumb: cake orders backend.
 * Lives inside one Google Sheet (Extensions > Apps Script) and is published as a web app.
 * The website's order form and the staff page talk to it; every cake order is a row in the "Orders" tab.
 *
 * Tabs it creates on setup():  Orders, Cakes, Hours, Settings, Staff  (Menu.gs adds the Menu tab).
 * Cakes, Hours, Settings and Staff can be edited by hand at any time: changes apply within a minute.
 *
 * @OnlyCurrentDoc
 */

var WC_VERSION = '1.0.0';

var WC_TABS = { orders: 'Orders', cakes: 'Cakes', hours: 'Hours', settings: 'Settings', staff: 'Staff' };

var WC_ORDER_COLS = ['id', 'ref', 'created', 'date', 'time', 'cake', 'size', 'price', 'message', 'name', 'email',
  'phone', 'notes', 'status', 'source', 'updated', 'updatedBy'];

var WC_DEFAULT_SETTINGS = [
  ['cafeName', 'Wren & Crumb', 'Name used in emails'],
  ['cafeEmail', 'vikstarweb@gmail.com', 'New cake orders are emailed here'],
  ['portalUrl', 'https://wren-and-crumb.netlify.app/staff', 'Link to the staff page, used in emails to the café'],
  ['timezone', 'Europe/London', 'Time zone the café runs on'],
  ['noticeHours', '48', 'Hours of notice a cake order needs'],
  ['maxDaysAhead', '60', 'How far ahead a cake can be ordered, in days'],
  ['cakesPerDay', '12', 'Most cakes the kitchen takes for one collection day'],
  ['cakesPerSlot', '2', 'Most cakes collected in one time slot'],
  ['messageLength', '30', 'Longest message that can be piped on a cake'],
  ['sendCustomerEmails', 'TRUE', 'TRUE to email customers when an order is received, confirmed, ready, declined or cancelled'],
  ['notifyCafe', 'TRUE', 'TRUE to email the café about each new online order'],
  ['maxOrdersPerHour', '30', 'Most online orders accepted in one hour, a guard against spam']
];

/* day, opens, closes, closed. Collection slots run every hour on the half hour while the café is open. */
var WC_DEFAULT_HOURS = [
  ['Monday', '08:00', '17:00', 'FALSE'],
  ['Tuesday', '08:00', '17:00', 'FALSE'],
  ['Wednesday', '08:00', '17:00', 'FALSE'],
  ['Thursday', '08:00', '17:00', 'FALSE'],
  ['Friday', '08:00', '17:00', 'FALSE'],
  ['Saturday', '08:00', '17:30', 'FALSE'],
  ['Sunday', '09:00', '16:00', 'FALSE']
];

/* name, description, 6 inch price, 8 inch price, photo (file in the website's /images/cakes), active */
var WC_DEFAULT_CAKES = [
  ['Victoria Sponge', 'Two vanilla sponges, raspberry jam and vanilla buttercream.', '26', '36', 'whole-victoria-sponge.webp', 'TRUE'],
  ['Lemon Drizzle', 'Lemon sponge soaked in lemon syrup, with a crackly sugar glaze.', '24', '34', 'whole-lemon-drizzle.webp', 'TRUE'],
  ['Carrot Cake', 'Spiced carrot sponge, cream cheese frosting and pecans.', '30', '42', 'whole-carrot-cake.webp', 'TRUE'],
  ['Chocolate Fudge', 'Three chocolate sponges covered in dark chocolate ganache.', '32', '45', 'whole-chocolate-fudge.webp', 'TRUE'],
  ['Coffee & Walnut', 'Espresso sponge, coffee buttercream and walnuts.', '28', '40', 'whole-coffee-walnut.webp', 'TRUE'],
  ['Raspberry & Pistachio', 'Pistachio sponge, raspberry jam, vanilla buttercream and fresh raspberries.', '34', '48', 'whole-raspberry-pistachio.webp', 'TRUE']
];
var WC_SIZES = [
  { id: '6', label: '6 inch', serves: 'Serves 8 to 10', col: '6 inch' },
  { id: '8', label: '8 inch', serves: 'Serves 14 to 16', col: '8 inch' }
];

var WC_DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
var WC_MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/* Statuses. An order counts towards the day's capacity while it is pending, confirmed, ready or collected. */
var WC_COUNTS = { pending: true, confirmed: true, ready: true, collected: true };
var WC_MOVES = {
  pending: ['confirmed', 'declined', 'cancelled'],
  confirmed: ['ready', 'cancelled', 'pending'],
  ready: ['collected', 'noshow', 'confirmed'],
  collected: ['ready'],
  noshow: ['ready'],
  declined: ['pending'],
  cancelled: ['pending']
};

/* ------------------------------------------------------------------ */
/* Sheet menu and one-time setup                                       */
/* ------------------------------------------------------------------ */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Wren & Crumb')
    .addItem('Set up / repair tabs', 'setup')
    .addItem('Send a test email to the café', 'sendTestEmail')
    .addSeparator()
    .addItem('Publish menu to the website', 'publishMenu')
    .addItem('Set up / repair the menu tab and photos', 'setupMenu')
    .addToUi();
}

/** Creates any missing tab with its headings and starting values. Never overwrites what is already there. */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  wcEnsureTab_(ss, WC_TABS.orders, WC_ORDER_COLS, []);
  wcEnsureTab_(ss, WC_TABS.cakes, ['name', 'description', '6 inch', '8 inch', 'photo', 'active'], WC_DEFAULT_CAKES);
  wcEnsureTab_(ss, WC_TABS.hours, ['day', 'opens', 'closes', 'closed'], WC_DEFAULT_HOURS);
  wcEnsureTab_(ss, WC_TABS.settings, ['key', 'value', 'what it does'], WC_DEFAULT_SETTINGS);
  if (!ss.getSheetByName(WC_TABS.staff)) {
    wcEnsureTab_(ss, WC_TABS.staff, ['username', 'password', 'name', 'active'],
      [['staff', wcRandomWord_(10), 'Counter', 'TRUE']]);
  }
  wcSecret_();
  CacheService.getScriptCache().remove('wc_config');
  return 'Tabs are ready.';
}

function sendTestEmail() {
  var S = wcConfig_().settings;
  MailApp.sendEmail({
    to: S.cafeEmail, name: S.cafeName,
    subject: 'Test email from the ' + S.cafeName + ' order sheet',
    body: 'If you can read this, cake order emails will reach this address.'
  });
}

function wcEnsureTab_(ss, name, headers, rows) {
  var sh = ss.getSheetByName(name);
  if (sh) return sh;
  sh = ss.insertSheet(name);
  // plain text everywhere: dates, times, prices and phone numbers must stay exactly as written
  sh.getRange(1, 1, sh.getMaxRows(), Math.max(headers.length, sh.getMaxColumns())).setNumberFormat('@');
  sh.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
  sh.setFrozenRows(1);
  if (rows.length) {
    var text = rows.map(function (r) { return r.map(function (v) { return String(v); }); });
    sh.getRange(2, 1, text.length, headers.length).setValues(text);
  }
  return sh;
}

function wcRandomWord_(n) {
  var abc = 'abcdefghjkmnpqrstuvwxyz23456789', out = '';
  var seed = Utilities.getUuid().replace(/-/g, '') + Utilities.getUuid().replace(/-/g, '');
  for (var i = 0; i < n; i++) out += abc.charAt(parseInt(seed.substr(i * 2, 2), 16) % abc.length);
  return out;
}

/* ------------------------------------------------------------------ */
/* Web app entry points                                                */
/* ------------------------------------------------------------------ */

function doGet() {
  var ready = !!SpreadsheetApp.getActiveSpreadsheet().getSheetByName(WC_TABS.orders);
  return wcJson_({ ok: true, service: 'Wren & Crumb orders', version: WC_VERSION, ready: ready });
}

function doPost(e) {
  var out;
  try {
    var req = JSON.parse((e && e.postData && e.postData.contents) || '{}');
    out = wcRoute_(req);
    out.ok = true;
  } catch (err) {
    if (err && err.wc) out = { ok: false, error: { code: err.code, message: err.message } };
    else {
      console.error(err && err.stack ? err.stack : err);
      out = { ok: false, error: { code: 'server', message: 'Something went wrong on our side. Please try again.' } };
    }
  }
  return wcJson_(out);
}

function wcRoute_(req) {
  switch (String(req.action || '')) {
    case 'config': return wcPublicConfig_();
    case 'slots': return wcSlotsFor_(req);
    case 'order': return wcOrder_(req);
    case 'menu': return wcMenu_();
    case 'menuPhoto': return wcMenuPhoto_(req);
    case 'login': return wcLogin_(req);
    case 'day': return wcDay_(req, wcAuth_(req));
    case 'setStatus': return wcSetStatus_(req, wcAuth_(req));
    case 'create': return wcCreate_(req, wcAuth_(req));
    case 'update': return wcUpdate_(req, wcAuth_(req));
    case 'menuAdmin': return wcMenuAdmin_(req, wcAuth_(req));
    case 'menuSave': return wcMenuSave_(req, wcAuth_(req));
    case 'menuUpload': return wcMenuUpload_(req, wcAuth_(req));
    case 'menuPublish': return wcMenuPublish_(req, wcAuth_(req));
  }
  throw wcErr_('bad_request', 'Unknown request.');
}

function wcJson_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function wcErr_(code, message) {
  var e = new Error(message);
  e.wc = true; e.code = code;
  return e;
}

/* ------------------------------------------------------------------ */
/* Reading the sheet                                                   */
/* ------------------------------------------------------------------ */

function wcSheet_(name) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
  if (!sh) throw wcErr_('not_ready', 'The order sheet is not set up yet.');
  return sh;
}

/** Rows of a tab as objects keyed by the heading row. Values are read as shown in the sheet (text). */
function wcRows_(name) {
  var values = wcSheet_(name).getDataRange().getDisplayValues();
  if (!values.length) return [];
  var head = values[0].map(function (h) { return String(h).trim(); });
  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r], o = { _row: r + 1 }, any = false;
    for (var c = 0; c < head.length; c++) {
      var v = String(row[c] == null ? '' : row[c]).trim();
      if (v.charAt(0) === "'") v = v.substr(1);
      if (head[c]) o[head[c]] = v;
      if (v) any = true;
    }
    if (any) out.push(o);
  }
  return out;
}

function wcTrue_(v) { return /^(true|yes|y|1)$/i.test(String(v).trim()); }
function wcInt_(v, fallback) { var n = parseInt(v, 10); return isNaN(n) ? fallback : n; }
function wcMoney_(v) { var n = parseFloat(String(v).replace(/[£,\s]/g, '')); return isNaN(n) ? 0 : Math.round(n * 100) / 100; }
function wcPounds_(n) { return '£' + (n % 1 ? n.toFixed(2) : String(n)); }

/** Cakes, hours and settings. Cached for a minute so every request does not re-read four tabs. */
function wcConfig_() {
  var cache = CacheService.getScriptCache(), hit = cache.get('wc_config');
  if (hit) { try { return JSON.parse(hit); } catch (e) { /* fall through and rebuild */ } }
  var settings = {};
  WC_DEFAULT_SETTINGS.forEach(function (d) { settings[d[0]] = d[1]; });
  wcRows_(WC_TABS.settings).forEach(function (r) { if (r.key && r.value !== '') settings[r.key] = r.value; });
  var S = {
    cafeName: settings.cafeName,
    cafeEmail: settings.cafeEmail,
    portalUrl: settings.portalUrl,
    timezone: settings.timezone || 'Europe/London',
    noticeHours: Math.max(0, wcInt_(settings.noticeHours, 48)),
    maxDaysAhead: Math.max(1, wcInt_(settings.maxDaysAhead, 60)),
    cakesPerDay: Math.max(1, wcInt_(settings.cakesPerDay, 12)),
    cakesPerSlot: Math.max(1, wcInt_(settings.cakesPerSlot, 2)),
    messageLength: Math.min(60, Math.max(0, wcInt_(settings.messageLength, 30))),
    sendCustomerEmails: wcTrue_(settings.sendCustomerEmails),
    notifyCafe: wcTrue_(settings.notifyCafe),
    maxOrdersPerHour: Math.max(1, wcInt_(settings.maxOrdersPerHour, 30))
  };
  var cakes = [];
  wcRows_(WC_TABS.cakes).forEach(function (r) {
    if (!r.name || (r.active && !wcTrue_(r.active))) return;
    var prices = {};
    WC_SIZES.forEach(function (s) { var p = wcMoney_(r[s.col]); if (p > 0) prices[s.id] = p; });
    if (!Object.keys(prices).length) return;
    cakes.push({ name: r.name, description: r.description || '', photo: r.photo || '', prices: prices });
  });
  var hours = {};
  wcRows_(WC_TABS.hours).forEach(function (r) {
    var d = -1, key = String(r.day || '').toLowerCase().substr(0, 3);
    for (var i = 0; i < 7; i++) if (WC_DAYS[i].toLowerCase().substr(0, 3) === key) d = i;
    if (d < 0) return;
    var opens = wcToMin_(r.opens), closes = wcToMin_(r.closes);
    hours[d] = { closed: wcTrue_(r.closed) || opens == null || closes == null || closes <= opens, opens: opens, closes: closes };
  });
  var cfg = { settings: S, cakes: cakes, hours: hours };
  try { cache.put('wc_config', JSON.stringify(cfg), 60); } catch (e) { /* too large to cache: fine */ }
  return cfg;
}

/* ------------------------------------------------------------------ */
/* Dates and times. Everything is handled as text in the café's own    */
/* time zone: dates "2026-10-31", times "10:30".                       */
/* ------------------------------------------------------------------ */

function wcToMin_(t) {
  var m = /^\s*(\d{1,2}):(\d{2})(?::\d{2})?\s*([ap])?/i.exec(String(t || ''));
  if (!m) return null;
  var h = +m[1], mm = +m[2];
  if (m[3]) { if (h < 1 || h > 12) return null; h = (h % 12) + (/p/i.test(m[3]) ? 12 : 0); }
  if (h > 23 || mm > 59) return null;
  return h * 60 + mm;
}
function wcPad_(n) { return (n < 10 ? '0' : '') + n; }
function wcFromMin_(m) { return wcPad_(Math.floor(m / 60)) + ':' + wcPad_(m % 60); }

/** "2026-10-31" or "31/10/2026" -> "2026-10-31", or null. */
function wcDate_(d) {
  var s = String(d || '').trim(), m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s), y, mo, da;
  if (m) { y = +m[1]; mo = +m[2]; da = +m[3]; }
  else if ((m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(s))) { y = +m[3]; mo = +m[2]; da = +m[1]; }
  else return null;
  var t = new Date(Date.UTC(y, mo - 1, da));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== da) return null;
  return y + '-' + wcPad_(mo) + '-' + wcPad_(da);
}
function wcDayNumber_(date) { var p = date.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / 86400000); }
function wcWeekday_(date) { var p = date.split('-'); return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay(); }
function wcNiceDate_(date) {
  var p = date.split('-');
  return WC_DAYS[wcWeekday_(date)] + ' ' + (+p[2]) + ' ' + WC_MONTHS[+p[1] - 1];
}
function wcNow_(S) {
  var s = Utilities.formatDate(new Date(), S.timezone, 'yyyy-MM-dd HH:mm');
  return { date: s.substr(0, 10), min: wcToMin_(s.substr(11)), stamp: s };
}
/** Minutes from the start of today to a date and time, so notice can be compared across days. */
function wcMinutesFromToday_(now, date, min) { return (wcDayNumber_(date) - wcDayNumber_(now.date)) * 1440 + min; }

/* ------------------------------------------------------------------ */
/* Orders and collection slots                                         */
/* ------------------------------------------------------------------ */

function wcOrders_() {
  var out = [];
  wcRows_(WC_TABS.orders).forEach(function (r) {
    if (!r.id) return;
    var date = wcDate_(r.date), start = wcToMin_(r.time);
    if (!date || start == null) return;
    out.push({
      _row: r._row, id: r.id, ref: r.ref, created: r.created, date: date, time: wcFromMin_(start), start: start,
      cake: r.cake, size: r.size, price: r.price, message: r.message, name: r.name, email: r.email, phone: r.phone,
      notes: r.notes, status: String(r.status || 'pending').toLowerCase(), source: r.source || 'web',
      updated: r.updated, updatedBy: r.updatedBy
    });
  });
  return out;
}

function wcPublicOrder_(o) {
  return {
    id: o.id, ref: o.ref, created: o.created, date: o.date, time: o.time, cake: o.cake, size: o.size, price: o.price,
    message: o.message, name: o.name, email: o.email, phone: o.phone, notes: o.notes, status: o.status,
    source: o.source, updated: o.updated, updatedBy: o.updatedBy
  };
}

/** Collection times for a day: every hour on the half hour from 30 minutes after opening to 30 minutes before closing. */
function wcSlotTimes_(h) {
  var out = [];
  if (!h || h.closed) return out;
  for (var t = h.opens + 30; t <= h.closes - 30; t += 60) out.push(t);
  return out;
}

/** Every collection time on a date, each marked free, full or late; plus whether the whole day is full. */
function wcSlots_(cfg, now, date, dayOrders, exceptId) {
  var S = cfg.settings, h = cfg.hours[wcWeekday_(date)];
  if (!h || h.closed) return null;
  var live = dayOrders.filter(function (o) { return o.id !== exceptId && WC_COUNTS[o.status]; });
  var dayFull = live.length >= S.cakesPerDay;
  var slots = wcSlotTimes_(h).map(function (t) {
    var state = 'free';
    if (wcMinutesFromToday_(now, date, t) < now.min + S.noticeHours * 60) state = 'late';
    else if (dayFull || live.filter(function (o) { return o.start === t; }).length >= S.cakesPerSlot) state = 'full';
    return { time: wcFromMin_(t), state: state };
  });
  return { slots: slots, dayFull: dayFull };
}

/** The first day with a free collection time, so the form can start there. */
function wcEarliest_(cfg, now, all) {
  for (var i = 0; i <= cfg.settings.maxDaysAhead; i++) {
    var date = wcAddDays_(now.date, i);
    var res = wcSlots_(cfg, now, date, all.filter(function (o) { return o.date === date; }), null);
    if (res && res.slots.some(function (s) { return s.state === 'free'; })) return date;
  }
  return '';
}
function wcAddDays_(date, n) {
  var p = date.split('-'), d = new Date(Date.UTC(+p[0], +p[1] - 1, +p[2] + n));
  return d.getUTCFullYear() + '-' + wcPad_(d.getUTCMonth() + 1) + '-' + wcPad_(d.getUTCDate());
}

function wcPublicConfig_() {
  var cfg = wcConfig_(), S = cfg.settings, now = wcNow_(S), hours = [];
  for (var d = 0; d < 7; d++) {
    var h = cfg.hours[d];
    hours.push(!h || h.closed ? { closed: true } : { closed: false, opens: wcFromMin_(h.opens), closes: wcFromMin_(h.closes) });
  }
  return {
    name: S.cafeName, today: now.date, earliest: wcEarliest_(cfg, now, wcOrders_()), noticeHours: S.noticeHours,
    maxDaysAhead: S.maxDaysAhead, messageLength: S.messageLength, hours: hours,
    sizes: WC_SIZES.map(function (s) { return { id: s.id, label: s.label, serves: s.serves }; }),
    cakes: cfg.cakes
  };
}

function wcCheckDate_(req, cfg, now) {
  var date = wcDate_(req.date);
  if (!date) throw wcErr_('bad_date', 'Please choose a collection day.');
  var ahead = wcDayNumber_(date) - wcDayNumber_(now.date);
  if (ahead < 0) throw wcErr_('bad_date', 'That day has passed.');
  if (ahead > cfg.settings.maxDaysAhead) throw wcErr_('bad_date', 'We take cake orders up to ' + cfg.settings.maxDaysAhead + ' days ahead.');
  return date;
}

function wcSlotsFor_(req) {
  var cfg = wcConfig_(), now = wcNow_(cfg.settings), date = wcCheckDate_(req, cfg, now);
  var res = wcSlots_(cfg, now, date, wcOrders_().filter(function (o) { return o.date === date; }), null);
  return { date: date, closed: !res, dayFull: !!(res && res.dayFull), slots: res ? res.slots : [] };
}

/* ------------------------------------------------------------------ */
/* Customer: order a cake                                              */
/* ------------------------------------------------------------------ */

function wcClean_(v, max) {
  return String(v == null ? '' : v).replace(/[\u0000-\u001f\u007f]+/g, ' ').replace(/\s+/g, ' ').trim().substr(0, max);
}
/** Text that starts like a formula would be run by the sheet: store it as plain text instead. */
function wcCell_(v) { var s = String(v == null ? '' : v); return /^[=+\-@]/.test(s) ? "'" + s : s; }

function wcContact_(req, needAll) {
  var name = wcClean_(req.name, 80), email = wcClean_(req.email, 120).toLowerCase(), phone = wcClean_(req.phone, 30);
  if (name.length < 2) throw wcErr_('bad_name', 'Please add your name.');
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) throw wcErr_('bad_email', 'That email address does not look right.');
  if (needAll && !email) throw wcErr_('bad_email', 'Please add your email so we can confirm your order.');
  if (phone && (!/^[+()\d\s.\-]+$/.test(phone) || phone.replace(/\D/g, '').length < 7)) throw wcErr_('bad_phone', 'That phone number does not look right.');
  if (needAll && !phone) throw wcErr_('bad_phone', 'Please add a phone number in case we need to reach you.');
  return { name: name, email: email, phone: phone, notes: wcClean_(req.notes, 500) };
}

/** The cake, size, price and message of an order, checked against the Cakes tab. */
function wcCakeFields_(req, cfg) {
  var name = String(req.cake || ''), cake = null;
  cfg.cakes.forEach(function (c) { if (c.name === name) cake = c; });
  if (!cake) throw wcErr_('bad_cake', 'Please choose a cake.');
  var size = String(req.size || '');
  if (!cake.prices[size]) throw wcErr_('bad_size', 'Please choose a size.');
  var message = wcClean_(req.message, 200);
  if (message.length > cfg.settings.messageLength)
    throw wcErr_('bad_message', 'The message can be up to ' + cfg.settings.messageLength + ' characters.');
  return { cake: cake.name, size: size + ' inch', price: wcPounds_(cake.prices[size]), message: message };
}

function wcOrder_(req) {
  if (wcClean_(req.website, 50)) return { ref: 'WC-0000', status: 'pending' }; // filled by bots only
  var cfg = wcConfig_(), S = cfg.settings, now = wcNow_(S), date = wcCheckDate_(req, cfg, now);
  var cake = wcCakeFields_(req, cfg), c = wcContact_(req, true), start = wcToMin_(req.time);
  if (start == null) throw wcErr_('bad_time', 'Please choose a collection time.');

  var cache = CacheService.getScriptCache(), key = 'wc_rate_' + c.email, count = wcInt_(cache.get(key), 0);
  if (count >= 5) throw wcErr_('slow_down', 'You have sent several orders in a short time. Please wait a little, or call us.');
  var hourKey = 'wc_hour_' + now.stamp.substr(0, 13), hour = wcInt_(cache.get(hourKey), 0);
  if (hour >= S.maxOrdersPerHour) throw wcErr_('slow_down', 'We are getting a lot of orders right now. Please try again a little later, or call us.');

  var lock = LockService.getScriptLock(), order;
  lock.waitLock(20000);
  try {
    var all = wcOrders_(), day = all.filter(function (o) { return o.date === date; });
    var res = wcSlots_(cfg, now, date, day, null);
    if (!res) throw wcErr_('closed', 'We are closed that day. Please choose another.');
    var slot = null;
    res.slots.forEach(function (s) { if (s.time === wcFromMin_(start)) slot = s; });
    if (!slot) throw wcErr_('bad_time', 'Please choose one of the collection times shown.');
    if (slot.state === 'late') throw wcErr_('too_soon', 'Cakes need ' + S.noticeHours + ' hours’ notice. Please choose a later time.');
    if (slot.state === 'full') throw wcErr_('slot_full', res.dayFull ? 'We are fully booked for cakes that day. Please choose another.' : 'That time has just filled up. Please choose another.');
    var twin = day.some(function (o) { return WC_COUNTS[o.status] && o.email === c.email && o.start === start && o.cake === cake.cake; });
    if (twin) throw wcErr_('duplicate', 'We already have this order. Check your email for it.');
    order = wcAppend_(all, {
      date: date, time: wcFromMin_(start), cake: cake.cake, size: cake.size, price: cake.price, message: cake.message,
      name: c.name, email: c.email, phone: c.phone, notes: c.notes, status: 'pending', source: 'web'
    }, now, 'customer');
  } finally { lock.releaseLock(); }
  cache.put(key, String(count + 1), 3600);
  cache.put(hourKey, String(hour + 1), 3600);

  var notified = wcMailCafe_(order, S), emailed = wcMailCustomer_(order, 'received', S);
  return { ref: order.ref, status: order.status, date: order.date, time: order.time, cake: order.cake, size: order.size,
    price: order.price, notified: notified, emailed: emailed };
}

function wcRef_(all) {
  var abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', used = {};
  all.forEach(function (o) { used[o.ref] = true; });
  for (var tries = 0; tries < 50; tries++) {
    var seed = Utilities.getUuid().replace(/-/g, ''), ref = 'WC-';
    for (var i = 0; i < 4; i++) ref += abc.charAt(parseInt(seed.substr(i * 2, 2), 16) % abc.length);
    if (!used[ref]) return ref;
  }
  return 'WC-' + Utilities.getUuid().substr(0, 6).toUpperCase();
}

function wcAppend_(all, o, now, who) {
  o.id = Utilities.getUuid();
  o.ref = wcRef_(all);
  o.created = now.stamp; o.updated = now.stamp; o.updatedBy = who;
  o.start = wcToMin_(o.time);
  var sh = wcSheet_(WC_TABS.orders);
  o._row = sh.getLastRow() + 1;
  if (o._row > sh.getMaxRows()) sh.insertRowsAfter(sh.getMaxRows(), 200);
  wcWriteRow_(sh, o);
  return o;
}

function wcSave_(o, now, who) {
  o.updated = now.stamp; o.updatedBy = who;
  wcWriteRow_(wcSheet_(WC_TABS.orders), o);
  return o;
}

/** One order = one row, always written as plain text so the sheet never reinterprets dates, times or numbers. */
function wcWriteRow_(sh, o) {
  sh.getRange(o._row, 1, 1, WC_ORDER_COLS.length).setNumberFormat('@')
    .setValues([WC_ORDER_COLS.map(function (k) { return wcCell_(o[k]); })]);
  SpreadsheetApp.flush();   // on the sheet before the lock is released, so the next request sees it
}

/* ------------------------------------------------------------------ */
/* Staff: sign in                                                      */
/* ------------------------------------------------------------------ */

function wcSecret_() {
  var props = PropertiesService.getScriptProperties(), s = props.getProperty('WC_SECRET');
  if (!s) { s = Utilities.getUuid() + Utilities.getUuid(); props.setProperty('WC_SECRET', s); }
  return s;
}
function wcSign_(payload) {
  return Utilities.base64EncodeWebSafe(Utilities.computeHmacSha256Signature(payload, wcSecret_()));
}

function wcLogin_(req) {
  var user = wcClean_(req.username, 60).toLowerCase(), pass = String(req.password == null ? '' : req.password);
  var cache = CacheService.getScriptCache(), key = 'wc_login_' + user, fails = wcInt_(cache.get(key), 0);
  if (fails >= 6) Utilities.sleep(3000);   // slows guessing down without letting a stranger lock staff out
  var match = null;
  wcRows_(WC_TABS.staff).forEach(function (r) {
    if (!match && pass && wcTrue_(r.active) && r.username && r.username.toLowerCase() === user && r.password && wcPasswordOk_(r.password, pass)) match = r;
  });
  if (!match || !user || !pass) {
    cache.put(key, String(fails + 1), 600);
    throw wcErr_('bad_login', 'That username or password is not right.');
  }
  cache.remove(key);
  if (!wcIsHash_(match.password)) wcStorePassword_(match._row, pass);
  var exp = Date.now() + 12 * 3600 * 1000;
  var payload = Utilities.base64EncodeWebSafe(JSON.stringify({ u: match.username, n: match.name || match.username, exp: exp }), Utilities.Charset.UTF_8);
  return { token: payload + '.' + wcSign_(payload), name: match.name || match.username, expires: exp };
}

/*
 * Staff passwords are kept in the Staff tab as a salted, repeated HMAC-SHA256 hash ("hash$rounds$salt$hash"), never
 * as the password itself. To add a person or reset a password, the owner types the new password into the cell as
 * plain text: it is accepted once and replaced by its hash at that person's next sign-in.
 */
var WC_HASH_ROUNDS = 200;

function wcIsHash_(stored) { return String(stored).indexOf('hash$') === 0; }

function wcHash_(password, salt, rounds) {
  var h = String(password);
  for (var i = 0; i < rounds; i++) h = Utilities.base64Encode(Utilities.computeHmacSha256Signature(h, salt, Utilities.Charset.UTF_8));
  return h;
}

function wcPasswordOk_(stored, given) {
  stored = String(stored);
  if (!wcIsHash_(stored)) return stored === given;
  var p = stored.split('$'), rounds = wcInt_(p[1], 0);
  return p.length === 4 && rounds > 0 && !!p[2] && wcHash_(given, p[2], rounds) === p[3];
}

/** Replaces a plain-text password in the Staff tab with its hash. Never stops a sign-in if the sheet can't be written. */
function wcStorePassword_(row, password) {
  try {
    var sh = wcSheet_(WC_TABS.staff), head = sh.getRange(1, 1, 1, sh.getLastColumn()).getDisplayValues()[0];
    var col = head.map(function (h) { return String(h).trim(); }).indexOf('password') + 1;
    if (!col) return;
    var salt = Utilities.getUuid().replace(/-/g, '');
    sh.getRange(row, col).setNumberFormat('@').setValue('hash$' + WC_HASH_ROUNDS + '$' + salt + '$' + wcHash_(password, salt, WC_HASH_ROUNDS));
  } catch (e) { console.warn('Could not hash the password in row ' + row + ': ' + e); }
}

function wcAuth_(req) {
  var parts = String(req.token || '').split('.');
  if (parts.length !== 2 || !parts[0] || wcSign_(parts[0]) !== parts[1]) throw wcErr_('auth', 'Please sign in again.');
  var data;
  try { data = JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(parts[0])).getDataAsString('UTF-8')); }
  catch (e) { throw wcErr_('auth', 'Please sign in again.'); }
  if (!data || !data.exp || data.exp < Date.now()) throw wcErr_('auth', 'Your session has ended. Please sign in again.');
  var still = wcRows_(WC_TABS.staff).some(function (r) { return wcTrue_(r.active) && r.username === data.u; });
  if (!still) throw wcErr_('auth', 'Please sign in again.');
  return { username: data.u, name: data.n };
}

/* ------------------------------------------------------------------ */
/* Staff: the orders of one day                                        */
/* ------------------------------------------------------------------ */

function wcSortOrders_(a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.start - b.start || (a.created < b.created ? -1 : 1); }

function wcDay_(req, who) {
  var cfg = wcConfig_(), S = cfg.settings, now = wcNow_(S), date = wcDate_(req.date) || now.date;
  var all = wcOrders_();
  var day = all.filter(function (o) { return o.date === date; }).sort(wcSortOrders_);
  var requests = all.filter(function (o) { return o.status === 'pending' && o.date >= now.date; }).sort(wcSortOrders_);
  var sum = { cakes: 0, pending: 0, confirmed: 0, ready: 0, collected: 0, noshow: 0, cancelled: 0, declined: 0, value: 0 };
  day.forEach(function (o) {
    if (sum[o.status] != null) sum[o.status]++;
    if (WC_COUNTS[o.status]) { sum.cakes++; sum.value += wcMoney_(o.price); }
  });
  var h = cfg.hours[wcWeekday_(date)];
  return {
    date: date, today: now.date, nowMin: now.min, staff: who.name,
    orders: day.map(wcPublicOrder_), requests: requests.map(wcPublicOrder_), summary: sum,
    hours: !h || h.closed ? { closed: true } : { closed: false, opens: wcFromMin_(h.opens), closes: wcFromMin_(h.closes) },
    slots: wcSlotTimes_(h).map(wcFromMin_),
    cakes: cfg.cakes, sizes: WC_SIZES.map(function (s) { return { id: s.id, label: s.label, serves: s.serves }; }),
    settings: { cakesPerDay: S.cakesPerDay, cakesPerSlot: S.cakesPerSlot, messageLength: S.messageLength, name: S.cafeName }
  };
}

function wcFind_(all, id) {
  for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
  throw wcErr_('not_found', 'That order no longer exists. Refresh the page.');
}

function wcSetStatus_(req, who) {
  var cfg = wcConfig_(), S = cfg.settings, now = wcNow_(S), to = String(req.status || '').toLowerCase();
  var lock = LockService.getScriptLock(), o, from;
  lock.waitLock(20000);
  try {
    var all = wcOrders_();
    o = wcFind_(all, String(req.id || ''));
    from = o.status;
    if (from === to) return { order: wcPublicOrder_(o) };
    if (!WC_MOVES[from] || WC_MOVES[from].indexOf(to) < 0) throw wcErr_('bad_move', 'A ' + from + ' order cannot be marked ' + to + '.');
    if (WC_COUNTS[to] && !WC_COUNTS[from]) {
      // coming back to life: it needs room on that day again
      var live = all.filter(function (x) { return x.id !== o.id && x.date === o.date && WC_COUNTS[x.status]; });
      if (live.length >= S.cakesPerDay) throw wcErr_('day_full', 'That day already has ' + S.cakesPerDay + ' cakes. Move the order to another day first.');
    }
    o.status = to;
    wcSave_(o, now, who.name);
  } finally { lock.releaseLock(); }
  if (req.notify !== false) {
    if (to === 'confirmed' && from === 'pending') wcMailCustomer_(o, 'confirmed', S);
    if (to === 'ready' && from === 'confirmed') wcMailCustomer_(o, 'ready', S);
    if (to === 'declined') wcMailCustomer_(o, 'declined', S);
    if (to === 'cancelled') wcMailCustomer_(o, 'cancelled', S);
  }
  return { order: wcPublicOrder_(o) };
}

/** The fields staff can set on an order. Staff may go over the slot limit (they decide), but not past a closed day. */
function wcStaffFields_(req, cfg) {
  var date = wcDate_(req.date), start = wcToMin_(req.time);
  if (!date) throw wcErr_('bad_date', 'Please choose a collection day.');
  if (start == null) throw wcErr_('bad_time', 'Please choose a collection time.');
  var h = cfg.hours[wcWeekday_(date)];
  if (!h || h.closed) throw wcErr_('closed', 'The café is closed that day.');
  if (start < h.opens || start > h.closes) throw wcErr_('bad_time', 'That time is outside opening hours (' + wcFromMin_(h.opens) + '–' + wcFromMin_(h.closes) + ').');
  var cake = wcCakeFields_(req, cfg), c = wcContact_(req, false);
  return { date: date, time: wcFromMin_(start), start: start, cake: cake.cake, size: cake.size, price: cake.price,
    message: cake.message, name: c.name, email: c.email, phone: c.phone, notes: c.notes };
}

/** An order taken by staff over the phone or at the counter: confirmed straight away. */
function wcCreate_(req, who) {
  var cfg = wcConfig_(), S = cfg.settings, now = wcNow_(S), f = wcStaffFields_(req, cfg);
  var lock = LockService.getScriptLock(), o;
  lock.waitLock(20000);
  try {
    var all = wcOrders_();
    f.status = 'confirmed'; f.source = req.source === 'counter' ? 'counter' : 'phone';
    o = wcAppend_(all, f, now, who.name);
  } finally { lock.releaseLock(); }
  if (o.email && req.notify !== false) wcMailCustomer_(o, 'confirmed', S);
  return { order: wcPublicOrder_(o) };
}

function wcUpdate_(req, who) {
  var cfg = wcConfig_(), now = wcNow_(cfg.settings), f = wcStaffFields_(req, cfg);
  var lock = LockService.getScriptLock(), o;
  lock.waitLock(20000);
  try {
    o = wcFind_(wcOrders_(), String(req.id || ''));
    ['date', 'time', 'start', 'cake', 'size', 'price', 'message', 'name', 'email', 'phone', 'notes'].forEach(function (k) { o[k] = f[k]; });
    wcSave_(o, now, who.name);
  } finally { lock.releaseLock(); }
  return { order: wcPublicOrder_(o) };
}

/* ------------------------------------------------------------------ */
/* Emails                                                              */
/* ------------------------------------------------------------------ */

function wcEsc_(s) {
  return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

function wcWhen_(o) { return wcNiceDate_(o.date) + ' at ' + o.time; }
function wcWhat_(o) { return o.size + ' ' + o.cake; }

function wcHtml_(S, title, lines, rows) {
  var table = rows.map(function (r) {
    return '<tr><td style="padding:6px 18px 6px 0;color:#5B6556;white-space:nowrap;vertical-align:top">' + wcEsc_(r[0]) +
      '</td><td style="padding:6px 0;color:#1E261D">' + wcEsc_(r[1]) + '</td></tr>';
  }).join('');
  return '<div style="background:#F3EFE4;padding:32px 16px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.5;color:#1E261D">' +
    '<div style="max-width:520px;margin:0 auto;background:#FBF8F0;border-radius:8px;padding:32px 30px;border-top:6px solid #2E3B2C">' +
    '<div style="font-family:Georgia,serif;font-size:15px;color:#2E3B2C">' + wcEsc_(S.cafeName) + '</div>' +
    '<h1 style="font-family:Georgia,serif;font-weight:400;font-size:28px;line-height:1.15;margin:14px 0 16px;color:#1E261D">' + wcEsc_(title) + '</h1>' +
    lines.map(function (l) { return '<p style="margin:0 0 14px">' + l + '</p>'; }).join('') +
    (table ? '<table style="border-collapse:collapse;margin:8px 0 6px;font-size:15px">' + table + '</table>' : '') +
    '<p style="margin:22px 0 0;font-size:14px;color:#5B6556">Fossgate, York YO1 9TA · 01632 960 571</p>' +
    '</div></div>';
}

function wcSend_(to, subject, text, html, S) {
  try {
    if (!to) return false;
    if (MailApp.getRemainingDailyQuota() < 1) { console.warn('Daily email limit reached: ' + subject); return false; }
    MailApp.sendEmail({ to: to, subject: subject, body: text, htmlBody: html, name: S.cafeName, replyTo: S.cafeEmail });
    return true;
  } catch (e) { console.error('Email failed: ' + (e && e.message)); return false; }
}

function wcRowsFor_(o) {
  return [['Cake', wcWhat_(o)], ['Message', o.message || 'None'], ['Collect', wcWhen_(o)], ['Price', o.price + ', paid when you collect'], ['Reference', o.ref]];
}

function wcMailCafe_(o, S) {
  if (!S.notifyCafe) return false;
  var rows = [['Cake', wcWhat_(o)], ['Message', o.message || 'None'], ['Collect', wcWhen_(o)], ['Price', o.price],
    ['Name', o.name], ['Phone', o.phone], ['Email', o.email], ['Notes', o.notes || 'None'], ['Reference', o.ref]];
  var subject = 'New cake order: ' + wcWhat_(o) + ', ' + wcWhen_(o) + ' (' + o.name + ')';
  var text = subject + '\n\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') +
    '\n\nConfirm or decline it on the staff page: ' + S.portalUrl;
  var html = wcHtml_(S, 'New cake order', ['A customer has ordered a cake. It is waiting for you to confirm or decline it.',
    '<a href="' + wcEsc_(S.portalUrl) + '" style="color:#A63650">Open the staff page</a>'], rows);
  return wcSend_(S.cafeEmail, subject, text, html, S);
}

function wcMailCustomer_(o, kind, S) {
  if (!S.sendCustomerEmails || !o.email) return false;
  // only letters go into the greeting: a name field must not be able to put a link into our email
  var first = wcEsc_(String(o.name).split(' ')[0].replace(/[^A-Za-zÀ-ɏ'\-]/g, '').substr(0, 30) || 'there');
  var when = wcWhen_(o), subject, title, lines;
  if (kind === 'received') {
    subject = 'Thank you for your cake order for ' + when;
    title = 'Your order is with us';
    lines = ['Hello ' + first + ',', 'Thank you for choosing Wren & Crumb. Our bakers are looking over the cake diary and will send your confirmation shortly, usually within a few hours.'];
  } else if (kind === 'confirmed') {
    subject = 'Your cake is confirmed: ' + when;
    title = 'Your cake is confirmed';
    lines = ['Hello ' + first + ',', 'Wonderful news: your cake is in our diary. Simply call in at our counter on Fossgate at your collection time, and it will be beautifully boxed and waiting for you. Should your plans change, just reply to this email.'];
  } else if (kind === 'ready') {
    subject = 'Your cake is ready and waiting';
    title = 'Your cake is ready';
    lines = ['Hello ' + first + ',', 'Your cake is boxed and waiting for you at the counter. We look forward to seeing you at ' + o.time + '.'];
  } else if (kind === 'declined') {
    subject = 'About your cake order for ' + when;
    title = 'We’re so sorry';
    lines = ['Hello ' + first + ',', 'Unfortunately our cake diary is already full for that day, so we’re unable to take this order. We’d love to bake for you on another date: simply choose a new day on our website, or reply to this email and we’ll gladly help.'];
  } else {
    subject = 'Your cake order for ' + when + ' has been cancelled';
    title = 'Your order has been cancelled';
    lines = ['Hello ' + first + ',', 'Your cake order has now been cancelled. If this comes as a surprise, simply reply to this email and we’ll gladly put things right.'];
  }
  var rows = wcRowsFor_(o);
  var text = lines.join('\n\n').replace(/<[^>]+>/g, '') + '\n\n' + rows.map(function (r) { return r[0] + ': ' + r[1]; }).join('\n') + '\n\n' + S.cafeName + ', Fossgate, York';
  return wcSend_(o.email, subject, text, wcHtml_(S, title, lines, rows), S);
}
