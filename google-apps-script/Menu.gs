/**
 * Wren & Crumb: the menu.
 * The dishes live in the "Menu" tab of this Sheet and their photos in a Google Drive folder.
 * The website reads both when it is built (actions "menu" and "menuPhoto" below), so a change here goes live
 * after "Wren & Crumb > Publish menu to the website", which asks Netlify to rebuild the site.
 *
 * Menu tab, one row per dish:
 *   name, description, price (as shown, e.g. £4.50), category (one of WC_MENU_CATEGORIES), menu order (position in its
 *   category), photo (file name in the photos folder), favourite (a number puts the dish in "Favourites" on the home
 *   page, in that order), tag (a short label such as Vegan or Gluten-free, optional), active (FALSE hides the dish).
 */

var WC_MENU_TAB = 'Menu';
var WC_MENU_COLS = ['name', 'description', 'price', 'category', 'menu order', 'photo', 'favourite', 'tag', 'active'];
var WC_MENU_CATEGORIES = ['Cakes by the Slice', 'Traybakes & Tarts', 'Pastries & Morning Bakes', 'Breakfast & Brunch',
  'Savoury & Lunch', 'Coffee, Tea & Drinks', 'To Take Home'];
var WC_MENU_TAGS = ['Our signature', 'Vegan', 'Gluten-free', 'New', 'Seasonal'];
var WC_MENU_FOLDER = 'Wren & Crumb menu photos';
/* Where setupMenu() copies the starting photos from: the website's public repository, as plain files (the GitHub API
   refuses most requests from Google's servers because of its rate limit). */
var WC_MENU_PHOTO_SOURCE = 'https://raw.githubusercontent.com/viktor-tar/wren-and-crumb/main/public/images/dishes/';
var WC_MENU_MAX_PHOTO = 4 * 1024 * 1024;

/* The menu the tab starts with: name, description, price, category, menu order, photo, favourite, tag, active. */
var WC_MENU_SEED = [
  ["Victoria Sponge", "Raspberry jam, vanilla buttercream, a dusting of caster sugar.", "£4.50", "Cakes by the Slice", 1, "victoria-sponge.webp", 2, "", "TRUE"],
  ["Lemon Drizzle", "Sharp lemon syrup and a crackly sugar top.", "£3.95", "Cakes by the Slice", 2, "lemon-drizzle.webp", "", "", "TRUE"],
  ["Coffee & Walnut", "Espresso sponge, coffee buttercream, toasted walnuts.", "£4.50", "Cakes by the Slice", 3, "coffee-and-walnut.webp", "", "", "TRUE"],
  ["Carrot Cake", "Spiced sponge, cream cheese frosting, pecans.", "£4.75", "Cakes by the Slice", 4, "carrot-cake.webp", "", "", "TRUE"],
  ["Chocolate Fudge Cake", "Three layers and a dark chocolate ganache.", "£4.95", "Cakes by the Slice", 5, "chocolate-fudge-cake.webp", "", "", "TRUE"],
  ["Raspberry & Pistachio Layer Cake", "Pistachio sponge, raspberry jam and vanilla buttercream.", "£5.25", "Cakes by the Slice", 6, "raspberry-pistachio-cake.webp", 1, "Our signature", "TRUE"],
  ["Hummingbird Cake", "Pineapple, banana and cinnamon, cream cheese icing.", "£4.75", "Cakes by the Slice", 7, "hummingbird-cake.webp", "", "", "TRUE"],
  ["Basque Cheesecake", "Burnt on top, soft in the middle.", "£5.25", "Cakes by the Slice", 8, "basque-cheesecake.webp", "", "Gluten-free", "TRUE"],
  ["Yorkshire Parkin", "Oats, black treacle and ginger. A Yorkshire classic.", "£3.50", "Cakes by the Slice", 9, "yorkshire-parkin.webp", 5, "", "TRUE"],
  ["Millionaire's Shortbread", "Shortbread, salted caramel, dark chocolate.", "£3.50", "Traybakes & Tarts", 1, "millionaires-shortbread.webp", "", "", "TRUE"],
  ["Sea-Salted Brownie", "Dense and fudgy, flaked salt on top.", "£3.75", "Traybakes & Tarts", 2, "sea-salted-brownie.webp", 8, "Gluten-free", "TRUE"],
  ["Rocky Road", "Marshmallow, cherries and shortbread in chocolate.", "£3.50", "Traybakes & Tarts", 3, "rocky-road.webp", "", "", "TRUE"],
  ["Bakewell Slice", "Almond frangipane, cherry jam, flaked almonds.", "£3.75", "Traybakes & Tarts", 4, "bakewell-slice.webp", "", "", "TRUE"],
  ["Yorkshire Curd Tart", "Curd cheese, currants and nutmeg in sweet pastry.", "£3.95", "Traybakes & Tarts", 5, "yorkshire-curd-tart.webp", "", "", "TRUE"],
  ["Lemon Meringue Tart", "Sharp lemon curd under toasted meringue.", "£4.95", "Traybakes & Tarts", 6, "lemon-meringue-tart.webp", "", "", "TRUE"],
  ["Fruit Scone", "With strawberry jam and clotted cream.", "£4.95", "Traybakes & Tarts", 7, "fruit-scone-cream-tea.webp", 6, "", "TRUE"],
  ["Butter Croissant", "Laminated over two days.", "£3.20", "Pastries & Morning Bakes", 1, "butter-croissant.webp", "", "", "TRUE"],
  ["Pain au Chocolat", "Two batons of dark chocolate.", "£3.50", "Pastries & Morning Bakes", 2, "pain-au-chocolat.webp", "", "", "TRUE"],
  ["Almond Croissant", "Twice-baked with frangipane and flaked almonds.", "£4.00", "Pastries & Morning Bakes", 3, "almond-croissant.webp", 3, "", "TRUE"],
  ["Cardamom Bun", "Knotted, sticky and fragrant. Made without dairy or eggs.", "£3.75", "Pastries & Morning Bakes", 4, "cardamom-bun.webp", 4, "Vegan", "TRUE"],
  ["Raspberry Danish", "Vanilla custard and fresh raspberries.", "£3.75", "Pastries & Morning Bakes", 5, "raspberry-danish.webp", "", "", "TRUE"],
  ["Banana Bread", "A thick slice, toasted, with salted butter.", "£3.50", "Pastries & Morning Bakes", 6, "banana-bread.webp", "", "", "TRUE"],
  ["Sourdough & Jam", "Toasted, with butter and today's jam.", "£4.50", "Pastries & Morning Bakes", 7, "sourdough-and-jam.webp", "", "", "TRUE"],
  ["Eggs on Sourdough", "Poached or scrambled, with chives, on toasted sourdough.", "£8.50", "Breakfast & Brunch", 1, "eggs-on-sourdough.webp", "", "", "TRUE"],
  ["Buttermilk Pancakes", "A stack of three, berries, maple syrup, crème fraîche.", "£8.95", "Breakfast & Brunch", 2, "buttermilk-pancakes.webp", "", "", "TRUE"],
  ["Bacon Bap", "Dry-cured bacon in a soft floured bap, brown or red sauce.", "£6.50", "Breakfast & Brunch", 3, "bacon-bap.webp", "", "", "TRUE"],
  ["Mushrooms on Toast", "Garlic and thyme mushrooms on sourdough.", "£8.95", "Breakfast & Brunch", 4, "mushrooms-on-toast.webp", "", "", "TRUE"],
  ["Granola & Yoghurt", "House granola, Greek yoghurt, berry compote, honey.", "£6.50", "Breakfast & Brunch", 5, "granola-yoghurt.webp", "", "", "TRUE"],
  ["Sausage Roll", "Pork, sage and apple in our rough puff.", "£4.50", "Savoury & Lunch", 1, "sausage-roll.webp", 7, "", "TRUE"],
  ["Leek & Wensleydale Quiche", "With a dressed leaf salad.", "£8.95", "Savoury & Lunch", 2, "leek-wensleydale-quiche.webp", "", "", "TRUE"],
  ["Cheese & Chive Scone", "Warm, with salted butter.", "£3.75", "Savoury & Lunch", 3, "cheese-chive-scone.webp", "", "", "TRUE"],
  ["Ham & Mustard Croissant", "Baked ham, grain mustard, Gruyère.", "£7.25", "Savoury & Lunch", 4, "ham-mustard-croissant.webp", "", "", "TRUE"],
  ["Wensleydale & Chutney Toastie", "On sourdough, with apple chutney.", "£8.50", "Savoury & Lunch", 5, "wensleydale-toastie.webp", "", "", "TRUE"],
  ["Soup of the Day", "With a hunk of sourdough and butter.", "£7.50", "Savoury & Lunch", 6, "soup-of-the-day.webp", "", "", "TRUE"],
  ["Flat White", "Double shot, silky milk.", "£3.70", "Coffee, Tea & Drinks", 1, "flat-white.webp", "", "", "TRUE"],
  ["Latte", "Long and gentle.", "£3.90", "Coffee, Tea & Drinks", 2, "latte.webp", "", "", "TRUE"],
  ["Cappuccino", "Cocoa on top, if you like.", "£3.70", "Coffee, Tea & Drinks", 3, "cappuccino.webp", "", "", "TRUE"],
  ["Espresso", "Our house blend, short and sweet.", "£2.80", "Coffee, Tea & Drinks", 4, "espresso.webp", "", "", "TRUE"],
  ["Pot of Loose-Leaf Tea", "Breakfast, Earl Grey, Darjeeling or fresh mint.", "£3.30", "Coffee, Tea & Drinks", 5, "pot-of-tea.webp", "", "", "TRUE"],
  ["Chai Latte", "Spiced, with honey.", "£3.95", "Coffee, Tea & Drinks", 6, "chai-latte.webp", "", "", "TRUE"],
  ["Hot Chocolate", "Whipped cream and marshmallows.", "£4.20", "Coffee, Tea & Drinks", 7, "hot-chocolate.webp", "", "", "TRUE"],
  ["Iced Latte", "Over ice, all year round.", "£4.10", "Coffee, Tea & Drinks", 8, "iced-latte.webp", "", "", "TRUE"],
  ["Homemade Lemonade", "Pressed lemons, a little mint.", "£3.60", "Coffee, Tea & Drinks", 9, "homemade-lemonade.webp", "", "Vegan", "TRUE"],
  ["Sourdough Loaf", "Baked this morning, slow-fermented over two days.", "£5.50", "To Take Home", 1, "sourdough-loaf.webp", "", "", "TRUE"],
  ["Box of Six Pastries", "Croissants, pains au chocolat and buns, your choice.", "£19.50", "To Take Home", 2, "pastry-box.webp", "", "", "TRUE"],
  ["Brownie Box", "Six sea-salted brownies, tied with string.", "£20.00", "To Take Home", 3, "brownie-box.webp", "", "", "TRUE"]
];

/**
 * One-time setup (safe to run again): creates the Menu tab with the starting menu, the photos folder with the starting
 * photos, and the "menuBuildHook" setting. Never overwrites rows, photos or settings that are already there.
 */
function setupMenu() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  wcEnsureTab_(ss, WC_MENU_TAB, WC_MENU_COLS, WC_MENU_SEED);
  var settings = ss.getSheetByName(WC_TABS.settings);
  if (settings) {
    var keys = settings.getRange(1, 1, Math.max(1, settings.getLastRow()), 1).getDisplayValues().map(function (r) { return r[0]; });
    if (keys.indexOf('menuBuildHook') < 0)
      settings.appendRow(['menuBuildHook', '', 'Netlify build hook address: "Publish menu to the website" calls it']);
  }
  var folder = wcMenuFolder_(), have = {}, it = folder.getFiles(), added = 0, failed = [];
  while (it.hasNext()) {
    var f = it.next();
    if (f.getSize() > 0) have[f.getName()] = true;
    else f.setTrashed(true); // an empty copy from an interrupted run: fetch it again
  }
  WC_MENU_SEED.forEach(function (r) {
    var name = r[5];
    if (!name || have[name]) return;
    var blob = wcFetchPhoto_(name);
    if (!blob) { failed.push(name); return; }
    folder.createFile(blob.setName(name));
    have[name] = true; added++;
  });
  var msg = 'Menu tab ready. Photos added: ' + added + (failed.length ? '. Could not copy: ' + failed.join(', ') : '.');
  Logger.log(msg);
  return msg;
}

function wcPhotoType_(name) {
  return /\.avif$/i.test(name) ? 'image/avif' : /\.png$/i.test(name) ? 'image/png' : /\.webp$/i.test(name) ? 'image/webp' : 'image/jpeg';
}

/** Downloads a starter photo; null (and a log line saying why) if it can't. */
function wcFetchPhoto_(name) {
  try {
    var res = UrlFetchApp.fetch(WC_MENU_PHOTO_SOURCE + encodeURIComponent(name), { muteHttpExceptions: true });
    if (res.getResponseCode() !== 200) { Logger.log(name + ': HTTP ' + res.getResponseCode()); return null; }
    var blob = res.getBlob();
    if (!blob.getBytes().length) { Logger.log(name + ': empty file'); return null; }
    return blob.setContentType(wcPhotoType_(name)).setName(name);
  } catch (e) {
    Logger.log(name + ': ' + e.message);
    return null;
  }
}

/** The photos folder: remembered by id, so it can be renamed or moved in Drive. */
function wcMenuFolder_() {
  var props = PropertiesService.getScriptProperties(), id = props.getProperty('WC_MENU_FOLDER_ID');
  if (id) { try { return DriveApp.getFolderById(id); } catch (e) { /* deleted: make a new one */ } }
  var folder = DriveApp.createFolder(WC_MENU_FOLDER);
  props.setProperty('WC_MENU_FOLDER_ID', folder.getId());
  return folder;
}

function wcMenuPhotos_() {
  var photos = {}, it = wcMenuFolder_().getFiles();
  while (it.hasNext()) {
    var f = it.next();
    photos[f.getName()] = { id: f.getId(), name: f.getName(), type: f.getMimeType(), size: f.getSize(), updated: f.getLastUpdated().getTime() };
  }
  return photos;
}

/** Website build: every active dish with the photo's id, plus the cakes that can be ordered. */
function wcMenu_() {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(WC_MENU_TAB);
  if (!sh) throw wcErr_('not_ready', 'The Menu tab is not set up yet.');
  var photos = wcMenuPhotos_(), items = [];
  wcRows_(WC_MENU_TAB).forEach(function (r) {
    if (!r.name || (r.active && !wcTrue_(r.active))) return;
    items.push({
      row: r._row, name: r.name, description: r.description || '', price: r.price || '', category: r.category || '',
      menuOrder: wcInt_(r['menu order'], 0), photo: photos[r.photo] || null, photoName: r.photo || '',
      favourite: wcInt_(r.favourite, 0), tag: r.tag || ''
    });
  });
  var cfg = wcConfig_();
  return { categories: WC_MENU_CATEGORIES, items: items, cakes: cfg.cakes,
    sizes: WC_SIZES.map(function (s) { return { id: s.id, label: s.label, serves: s.serves }; }) };
}

/** Website build: one photo from the photos folder (and only from that folder), as base64. */
function wcMenuPhoto_(req) {
  var id = String(req.id || ''), file;
  try { file = DriveApp.getFileById(id); } catch (e) { throw wcErr_('not_found', 'No such photo.'); }
  var folderId = wcMenuFolder_().getId(), inFolder = false, parents = file.getParents();
  while (parents.hasNext()) if (parents.next().getId() === folderId) inFolder = true;
  if (!inFolder) throw wcErr_('not_found', 'No such photo.');
  if (file.getSize() > WC_MENU_MAX_PHOTO) throw wcErr_('too_big', 'Photo "' + file.getName() + '" is larger than 4 MB.');
  return { id: id, name: file.getName(), type: file.getMimeType(), data: Utilities.base64Encode(file.getBlob().getBytes()) };
}

/** Sheet menu: asks Netlify to rebuild the website with the menu as it is now. */
function publishMenu() {
  var ui = SpreadsheetApp.getUi(), hook = wcMenuHook_();
  if (!hook) {
    ui.alert('The Netlify build hook is missing. Add it to the Settings tab as "menuBuildHook".');
    return;
  }
  var res = UrlFetchApp.fetch(hook, { method: 'post', muteHttpExceptions: true });
  if (res.getResponseCode() >= 300) { ui.alert('Netlify did not accept the request (' + res.getResponseCode() + '). Try again in a minute.'); return; }
  PropertiesService.getScriptProperties().setProperty('WC_MENU_PUBLISHED', String(Date.now()));
  SpreadsheetApp.getActiveSpreadsheet().toast('The website is being rebuilt with the new menu. It is live in about a minute.', 'Menu published', 8);
}
