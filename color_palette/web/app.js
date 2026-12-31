export const VERSION = '0.1.0';
const STORAGE = 'ugso-color-palette.language';
const TEXT = {
  de: { hint: 'Rechtsklick auf eine Farbe · auf dem Tablet antippen oder gedrückt halten', search: 'Farbname oder HEX suchen', clear: 'Suche leeren', language: 'Sprache', count: 'Farben', empty: 'Keine passende Farbe gefunden.', hex: 'HEX kopieren', name: 'Name kopieren', copied: 'Kopiert', blocked: 'Der Browser hat das Kopieren blockiert. Den Wert markieren und manuell kopieren.', close: 'Schließen', menu: 'Farbaktionen', value: 'Wert zum Kopieren' },
  en: { hint: 'Right-click a color · tap or hold on a tablet', search: 'Search color name or HEX', clear: 'Clear search', language: 'Language', count: 'colors', empty: 'No matching color found.', hex: 'Copy HEX', name: 'Copy name', copied: 'Copied', blocked: 'The browser blocked copying. Select the value and copy it manually.', close: 'Close', menu: 'Color actions', value: 'Value to copy' },
  fr: { hint: 'Clic droit sur une couleur · toucher ou maintenir sur tablette', search: 'Rechercher un nom ou un code HEX', clear: 'Effacer la recherche', language: 'Langue', count: 'couleurs', empty: 'Aucune couleur correspondante.', hex: 'Copier le HEX', name: 'Copier le nom', copied: 'Copié', blocked: 'Le navigateur a bloqué la copie. Sélectionnez la valeur et copiez-la manuellement.', close: 'Fermer', menu: 'Actions de couleur', value: 'Valeur à copier' }
};

export function validatePalette(colors) {
  if (!Array.isArray(colors) || !colors.length) throw new Error('Empty palette');
  const seen = new Set();
  return colors.map(color => {
    if (typeof color?.name !== 'string' || !color.name.trim() || color.name.length > 80 || !/^#[0-9a-f]{6}$/i.test(color.hex)) throw new Error('Invalid color');
    const item = { name: color.name, hex: color.hex.toUpperCase() };
    const key = `${item.name}\0${item.hex}`;
    if (seen.has(key)) throw new Error('Duplicate color');
    seen.add(key);
    return item;
  });
}

export function matchingColors(colors, query) {
  const name = query.trim().toLowerCase();
  const hex = name.replace(/^#/, '');
  return colors.filter(color => color.name.toLowerCase().includes(name) || color.hex.slice(1).toLowerCase().includes(hex));
}

export function contrastInk(hex) {
  const values = hex.slice(1).match(/../g).map(value => {
    const channel = parseInt(value, 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  const luminance = values[0] * 0.2126 + values[1] * 0.7152 + values[2] * 0.0722;
  return (luminance + 0.05) / 0.055605 >= 1.05 / (luminance + 0.05) ? '#111111' : '#FFFFFF';
}

export async function copyText(text, doc) {
  const win = doc.defaultView;
  if (win.isSecureContext && win.navigator.clipboard?.writeText) {
    try { await win.navigator.clipboard.writeText(text); return; } catch { /* Ingress policy may deny the modern API. */ }
  }
  const previous = doc.activeElement;
  const field = doc.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.tabIndex = -1;
  field.setAttribute('aria-label', 'Copy');
  field.style.cssText = 'position:fixed;left:-9999px;top:0;';
  doc.body.append(field);
  let copied = false;
  try {
    field.focus({ preventScroll: true });
    field.select();
    field.setSelectionRange(0, text.length);
    copied = typeof doc.execCommand === 'function' && doc.execCommand('copy') === true;
  } catch { /* Present the manual selection rather than claim success. */ }
  finally { field.remove(); previous?.focus?.({ preventScroll: true }); }
  if (!copied) throw new Error('Clipboard unavailable');
}

export function mountPalette(root, input) {
  const colors = validatePalette(input);
  const doc = root.ownerDocument;
  const win = doc.defaultView;
  const abort = new win.AbortController();
  const listen = (element, type, fn) => element.addEventListener(type, fn, { signal: abort.signal });
  const node = (tag, className = '', text = '') => {
    const element = doc.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
  };
  const button = (className, text) => { const element = node('button', className, text); element.type = 'button'; return element; };
  let locale = (win.navigator.language || 'de').slice(0, 2);
  try { locale = win.localStorage.getItem(STORAGE) || locale; } catch { /* Private or restricted storage is optional. */ }
  if (!TEXT[locale]) locale = 'de';
  const t = () => TEXT[locale];
  let current = null, trigger = null, selected = null, longTimer = null, toastTimer = null, suppressTimer = null, suppressed = null;
  let touchStart = null, manualTrigger = null;

  root.replaceChildren();
  root.className = 'palette-app';
  const header = node('header', 'topbar');
  const brand = node('div', 'brand');
  brand.append(node('span', 'brand-mark', '●'), node('h1', '', 'Color Palette'));
  const language = node('select', 'language');
  for (const [value, label] of [['de', 'Deutsch'], ['en', 'English'], ['fr', 'Français']]) {
    const option = node('option', '', label); option.value = value; language.append(option);
  }
  language.value = locale;
  header.append(brand, language);
  const hint = node('p', 'hint');
  const tools = node('div', 'toolbar');
  const search = node('input', 'search'); search.type = 'search'; search.autocomplete = 'off'; search.spellcheck = false;
  const clear = button('secondary', '×');
  const count = node('span', 'count'); count.setAttribute('aria-live', 'polite');
  tools.append(search, clear, count);
  const grid = node('div', 'color-grid');
  const empty = node('p', 'empty'); empty.hidden = true;
  const footer = node('footer', '', `UGSo Software · ${VERSION}`);
  const status = node('div', 'toast'); status.setAttribute('role', 'status'); status.setAttribute('aria-atomic', 'true');
  const menu = node('div', 'context-menu'); menu.hidden = true; menu.setAttribute('role', 'menu');
  const menuTitle = node('p', 'menu-title');
  const hex = button('menu-item', ''); hex.dataset.copy = 'hex'; hex.setAttribute('role', 'menuitem');
  const name = button('menu-item', ''); name.dataset.copy = 'name'; name.setAttribute('role', 'menuitem');
  menu.append(menuTitle, hex, name);
  const manual = node('section', 'manual-overlay'); manual.hidden = true; manual.setAttribute('role', 'dialog'); manual.setAttribute('aria-modal', 'true'); manual.setAttribute('aria-labelledby', 'copy-error');
  const manualBox = node('div', 'manual-box');
  const manualText = node('p'); manualText.id = 'copy-error';
  const manualValue = node('input', 'manual-value'); manualValue.readOnly = true;
  const manualClose = button('secondary');
  manualBox.append(manualText, manualValue, manualClose); manual.append(manualBox);
  root.append(header, hint, tools, grid, empty, footer, status, menu, manual);

  function closeMenu(restore = false) {
    menu.hidden = true;
    selected?.classList.remove('is-open');
    selected?.setAttribute('aria-expanded', 'false');
    if (restore && trigger?.isConnected) trigger.focus({ preventScroll: true });
    current = null;
  }

  function setMenuLabels() {
    if (!current) return;
    menuTitle.textContent = current.name;
    menu.setAttribute('aria-label', `${t().menu}: ${current.name}`);
    hex.replaceChildren(node('span', '', t().hex), node('small', '', current.hex));
    name.replaceChildren(node('span', '', t().name), node('small', '', current.name));
  }

  function openMenu(color, x, y, tile) {
    closeMenu();
    current = color; trigger = tile; selected = tile;
    tile.classList.add('is-open');
    tile.setAttribute('aria-expanded', 'true');
    setMenuLabels();
    menu.hidden = false;
    const rect = menu.getBoundingClientRect();
    const width = Math.min(rect.width || 270, win.innerWidth - 16);
    const height = rect.height || 150;
    menu.style.left = `${Math.max(8, Math.min(x, win.innerWidth - width - 8))}px`;
    menu.style.top = `${Math.max(8, Math.min(y, win.innerHeight - height - 8))}px`;
    hex.focus({ preventScroll: true });
  }

  function render() {
    closeMenu();
    const found = matchingColors(colors, search.value);
    const fragment = doc.createDocumentFragment();
    for (const color of found) {
      const tile = button('swatch'); tile.dataset.name = color.name;
      tile.setAttribute('aria-haspopup', 'menu'); tile.setAttribute('aria-label', `${color.name}, ${color.hex}, ${t().menu}`);
      tile.setAttribute('aria-expanded', 'false');
      const preview = node('span', 'swatch-preview', 'Aa');
      preview.style.backgroundColor = color.hex; preview.style.color = contrastInk(color.hex); preview.setAttribute('aria-hidden', 'true');
      tile.append(preview, node('span', 'swatch-name', color.name), node('span', 'swatch-hex', color.hex));
      fragment.append(tile);
    }
    grid.replaceChildren(fragment);
    count.textContent = `${found.length} / ${colors.length} ${t().count}`;
    empty.hidden = found.length !== 0;
    clear.disabled = search.value.length === 0;
  }

  function localize() {
    doc.documentElement.lang = locale;
    language.setAttribute('aria-label', t().language);
    hint.textContent = t().hint;
    search.placeholder = t().search; search.setAttribute('aria-label', t().search);
    clear.setAttribute('aria-label', t().clear); clear.title = t().clear;
    empty.textContent = t().empty;
    manualText.textContent = t().blocked; manualClose.textContent = t().close;
    manualValue.setAttribute('aria-label', t().value);
    render();
  }

  async function copy(which) {
    if (!current) return;
    const value = current[which];
    const returnTo = trigger;
    closeMenu();
    try {
      await copyText(value, doc);
      status.textContent = `${t().copied}: ${value}`; status.classList.add('visible');
      win.clearTimeout(toastTimer);
      toastTimer = win.setTimeout(() => { status.classList.remove('visible'); status.textContent = ''; }, 3500);
      if (menu.hidden && manual.hidden && returnTo?.isConnected) returnTo.focus({ preventScroll: true });
    } catch {
      closeMenu();
      status.textContent = ''; status.classList.remove('visible');
      manualTrigger = returnTo; manualValue.value = value; manual.hidden = false;
      manualValue.focus(); manualValue.select();
    }
  }

  function closeManual() {
    manual.hidden = true;
    if (manualTrigger?.isConnected) manualTrigger.focus({ preventScroll: true });
    else search.focus();
  }

  function cancelTouch() { win.clearTimeout(longTimer); longTimer = null; touchStart = null; }
  const tileOf = event => event.target.closest?.('.swatch');
  const colorOf = tile => colors.find(color => color.name === tile.dataset.name && color.hex === tile.querySelector('.swatch-hex').textContent);
  listen(search, 'input', render);
  listen(clear, 'click', () => { search.value = ''; render(); search.focus(); });
  listen(language, 'change', () => {
    locale = TEXT[language.value] ? language.value : 'de';
    try { win.localStorage.setItem(STORAGE, locale); } catch { /* Continue without persistence. */ }
    localize();
  });
  listen(grid, 'contextmenu', event => {
    const tile = tileOf(event); if (!tile) return;
    event.preventDefault(); cancelTouch();
    const rect = tile.getBoundingClientRect();
    openMenu(colorOf(tile), event.clientX || rect.left, event.clientY || rect.bottom, tile);
  });
  listen(grid, 'click', event => {
    const tile = tileOf(event); if (!tile) return;
    if (suppressed === tile) { suppressed = null; event.preventDefault(); return; }
    const rect = tile.getBoundingClientRect();
    openMenu(colorOf(tile), rect.left, rect.bottom, tile);
  });
  listen(grid, 'keydown', event => {
    const tile = tileOf(event);
    if (tile && (event.key === 'ContextMenu' || (event.shiftKey && event.key === 'F10'))) {
      event.preventDefault(); const rect = tile.getBoundingClientRect(); openMenu(colorOf(tile), rect.left, rect.bottom, tile);
    }
  });
  listen(grid, 'pointerdown', event => {
    cancelTouch();
    suppressed = null; win.clearTimeout(suppressTimer);
    const tile = tileOf(event);
    if (!tile || !['touch', 'pen'].includes(event.pointerType)) return;
    touchStart = { x: event.clientX, y: event.clientY };
    longTimer = win.setTimeout(() => {
      suppressed = tile;
      win.clearTimeout(suppressTimer); suppressTimer = win.setTimeout(() => { suppressed = null; }, 1200);
      openMenu(colorOf(tile), event.clientX, event.clientY, tile);
      touchStart = null;
    }, 550);
  });
  listen(grid, 'pointermove', event => {
    if (touchStart && Math.hypot(event.clientX - touchStart.x, event.clientY - touchStart.y) > 10) cancelTouch();
  });
  for (const event of ['pointerup', 'pointercancel', 'pointerleave']) listen(grid, event, cancelTouch);
  listen(hex, 'click', () => copy('hex'));
  listen(name, 'click', () => copy('name'));
  listen(menu, 'keydown', event => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault(); (doc.activeElement === hex ? name : hex).focus();
    } else if (event.key === 'Tab') closeMenu();
  });
  listen(doc, 'pointerdown', event => { if (!menu.hidden && !menu.contains(event.target)) closeMenu(); });
  listen(doc, 'keydown', event => {
    if (event.key !== 'Escape') return;
    if (!manual.hidden) { event.preventDefault(); closeManual(); }
    else if (!menu.hidden) { event.preventDefault(); closeMenu(true); }
  });
  listen(manualClose, 'click', closeManual);
  listen(manual, 'keydown', event => {
    if (event.key === 'Tab') { event.preventDefault(); (doc.activeElement === manualValue ? manualClose : manualValue).focus(); }
  });
  for (const event of ['resize', 'blur', 'scroll']) listen(win, event, () => { cancelTouch(); closeMenu(); });
  listen(doc, 'visibilitychange', () => { if (doc.hidden) { cancelTouch(); closeMenu(); } });
  localize();
  return { destroy() { abort.abort(); cancelTouch(); win.clearTimeout(toastTimer); win.clearTimeout(suppressTimer); root.replaceChildren(); } };
}
