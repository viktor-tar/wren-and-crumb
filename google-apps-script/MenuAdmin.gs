/**
 * Wren & Crumb: the menu, from the staff page.
 * Signed-in staff can list every dish (hidden ones too), edit or add a dish, give it a new photo and publish the menu.
 * Text is written to the "Menu" tab, photos go into the menu photos folder in Drive (see Menu.gs). Nothing here is
 * used by the order form, so the public website and its ordering are not affected.
 */

var WC_MENU_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/avif': '.avif' };

/** Every dish in sheet order, hidden ones included, with its photo (or null) and whether the menu has unpublished changes. */
function wcMenuAdmin_(req, who) {
  var photos = wcMenuPhotos_(), items = [];
  wcRows_(WC_MENU_TAB).forEach(function (r) {
    if (!r.name) return;
    items.push(wcMenuItem_(r, photos));
  });
  var props = PropertiesService.getScriptProperties();
  return {
    categories: WC_MENU_CATEGORIES, tags: WC_MENU_TAGS, items: items,
    edited: wcInt_(props.getProperty('WC_MENU_EDITED'), 0), published: wcInt_(props.getProperty('WC_MENU_PUBLISHED'), 0),
    canPublish: !!wcMenuHook_()
  };
}

function wcMenuItem_(r, photos) {
  return {
    row: r._row, name: r.name, description: r.description || '', price: r.price || '', category: r.category || '',
    menuOrder: wcInt_(r['menu order'], 0), favourite: wcInt_(r.favourite, 0), tag: r.tag || '',
    active: !r.active || wcTrue_(r.active), photoName: r.photo || '', photo: photos[r.photo] || null
  };
}

/** The checked fields of a dish, as they go into the sheet. */
function wcMenuFields_(req) {
  var name = wcClean_(req.name, 80), description = wcClean_(req.description, 300);
  var price = wcClean_(req.price, 20).replace(/\s+/g, '');
  if (!name) throw wcErr_('bad_name', 'Please give the dish a name.');
  var amount = /^£?(\d{1,4}(\.\d{1,2})?)$/.exec(price);
  if (!amount) throw wcErr_('bad_price', 'Please write the price like £4.50.');
  price = '£' + Number(amount[1]).toFixed(2);
  var category = String(req.category || '');
  if (WC_MENU_CATEGORIES.indexOf(category) < 0) throw wcErr_('bad_category', 'Please choose a menu section.');
  var tag = wcClean_(req.tag, 24);
  var favourite = wcInt_(req.favourite, 0);
  if (favourite < 0 || favourite > 99) throw wcErr_('bad_favourite', 'Please give the Favourites position (1 to 99).');
  var menuOrder = wcInt_(req.menuOrder, 0);
  if (menuOrder < 1 || menuOrder > 999) throw wcErr_('bad_order', 'Please give the position in its section (1 to 999).');
  return { name: name, description: description, price: price, category: category, 'menu order': menuOrder,
    favourite: favourite || '', tag: tag, active: req.active === false ? 'FALSE' : 'TRUE' };
}

/** The row a request means, checked against the name the page last saw so a reordered sheet can't edit the wrong dish. */
function wcMenuRow_(rows, req) {
  var row = wcInt_(req.row, 0), was = String(req.was || '');
  for (var i = 0; i < rows.length; i++) if (rows[i]._row === row && rows[i].name === was) return rows[i];
  throw wcErr_('changed', 'This dish was changed in the sheet meanwhile. The menu has been reloaded; please try again.');
}

function wcMenuTouched_() {
  PropertiesService.getScriptProperties().setProperty('WC_MENU_EDITED', String(Date.now()));
}

/** Saves a dish: an existing row when "row" is given, otherwise a new row at the end. Answers with the saved dish. */
function wcMenuSave_(req, who) {
  var f = wcMenuFields_(req), sh = wcSheet_(WC_MENU_TAB), lock = LockService.getScriptLock(), saved;
  lock.waitLock(20000);
  try {
    var rows = wcRows_(WC_MENU_TAB);
    var head = sh.getRange(1, 1, 1, WC_MENU_COLS.length).getDisplayValues()[0].map(function (h) { return String(h).trim(); });
    var target = req.row ? wcMenuRow_(rows, req) : null;
    rows.forEach(function (r) {
      if (r !== target && r.name && r.name.toLowerCase() === f.name.toLowerCase())
        throw wcErr_('duplicate', 'There is already a dish called "' + r.name + '".');
    });
    var rowNo = target ? target._row : Math.max(1, sh.getLastRow()) + 1;
    // the dish takes the asked place in its section and the section is numbered 1, 2, 3... again, so no two dishes
    // share a number (a dish that moved to another section also closes the gap it left)
    var order = wcMenuPlace_(rows, target, rowNo, 'category', f.category, 'menu order', f['menu order']);
    f['menu order'] = order[rowNo];
    // Favourites are one list across the whole menu, numbered 1, 2, 3... again in the same way
    var favs = wcMenuPlace_(rows, target, rowNo, '_fav', f.favourite ? 'yes' : '', 'favourite', f.favourite || 999);
    if (f.favourite) f.favourite = favs[rowNo];
    else delete favs[rowNo];
    var values = head.map(function (h) {
      if (h in f) return wcCell_(f[h]);
      if (h === 'photo') return target ? wcCell_(target.photo || '') : '';
      return target && h in target ? wcCell_(target[h]) : '';
    });
    sh.getRange(rowNo, 1, 1, head.length).setNumberFormat('@').setValues([values]);
    wcMenuColumn_(sh, head, 'menu order', order);
    wcMenuColumn_(sh, head, 'favourite', favs);
    wcMenuTouched_();
    saved = wcMenuItem_(wcRows_(WC_MENU_TAB).filter(function (r) { return r._row === rowNo; })[0], wcMenuPhotos_());
  } finally { lock.releaseLock(); }
  return { item: saved };
}

/**
 * New places (row -> number) after putting the dish at place "wanted" in its group (a menu section, or Favourites):
 * the group is numbered 1, 2, 3... again, and so is the group the dish left. An empty group places nothing.
 */
function wcMenuPlace_(rows, target, rowNo, groupKey, group, orderKey, wanted) {
  var groupOf = function (r) { return groupKey === '_fav' ? (wcInt_(r.favourite, 0) > 0 ? 'yes' : '') : r[groupKey]; };
  var byOrder = function (a, b) { return wcInt_(a[orderKey], 0) - wcInt_(b[orderKey], 0) || a._row - b._row; };
  var members = function (g) { return rows.filter(function (r) { return r !== target && r.name && groupOf(r) === g; }).sort(byOrder); };
  var order = {};
  if (group) {
    var list = members(group);
    list.splice(Math.max(0, Math.min(list.length, wanted - 1)), 0, { _row: rowNo });
    list.forEach(function (r, i) { order[r._row] = i + 1; });
  }
  if (target && groupOf(target) && groupOf(target) !== group)
    members(groupOf(target)).forEach(function (r, i) { order[r._row] = i + 1; });
  return order;
}

/** Writes new numbers (row -> number) into one column of the Menu tab, in a single write. */
function wcMenuColumn_(sh, head, name, numbers) {
  var col = head.indexOf(name) + 1, last = sh.getLastRow();
  if (!col || last < 2 || !Object.keys(numbers).length) return;
  var cells = sh.getRange(2, col, last - 1, 1).getDisplayValues();
  Object.keys(numbers).forEach(function (r) { if (r - 2 < cells.length) cells[r - 2][0] = String(numbers[r]); });
  sh.getRange(2, col, last - 1, 1).setNumberFormat('@').setValues(cells);
}

/** A new photo for a dish: saved into the photos folder under a fresh name, then written into the dish's row. */
function wcMenuUpload_(req, who) {
  var type = String(req.type || ''), ext = WC_MENU_TYPES[type];
  if (!ext) throw wcErr_('bad_type', 'Please use a JPG, PNG, WebP or AVIF photo.');
  var bytes;
  try { bytes = Utilities.base64Decode(String(req.data || '')); } catch (e) { throw wcErr_('bad_photo', 'That photo could not be read.'); }
  if (!bytes.length) throw wcErr_('bad_photo', 'That photo could not be read.');
  if (bytes.length > WC_MENU_MAX_PHOTO) throw wcErr_('too_big', 'That photo is larger than 4 MB. Please use a smaller one.');
  var sh = wcSheet_(WC_MENU_TAB), lock = LockService.getScriptLock(), saved;
  lock.waitLock(20000);
  try {
    var target = wcMenuRow_(wcRows_(WC_MENU_TAB), req);
    var col = sh.getRange(1, 1, 1, WC_MENU_COLS.length).getDisplayValues()[0].indexOf('photo') + 1;
    if (!col) throw wcErr_('not_ready', 'The Menu tab has no "photo" column.');
    var base = target.name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 50) || 'dish';
    var fileName = base + '-' + Date.now().toString(36) + ext;
    wcMenuFolder_().createFile(Utilities.newBlob(bytes, type, fileName));
    sh.getRange(target._row, col).setNumberFormat('@').setValue(fileName);
    wcMenuTouched_();
    saved = wcMenuItem_(wcRows_(WC_MENU_TAB).filter(function (r) { return r._row === target._row; })[0], wcMenuPhotos_());
  } finally { lock.releaseLock(); }
  return { item: saved };
}

function wcMenuHook_() {
  var hook = '';
  wcRows_(WC_TABS.settings).forEach(function (r) { if (r.key === 'menuBuildHook') hook = r.value; });
  return /^https:\/\/api\.netlify\.com\/build_hooks\/[A-Za-z0-9]+$/.test(hook) ? hook : '';
}

/**
 * Asks Netlify to rebuild the website with the menu as it is now. At most once a minute: a request inside that minute
 * is answered with "queued" and the number of seconds after which the page should ask again, so a change saved while
 * the site is being rebuilt still goes live in the next build.
 */
function wcMenuPublish_(req, who) {
  var hook = wcMenuHook_();
  if (!hook) throw wcErr_('no_hook', 'Publishing is not set up yet: the Settings tab needs "menuBuildHook".');
  var cache = CacheService.getScriptCache(), props = PropertiesService.getScriptProperties();
  var last = wcInt_(cache.get('wc_menu_publish'), 0), wait = 60000 - (Date.now() - last);
  if (last && wait > 0)
    return { published: wcInt_(props.getProperty('WC_MENU_PUBLISHED'), 0), queued: true, retryIn: Math.ceil(wait / 1000) };
  var res = UrlFetchApp.fetch(hook, { method: 'post', muteHttpExceptions: true });
  if (res.getResponseCode() >= 300) throw wcErr_('publish_failed', 'Netlify did not accept the request. Please try again in a minute.');
  var now = Date.now();
  cache.put('wc_menu_publish', String(now), 60);
  props.setProperty('WC_MENU_PUBLISHED', String(now));
  return { published: now, queued: false, retryIn: 0 };
}

/** Hand edits to the Menu or Cakes tab also count as changes waiting to be published. */
function onEdit(e) {
  try {
    var name = e && e.range && e.range.getSheet().getName();
    if (name === WC_MENU_TAB || name === WC_TABS.cakes) wcMenuTouched_();
  } catch (err) { /* never get in the way of typing */ }
}
