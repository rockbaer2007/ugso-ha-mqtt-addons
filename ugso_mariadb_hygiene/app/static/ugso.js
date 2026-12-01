/* Local-only translations: no translation provider is contacted at runtime. */
(() => {
  'use strict';
  const saved = (k, d) => { try { return localStorage.getItem(`ugso-db-${k}`) || d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(`ugso-db-${k}`, v); } catch { /* optional */ } };
  let locale = ['de', 'en', 'fr'].includes(saved('locale', 'de')) ? saved('locale', 'de') : 'de';
  let dictionary = {}, fragments = [], queued = false, cache = new Map();
  const originals = new WeakMap();
  const attributes = new WeakMap();
  const normalized = s => s.replace(/\s+/g, ' ').trim();
  const translate = text => {
    if (locale === 'de' || !text.trim()) return text;
    const key = normalized(text);
    const padded = value => text.match(/^\s*/)[0] + value + text.match(/\s*$/)[0];
    if (cache.has(key)) return padded(cache.get(key));
    let result = dictionary[key];
    if (!result) {
      // Only match source text. Inserted translations must never be translated again.
      let parts = [{ text: key, translated: false }];
      for (const [source, target] of fragments) {
        parts = parts.flatMap(part => {
          if (part.translated || !part.text.includes(source)) return [part];
          const pieces = part.text.split(source), output = [];
          pieces.forEach((text, index) => {
            if (index) output.push({ text: target, translated: true });
            if (text) output.push({ text, translated: false });
          });
          return output;
        });
      }
      result = parts.map(part => part.text).join('');
    }
    if (cache.size > 10000) cache.clear();
    cache.set(key, result);
    return padded(result);
  };
  const notice = {
    unknown: 'Analysezugriffe sind ausschließlich lesend; Löschaufträge laufen über den HA-Recorder.',
    mariadb: 'MariaDB: Speichergrößen sind Schätzwerte. Analysezugriffe sind ausschließlich lesend; Löschaufträge laufen über den HA-Recorder.',
    sqlite: 'SQLite: Die Recorder-Datei wird nur lesend geöffnet. Löschaufträge laufen ausschließlich über den HA-Recorder.'
  };
  const analysis = {
    unknown: 'Der Datenbanktyp ist noch nicht bekannt. Analysen können den Recorder belasten. Attribute nur mit separater Freigabe. Keine feste CPU-Obergrenze.',
    mariadb: 'MariaDB: fünf Sekunden je SQL-Abfrage. Hauptanalyse mit automatischer Fortsetzung nach 30 Sekunden Entlastungspause je drei Minuten. Attribute nur mit separater Freigabe und eigenem Drei-Minuten-Limit. Keine feste CPU-Obergrenze.',
    sqlite: 'SQLite: Die Recorder-Datei wird nur lesend geöffnet. Die MariaDB-Abfragezeitlimits und -Pausen gelten hier nicht. Attribute nur mit separater Freigabe. Keine feste CPU-Obergrenze.'
  };
  const attribute = {
    unknown: 'Der Datenbanktyp ist noch nicht bekannt. Die schwere Attributanalyse kann den Recorder belasten. Starten?',
    mariadb: 'Liest höchstens 500 States je SQL-Block. Fertige Blöcke werden lokal gespeichert; kein automatischer Neustart nach Abbruch. Starten?',
    sqlite: 'SQLite: Liest die Attribute der Recorder-Datei. Die fortsetzbaren MariaDB-Seiten gelten hier nicht. Dies kann den Recorder belasten. Starten?'
  };
  let databaseType = 'unknown';
  function renderDatabaseNotice() {
    const element = document.querySelector('#databaseNotice');
    if (element) element.textContent = translate(notice[databaseType]);
  }
  window.UGSo = {
    t: translate, get locale() { return locale; },
    setDatabaseType(value) {
      databaseType = value === 'mariadb' || value === 'sqlite' ? value : 'unknown';
      renderDatabaseNotice();
    },
    analysisStartText: () => analysis[databaseType],
    attributeStartText: () => attribute[databaseType]
  };
  const skip = el => !el || !!el.closest('script,style,code,pre,textarea,[data-no-i18n],.mono,.entity-id');
  function paint() {
    queued = false;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) if (!skip(walker.currentNode.parentElement)) nodes.push(walker.currentNode);
    for (const node of nodes) {
      const previous = originals.get(node);
      const source = previous && node.data === previous.rendered ? previous.source : node.data;
      const rendered = translate(source);
      originals.set(node, { source, rendered });
      if (node.data !== rendered) node.data = rendered;
    }
    for (const el of document.querySelectorAll('[title],[aria-label],[placeholder]')) {
      if (skip(el)) continue;
      const record = attributes.get(el) || {};
      for (const name of ['title', 'aria-label', 'placeholder']) {
        if (!el.hasAttribute(name)) continue;
        const current = el.getAttribute(name), prev = record[name];
        const source = prev && prev.rendered === current ? prev.source : current;
        const rendered = translate(source);
        record[name] = { source, rendered };
        if (current !== rendered) el.setAttribute(name, rendered);
      }
      attributes.set(el, record);
    }
  }
  async function setLocale(value) {
    const requested = value;
    if (!['de', 'en', 'fr'].includes(requested)) return;
    const data = requested === 'de' ? {} : await fetch(`assets/i18n/${requested}.json`).then(r => {
      if (!r.ok) throw new Error('Translation bundle unavailable');
      return r.json();
    });
    locale = requested; dictionary = data;
    fragments = Object.entries(data).filter(([s, t]) => s !== t && s.length >= 5 && /[a-zA-Zäöüß]/.test(s))
      .sort((a, b) => b[0].length - a[0].length);
    cache = new Map();
    document.documentElement.lang = locale;
    save('locale', locale);
    document.querySelectorAll('[data-locale]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.locale === locale)));
    paint();
    renderDatabaseNotice();
  }
  function theme(value) {
    if (!['auto', 'light', 'dark'].includes(value)) value = 'auto';
    if (value === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = value;
    save('theme', value);
    document.querySelectorAll('[data-theme-choice]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.themeChoice === value)));
  }
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('#btnDatabaseTest')?.addEventListener('click', async () => {
      const status = document.querySelector('#dbTestStatus');
      status.textContent = translate('Verbindung wird geprüft …');
      try {
        const response = await fetch('api/database/test', { method:'POST', headers:{'Content-Type':'application/json'}, body:'{}' });
        const result = await response.json();
        status.textContent = result.ok ? `${result.backend} · ${translate('Verbindung erfolgreich')} · Schema ${result.schema}` : translate(result.fehler);
      } catch { status.textContent = translate('Datenbankverbindung fehlgeschlagen.'); }
    });
    theme(saved('theme', 'auto'));
    document.querySelectorAll('[data-locale]').forEach(b => b.addEventListener('click', () => {
      setLocale(b.dataset.locale).catch(() => { document.querySelector('#ugsoLocaleError').hidden = false; });
    }));
    document.querySelectorAll('[data-theme-choice]').forEach(b => b.addEventListener('click', () => theme(b.dataset.themeChoice)));
    setLocale(locale).catch(() => { document.querySelector('#ugsoLocaleError').hidden = false; });
    new MutationObserver(() => {
      if (!queued) { queued = true; requestAnimationFrame(paint); }
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title','aria-label','placeholder'] });
    for (const name of ['alert','confirm','prompt']) {
      const original = window[name].bind(window);
      window[name] = (message, ...args) => original(translate(String(message)), ...args);
    }
  });
})();
