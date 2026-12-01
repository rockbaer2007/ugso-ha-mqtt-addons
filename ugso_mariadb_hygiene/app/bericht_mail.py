"""Statusbericht als fertige Mail (Betreff, Text, HTML) – Punkt 380 (0.6.3b3).

Die App setzt den Bericht komplett zusammen; die HA-Automation holt ihn über die Aktion ugso_mariadb_hygiene.bericht_erstellen ab
(Antwortfeld `mail`) und versendet ihn nur noch (smtp.send_message: title = mail.betreff, message = mail.text,
html = mail.html). Die App selbst sendet nichts ins Netz.

Reine Funktion ohne Datei- oder Netzzugriff: mail(b) bekommt das Ergebnis von bericht.baue und gibt ein Dict zurück. Sie nutzt nur
Inhalte aus b; bei details=zahlen enthält b keine Entity-IDs, also auch die Mail nicht. Alle Werte aus b werden für HTML
escaped. Wirft nie: Fehlt ein Wert, steht „–“; scheitert die Darstellung ganz, liefert sie einen kurzen Hinweistext.
Inline-CSS, weil Mailprogramme <style> oft ignorieren. Sprache: Deutsch (Internationalisierung später, Entscheidung Andreas 29.11.2026).
"""
import datetime
import html

import bericht

AMPEL_TEXT = {"gruen": "grün", "gelb": "gelb", "rot": "rot"}
AMPEL_FARBE = {"gruen": "#2e7d32", "gelb": "#f9a825", "rot": "#c62828"}
WERTUNG_FARBE = {"besser": "#2e7d32", "schlechter": "#c62828"}
GRUPPEN = (("abdeckung", "Abdeckung"), ("drift", "Drift"), ("wirkung", "Wirkung"))
REGELCHECK = (("rot", "#c62828", "Fehler oder Konflikt: Eine Regel wirkt ganz oder teilweise nicht, weil andere Regeln Vorrang haben."),
              ("gelb", "#f9a825", "Verdichtung möglich: doppelte Muster, zusammenlegbare Regeln, lange Listen statt Platzhalter."),
              ("grau", "#757575", "Hinweis: Eine Regel ist überflüssig oder wird meist von anderen Regeln überstimmt."),
              ("tot", "#ad1457", "Regeln mit Mustern, zu denen es keine Entität mehr gibt (gelöscht oder umbenannt)."))
PROGNOSE_TEXT = ("Die Prognose hängt stark vom Zeitraum ab: Sie zeigt, wie groß die Datenbank wird, wenn die aktiven Regeln so lange "
                 "wirken. Jede Entität zählt mit ihrer Vorhaltezeit, höchstens mit diesem Zeitraum; Daten mit langer oder unbegrenzter "
                 "Vorhaltezeit wachsen über den ganzen Zeitraum.")
ZUWACHS_TEXT = ("Zuwachs gemessen: neue Zeilen laut Zuwachs-Statistik. Erwartet: aus der Schreibrate der aktiven Entitäten geschätzt, "
                "liegt meist etwas höher.")

de, vz = bericht.de, bericht.vz


def _e(x):
    return html.escape(str(x), quote=True)


def _zeit(ts, fmt="%d.%m.%Y %H:%M"):
    try:
        return datetime.datetime.fromtimestamp(ts).strftime(fmt) if bericht._zahl_ok(ts) else "–"
    except (OverflowError, OSError, ValueError):
        return "–"


def _tage(t, nach=False):
    """1825 → „1825 Tage (≈ 5 Jahre)“ bzw. mit nach=True „nach 1825 Tagen (≈ 5 Jahren)“."""
    if not bericht._zahl_ok(t) or t <= 0:
        return "im Prognosezeitraum" if nach else "–"
    j = round(t / 365, 1)
    js = de(int(j) if j == int(j) else j)
    if nach:
        return f"nach {de(t)} Tagen (≈ {js} {'Jahr' if j == 1 else 'Jahren'})"
    return f"{de(t)} Tage (≈ {js} {'Jahr' if j == 1 else 'Jahre'})"


def _g(b, abschnitt, feld):
    return ((b.get(abschnitt) or {}) if isinstance(b, dict) else {}).get(feld)


def _wert(z, seite):
    """Anzeige eines Werts einer Vergleichszeile (seite = alt | neu)."""
    w = z.get(seite)
    if w is None:
        return "–"
    if z["schluessel"] == "eigene_regel":
        p = z.get(f"{seite}_pct")
        return f"{de(w)} ({de(p, 1)} %)" if bericht._zahl_ok(p) else de(w)
    n = 2 if z["einheit"] == "GB" else 1 if z["einheit"] == "MB" else None
    return f"{de(w, n)} {z['einheit']}".strip()


def _delta(z, v):
    if z["schluessel"] == "regeln_aktiv" and v.get("regeln_neu") is not None:
        return f"{v['regeln_neu']} neu, {v['regeln_entfernt']} entfernt"
    if z.get("delta") is None:
        return "–"
    n = 2 if z["einheit"] == "GB" else 1 if z["einheit"] == "MB" else None
    t = f"{vz(z['delta'], n)} {z['einheit']}".strip()
    if z["schluessel"] == "eigene_regel" and bericht._zahl_ok(z.get("delta_pp")):
        t += f" ({vz(z['delta_pp'], 1)} Pp)"
    elif bericht._zahl_ok(z.get("delta_pct")):
        t += f" ({vz(z['delta_pct'], 1)} %)"
    return t


def _zeilen_text(z):
    t = z["text"]
    if z["schluessel"] == "prognose_gb":
        t = f"Prognose {_tage(z.get('prognose_tage'), True)}" if z.get("prognose_tage") else "Prognose"
    return t


def _vergleich_kopf(b):
    v = b.get("vergleich") or {}
    if v.get("basis_zeit") is None:
        return None
    t = v.get("basis_tage")
    return f"{_zeit(v['basis_zeit'], '%d.%m.%Y')} ({t} {'Tag' if t == 1 else 'Tage'})" if t is not None else _zeit(v["basis_zeit"], "%d.%m.%Y")


def betreff(b, jetzt=None):
    erstellt = _g(b, "stand", "erstellt")
    datum = _zeit(erstellt if bericht._zahl_ok(erstellt) else jetzt, "%d.%m.%Y")
    return f"RS DB Hygiene – Statusbericht {datum}: Ampel {AMPEL_TEXT.get(b.get('ampel'), '–')}"


def _neu_seit(b):
    k = _vergleich_kopf(b)
    return f"Neu seit {k}" if k else "Neu seit Vergleichsstand"


def text(b):
    """Textfassung der Mail (für Mailprogramme ohne HTML)."""
    v = b.get("vergleich") or {}
    z = []
    a = z.append
    a("RS DB Hygiene – Statusbericht")
    k = _vergleich_kopf(b)
    a(f"Zeitraum {de(_g(b, 'stand', 'zeitraum_tage'))} Tage · Analyse {_zeit(_g(b, 'stand', 'analyse_zeit'))}"
      + (f" · Vergleichsstand {k}" if k else ""))
    a(f"Ampel: {AMPEL_TEXT.get(b.get('ampel'), '–')}")
    for g in b.get("ampel_gruende") or []:
        a(f"- {g}")
    if v.get("basis_zeit") is not None:
        if v.get("fazit"):
            a("")
            a(f"Was hat sich seit {_zeit(v['basis_zeit'], '%d.%m.')} verändert?")
            for s in v["fazit"]:
                a(f"- {s}")
        a("")
        a("Veränderung zum Vergleichsstand")
        if v.get("hinweis"):
            a(f"({v['hinweis']})")
        for r in v.get("zeilen") or []:
            if r["alt"] is None and r["neu"] is None:
                continue
            a(f"- {_zeilen_text(r)}: {_wert(r, 'alt')} → {_wert(r, 'neu')}: {_delta(r, v)}")
            if r["schluessel"] == "entitaeten" and v.get("neu") is not None:
                a(f"  neu {v['neu']}, weggefallen {v['weggefallen']}")
    a("")
    a("Abdeckung")
    a(f"- Aktive Entitäten: {de(_g(b, 'abdeckung', 'entitaeten'))}")
    a(f"- Mit eigener Regel: {de(_g(b, 'abdeckung', 'eigene_regel'))} ({de(_g(b, 'abdeckung', 'eigene_regel_pct'), 1)} %)")
    a(f"- Nur Standard: {de(_g(b, 'abdeckung', 'nur_standard'))}")
    a(f"- {_neu_seit(b)}: {de(_g(b, 'abdeckung', 'neu_seit_stichtag'))}, davon ohne Regel: {de(_g(b, 'abdeckung', 'neu_ohne_regel'))}")
    a("Drift")
    a(f"- Tote Regelmuster: {de(_g(b, 'drift', 'tote_muster'))}")
    a(f"- Regeln ohne Treffer: {de(_g(b, 'drift', 'regeln_ohne_treffer'))}")
    a(f"- Verdacht auf Umbenennung: {de(_g(b, 'drift', 'umbenennung_verdacht_anzahl'))}")
    a(f"- Verwaiste Entitäten: {de(_g(b, 'drift', 'verwaist'))}")
    a(f"- Langzeitstatistik ohne Entität: {de(_g(b, 'drift', 'lts_ohne_entitaet'))}")
    a(f"- Schreibratensprünge ({de(_g(b, 'stand', 'zeitraum_tage'))} Tage gegen die {de(_g(b, 'stand', 'zeitraum_tage'))} Tage davor): {de(_g(b, 'drift', 'schreibrate_sprung_anzahl'))}")
    a("Wirkung")
    a(f"- Datenbank heute: {de(_g(b, 'wirkung', 'db_gb'), 2)} GB")
    a(f"- Prognose: Datenbank {_tage(_g(b, 'wirkung', 'prognose_tage'), True)}: {de(_g(b, 'wirkung', 'prognose_gb'), 2)} GB")
    a(f"- Zuwachs je Woche: gemessen {de(_g(b, 'wirkung', 'zuwachs_mb_woche'), 1)} MB, erwartet {de(_g(b, 'wirkung', 'zuwachs_prognose_mb_woche'), 1)} MB")
    a(f"- Gelöschte Zeilen: {de(_g(b, 'wirkung', 'geloescht_zeilen'))}")
    a(f"  ({PROGNOSE_TEXT} Dieser Bericht und der Sensor „Prognose“ der Integration rechnen mit der App-Option „Prognosezeitraum für "
      f"Sensor und Statusbericht“ = {_tage(_g(b, 'wirkung', 'prognose_tage'))}. Zum Vergleich: purge_keep_days in HA = "
      f"{_tage(_g(b, 'wirkung', 'purge_keep_days'))}. {ZUWACHS_TEXT})")
    a("Läufe")
    a(f"- Gesamt {de(_g(b, 'laeufe', 'gesamt'))}, ok {de(_g(b, 'laeufe', 'ok'))}, Fehler {de(_g(b, 'laeufe', 'fehler'))}, "
      f"abgebrochen {de(_g(b, 'laeufe', 'abgebrochen'))}, Nächte ohne Lauf {de(_g(b, 'laeufe', 'naechte_ohne_lauf'))}")
    a("Regelcheck (offene Hinweise des Regelwerk-Checks, siehe Reiter „Regeln“)")
    for stufe, _f, erkl in REGELCHECK:
        a(f"- {stufe} {de(_g(b, 'regelcheck', stufe))}: {erkl}")
    a("Empfehlungen (aktuell offene Regel-Empfehlungen der App, siehe Reiter „Empfehlungen“)")
    emp = b.get("empfehlungen") or []
    for e in emp:
        n = e.get("entitaeten")
        a(f"- {e.get('text')}: {de(n)} {'Entität' if n == 1 else 'Entitäten'}, Ersparnis ca. {de(e.get('ersparnis_mb'), 1)} MB")
    if not emp:
        a("- keine")
    return "\n".join(z)


TD = '<td style="padding:4px 6px">'
TDR = '<td align="right" style="padding:4px 6px;white-space:nowrap">'


def _tabelle(zeilen):
    return ('<table cellpadding="4" style="border-collapse:collapse">'
            + "".join(f"<tr>{TD}{_e(t)}</td>{TDR}{_e(w)}</td></tr>" for t, w in zeilen) + "</table>")


def _html_vergleich(b):
    v = b.get("vergleich") or {}
    if v.get("basis_zeit") is None:
        return ""
    datum_kurz, datum = _zeit(v["basis_zeit"], "%d.%m."), _zeit(v["basis_zeit"], "%d.%m.%Y")
    teile = ([f'<div style="border-left:4px solid #1565c0;background:#f1f6fc;padding:8px 12px;margin:12px 0">'
              f"<b>Was hat sich seit {_e(datum_kurz)} verändert?</b>"
              '<ul style="margin:6px 0 0;padding-left:20px">' + "".join(f"<li>{_e(s)}</li>" for s in v["fazit"]) + "</ul></div>"]
             if v.get("fazit") else []) + [
             "<h3>Veränderung zum Vergleichsstand</h3>",
             f'<p style="margin:0 0 6px;color:#555;font-size:13px">Vergleich mit dem Tagesstand vom {_e(datum)}, den die App nach der '
             'Analyse automatisch gesichert hat. <span style="color:#2e7d32">Grün</span> = besser, <span style="color:#c62828">rot</span> '
             "= schlechter, schwarz = neutral."
             + (f"<br>{_e(v['hinweis'])}" if v.get("hinweis") else "") + "</p>",
             '<table cellpadding="4" style="border-collapse:collapse;width:100%">',
             f'<tr style="border-bottom:1px solid #ccc"><th align="left" style="padding:4px 6px">Kennzahl</th>'
             f'<th align="right" style="padding:4px 6px">{_e(datum_kurz)}</th>'
             f'<th align="right" style="padding:4px 6px">{_e(_zeit(_g(b, "stand", "erstellt"), "%d.%m."))}</th>'
             '<th align="right" style="padding:4px 6px">Veränderung</th></tr>']
    zeilen = v.get("zeilen") or []
    for gruppe, titel in GRUPPEN:
        eigene = [r for r in zeilen if r.get("gruppe") == gruppe and not (r["alt"] is None and r["neu"] is None)]
        if not eigene:
            continue
        teile.append(f'<tr><td colspan="4" style="color:#777;font-size:12px;padding:8px 6px 2px">{_e(titel.upper())}</td></tr>')
        for r in eigene:
            farbe = WERTUNG_FARBE.get(r.get("wertung"))
            d = _e(_delta(r, v))
            if farbe:
                mass = r.get("delta") or 0       # Pfeil = Richtung der angezeigten Zahl, Farbe = Bewertung
                d = f'<span style="color:{farbe};font-weight:bold">{"▲ " if mass > 0 else "▼ "}{d}</span>'
            teile.append(f"<tr>{TD}{_e(_zeilen_text(r))}</td>{TDR}{_e(_wert(r, 'alt'))}</td>{TDR}{_e(_wert(r, 'neu'))}</td>{TDR}{d}</td></tr>")
            if r["schluessel"] == "entitaeten" and v.get("neu") is not None:
                teile.append(f'<tr><td style="padding:2px 6px 4px 22px;color:#555">neu / weggefallen</td><td></td><td></td>'
                             f"{TDR}{_e(v['neu'])} / {_e(v['weggefallen'])}</td></tr>")
    teile.append("</table>")
    return "".join(teile)


def html_mail(b):
    ampel = b.get("ampel")
    k = _vergleich_kopf(b)
    p = ['<div style="font-family:sans-serif;max-width:640px">',
         '<h2 style="margin:0 0 8px">RS DB Hygiene – Statusbericht</h2>',
         f'<p style="margin:0 0 12px;color:#555">Zeitraum {_e(de(_g(b, "stand", "zeitraum_tage")))} Tage · Analyse '
         f'{_e(_zeit(_g(b, "stand", "analyse_zeit")))}' + (f" · Vergleichsstand {_e(k)}" if k else "") + "</p>",
         f'<p style="margin:0 0 4px"><span style="display:inline-block;padding:4px 12px;border-radius:12px;color:#fff;'
         f'background:{AMPEL_FARBE.get(ampel, "#757575")}">Ampel: {_e(AMPEL_TEXT.get(ampel, "–"))}</span></p>',
         "<ul>" + "".join(f"<li>{_e(g)}</li>" for g in b.get("ampel_gruende") or []) + "</ul>",
         _html_vergleich(b),
         "<h3>Abdeckung</h3>",
         _tabelle([("Aktive Entitäten", de(_g(b, "abdeckung", "entitaeten"))),
                   ("Mit eigener Regel", f"{de(_g(b, 'abdeckung', 'eigene_regel'))} ({de(_g(b, 'abdeckung', 'eigene_regel_pct'), 1)} %)"),
                   ("Nur Standard", de(_g(b, "abdeckung", "nur_standard"))),
                   (_neu_seit(b), de(_g(b, "abdeckung", "neu_seit_stichtag"))),
                   ("davon ohne Regel", de(_g(b, "abdeckung", "neu_ohne_regel")))]),
         "<h3>Drift</h3>",
         _tabelle([("Tote Regelmuster", de(_g(b, "drift", "tote_muster"))),
                   ("Regeln ohne Treffer", de(_g(b, "drift", "regeln_ohne_treffer"))),
                   ("Verdacht auf Umbenennung", de(_g(b, "drift", "umbenennung_verdacht_anzahl"))),
                   ("Verwaiste Entitäten", de(_g(b, "drift", "verwaist"))),
                   ("Langzeitstatistik ohne Entität", de(_g(b, "drift", "lts_ohne_entitaet"))),
                   (f"Schreibratensprünge ({de(_g(b, 'stand', 'zeitraum_tage'))} Tage gegen die {de(_g(b, 'stand', 'zeitraum_tage'))} Tage davor)",
                    de(_g(b, "drift", "schreibrate_sprung_anzahl")))]),
         "<h3>Wirkung</h3>",
         _tabelle([("Datenbank heute", f"{de(_g(b, 'wirkung', 'db_gb'), 2)} GB"),
                   (f"Prognose: Datenbank {_tage(_g(b, 'wirkung', 'prognose_tage'), True)}", f"{de(_g(b, 'wirkung', 'prognose_gb'), 2)} GB"),
                   ("Zuwachs je Woche gemessen", f"{de(_g(b, 'wirkung', 'zuwachs_mb_woche'), 1)} MB"),
                   ("Zuwachs je Woche erwartet", f"{de(_g(b, 'wirkung', 'zuwachs_prognose_mb_woche'), 1)} MB"),
                   ("Gelöschte Zeilen", de(_g(b, "wirkung", "geloescht_zeilen")))]),
         f'<p style="margin:4px 0 0;color:#555;font-size:13px">{_e(PROGNOSE_TEXT)}<br>Dieser Bericht und der Sensor „Prognose“ der '
         "Integration rechnen mit der App-Option „Prognosezeitraum für Sensor und Statusbericht“ = "
         f"<b>{_e(_tage(_g(b, 'wirkung', 'prognose_tage')))}</b>. Die Kacheln der App rechnen mit dem Feld „Prognosezeitraum“ oben in "
         "der App (Standard 1 Jahr, im Browser gemerkt) und zeigen bei anderem Zeitraum einen anderen Wert. Zum Vergleich: "
         f"purge_keep_days in HA = <b>{_e(_tage(_g(b, 'wirkung', 'purge_keep_days')))}</b>.<br>{_e(ZUWACHS_TEXT)}</p>",
         "<h3>Läufe</h3>",
         f"<p>Gesamt {_e(de(_g(b, 'laeufe', 'gesamt')))}, ok {_e(de(_g(b, 'laeufe', 'ok')))}, Fehler {_e(de(_g(b, 'laeufe', 'fehler')))}, "
         f"abgebrochen {_e(de(_g(b, 'laeufe', 'abgebrochen')))}, Nächte ohne Lauf {_e(de(_g(b, 'laeufe', 'naechte_ohne_lauf')))}</p>",
         "<h3>Regelcheck</h3>",
         '<p style="margin:4px 0 0;color:#555;font-size:13px">Offene Hinweise des Regelwerk-Checks, siehe Reiter „Regeln“.</p>',
         '<table cellpadding="4" style="border-collapse:collapse">'
         + "".join(f'<tr>{TD}<b style="color:{f}">{s}</b></td>{TDR}{_e(de(_g(b, "regelcheck", s)))}</td>{TD}{_e(t)}</td></tr>'
                   for s, f, t in REGELCHECK) + "</table>",
         "<h3>Empfehlungen</h3>",
         '<p style="margin:4px 0 0;color:#555;font-size:13px">Aktuell offene Regel-Empfehlungen der App, siehe Reiter „Empfehlungen“.</p>']
    emp = b.get("empfehlungen") or []
    p.append("<ul>" + ("".join(
        f"<li>{_e(e.get('text'))}: {_e(de(e.get('entitaeten')))} {'Entität' if e.get('entitaeten') == 1 else 'Entitäten'}, "
        f"Ersparnis ca. {_e(de(e.get('ersparnis_mb'), 1))} MB</li>" for e in emp) or "<li>keine</li>") + "</ul>")
    p.append(f'<p style="margin:16px 0 0;color:#999;font-size:11px">Erstellt von der App RS DB Hygiene {_e(_g(b, "stand", "app_version") or "")}</p>')
    p.append("</div>")
    return "".join(p)


def mail(b):
    """{"betreff", "text", "html"} zum Bericht b. Wirft nie."""
    b = b if isinstance(b, dict) else {}
    try:
        return {"betreff": betreff(b), "text": text(b), "html": html_mail(b)}
    except Exception as f:  # noqa: BLE001 – eine kaputte Darstellung darf den Bericht nicht verhindern
        hinweis = f"Die Mail zum Statusbericht konnte nicht zusammengesetzt werden ({type(f).__name__}). Bitte das Log der App prüfen."
        return {"betreff": "RS DB Hygiene – Statusbericht (Darstellungsfehler)", "text": hinweis, "html": f"<p>{_e(hinweis)}</p>"}
