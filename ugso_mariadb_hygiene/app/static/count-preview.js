/* One explicit read-only Recorder count. No write options or automatic retries. */
(() => {
  'use strict';
  document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('#countPreviewForm');
    if (!form) return;
    const panel = document.querySelector('#countPreview');
    const name = document.querySelector('#countStatistic');
    const cutoff = document.querySelector('#countCutoff');
    const button = document.querySelector('#countPreviewSubmit');
    const status = document.querySelector('#countPreviewStatus');
    const result = document.querySelector('#countPreviewResult');
    let busy = false, suggestionsLoaded = false, lastResult = null;
    const clear = () => { lastResult = null; result.hidden = true; status.textContent = ''; };
    name.addEventListener('input', clear);
    cutoff.addEventListener('input', clear);
    const render = () => {
      if (!lastResult) return;
      const locale = document.documentElement.lang || 'de';
      document.querySelector('#countResultName').textContent = lastResult.name;
      document.querySelector('#countResultCutoff').textContent = new Date(lastResult.vor_ts * 1000).toLocaleString(locale);
      document.querySelector('#countResultRows').textContent = new Intl.NumberFormat(locale).format(lastResult.ergebnis.vorher);
      document.querySelector('#countResultDeleted').textContent = '0';
    };
    new MutationObserver(render).observe(document.documentElement, { attributes:true, attributeFilter:['lang'] });
    panel.addEventListener('toggle', async () => {
      if (!panel.open || suggestionsLoaded) return;
      suggestionsLoaded = true;
      try {
        const response = await fetch('api/entitaet_liste');
        if (!response.ok) throw new Error('suggestions');
        const data = await response.json();
        const list = document.querySelector('#countStatistics');
        for (const id of new Set((data.e || []).map(row => row[0]).filter(id => typeof id === 'string'))) {
          const option = document.createElement('option'); option.value = id; list.append(option);
        }
      } catch {
        suggestionsLoaded = false;
        status.textContent = 'Vorschläge nicht verfügbar. Die Statistik-ID kann direkt eingegeben werden.';
      }
    });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (busy) return;
      clear();
      const timestamp = new Date(cutoff.value).getTime() / 1000;
      const statistic = name.value.trim();
      if (!statistic || /[*?\x00\r\n]/.test(statistic) || !cutoff.value || !Number.isFinite(timestamp) || timestamp <= 0 || timestamp > Date.now()/1000) {
        status.textContent = 'Bitte eine vollständige Statistik-ID und eine vergangene Zeitgrenze eingeben.';
        return;
      }
      busy = true; button.disabled = true; name.disabled = true; cutoff.disabled = true;
      status.textContent = 'Zählvorschau läuft …';
      try {
        const response = await fetch('api/loeschen/zaehlvorschau', {
          method:'POST', headers:{'Content-Type':'application/json'},
          body:JSON.stringify({name:statistic, vor_ts:timestamp})
        });
        const data = await response.json();
        if (!response.ok) {
          status.textContent = typeof data.fehler === 'string' ? data.fehler : 'Zählvorschau nicht verfügbar.';
          return;
        }
        if (data.nur_zaehlen !== true || data.tabelle !== 'statistics_short_term' || data.name !== statistic || data.vor_ts !== timestamp ||
            data.ergebnis?.geloescht !== 0 || !Number.isSafeInteger(data.ergebnis?.vorher) || data.ergebnis.vorher < 0 ||
            data.ergebnis.rest !== data.ergebnis.vorher) throw new Error('invalid preview');
        lastResult = data; render(); result.hidden = false;
        status.textContent = 'Zählvorschau abgeschlossen. Es wurde nichts gelöscht.';
      } catch {
        status.textContent = 'Zählvorschau fehlgeschlagen. Keine automatische Wiederholung.';
      } finally {
        busy = false; button.disabled = false; name.disabled = false; cutoff.disabled = false;
      }
    });
  });
})();
