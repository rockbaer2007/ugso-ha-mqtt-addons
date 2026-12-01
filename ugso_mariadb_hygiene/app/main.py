"""UGSo MariaDB Hygiene Manager – Web-Oberfläche (Ingress) und Nachtlauf.

Ab 0.2.0 Löschlauf Stufe A: Kurzzeit-States per recorder.purge_entities, nur manuell und nur mit Hauptschalter
(loeschen.py). Die App selbst schreibt nie in die HA-Datenbank; sie ist nur lesend eingebunden.
"""
import asyncio
import copy
import csv
import hashlib
import io
import json
import logging
import os
import threading
import time
from time import monotonic as _monotonic

from aiohttp import web

import datenbank
import lastschutz
import analyse
import automatik
import bericht
import bericht_mail
import bestand
import eventsplit
import herkunft
import kompatibilitaet as kompat
import loeschen
import optimierung
import probelauf
import regelcheck
import regeln as rg
import spaltenfilter
import struktur
import tote
import verlauf
import verursacher
import warnungen
import werte
import zuwachs

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
_LOG = logging.getLogger("main")

APP_DIR = os.path.dirname(os.path.abspath(__file__))
DATA = os.environ.get("DBH_DATA", "/data")
OPTIONEN_PFAD = os.path.join(DATA, "options.json")
CACHE = os.path.join(DATA, "cache.db")
ATTR = os.path.join(DATA, "attribute.db")
ZUWACHS = os.path.join(DATA, "zuwachs.db")      # Tageswerte neuer Zeilen je Entität, wird nur fortgeschrieben (zuwachs.py)
BESTAND = os.path.join(DATA, "bestand.db")        # Punkt 334: Bestand je Entität und Tag (bestand.py)
STRUKTUR = os.path.join(DATA, "struktur.db")    # Punkt 288: Tagesstand der Tabellen für den Reiter Dashboard (struktur.py)
REGELN = os.path.join(DATA, "regeln.json")
HALTEN = os.path.join(DATA, "vielschreiber_halten.json")   # Punkt 201: Hysterese der vielschreiber-Regeln
UNBENUTZT_HALTEN = os.path.join(DATA, "unbenutzt_halten.json")   # Punkt 372: Karenz der unbenutzt-Regeln
LAEUFE = os.path.join(DATA, "laeufe")
BERICHT = os.path.join(DATA, "bericht.json")                    # Punkt 376: letzter Statusbericht
BERICHT_BASIS = os.path.join(DATA, "bericht_basis.json")        # vorberechnete teure Bausteine (Vorschläge, Regelcheck-Zusammenfassung)
BERICHT_STICHTAG = os.path.join(DATA, "bericht_stichtag.json")  # bis 0.6.3b1 der Stichtag; ab Punkt 379 nur noch Migrationsquelle
BERICHT_STAENDE = os.path.join(DATA, "bericht_staende")          # Punkt 379: Tagesstände als Vergleichsbasis des Berichts
LAEUFE_SUMME = os.path.join(DATA, "laeufe_summe.json")
VORLAGE = os.path.join(APP_DIR, "regeln_vorlage.json")
SICHERUNGEN = os.path.join(DATA, "regeln_sicherungen")   # Punkt 123
HA_CONFIG = "/homeassistant"
ENTITY_REGISTRY = f"{HA_CONFIG}/.storage/core.entity_registry"
INGRESS_IP = "172.30.32.2"


def optionen():
    return datenbank.optionen()


class Zustand:
    def __init__(self):
        self.job = None            # {"art", "start"}
        self.letzter_fehler = None
        self.letzter_job = None
        self._pl_cache = {}
        self._vl_cache = {}        # Punkt 179: Prognose-Verlauf (Popup an den DB-Größe-Kacheln)
        self._hist = (None, None)  # Punkt 188: (Stunde, bisherige DB-Größe)
        self.lauf = None           # laufender Löschlauf (loeschen.Lauf)
        self._rechnen = threading.Lock()   # Punkt 189: Probelauf/Verlauf nacheinander rechnen

    def mtime(self, pfad):
        return os.path.getmtime(pfad) if os.path.exists(pfad) else 0

    @staticmethod
    def verwendung_stempel():
        """Punkt 372: (verwendet, verwendet_info, Fingerabdruck) der Verwendung der Entitäten. Nicht bestimmbar (Lesefehler, keine
        Referenzdatei, Registry nicht lesbar, Fehler bei der Auswertung) → verwendet None, der Grund steht in verwendet_info (Regel
        unbenutzt trifft dann nichts). verwendung_sicher fängt Fehler selbst ab; eigener 5-Minuten-Cache. Der Fingerabdruck (Inhalt der
        Menge samt Grund und Kennzahlen) gehört in den Schlüssel jedes Caches, dessen Ergebnis von der Verwendung abhängt: ändert sich
        die Verwendung oder der Grund, wird neu gerechnet."""
        verwendet, verwendet_info = optimierung.verwendung_sicher(HA_CONFIG)
        verwendet = verwendet or None
        return verwendet, verwendet_info, (None if verwendet is None else hash(frozenset(verwendet)),
                                           tuple(sorted(verwendet_info.items())))

    def probelauf(self, ziel, vorgemerkt):
        if not os.path.exists(CACHE):
            return None
        probelauf.messwerte_setzen(STRUKTUR)        # Punkt 293: gemessene Zeilengrößen (Datei-Zeit steckt im Schlüssel)
        verwendet, verwendet_info, stempel = self.verwendung_stempel()      # Punkt 372
        schluessel = (ziel, vorgemerkt, self.mtime(CACHE), self.mtime(ATTR), self.mtime(REGELN), self.mtime(STRUKTUR), stempel)
        if schluessel in self._pl_cache:           # Treffer ohne Warten, auch während eine andere Rechnung läuft
            return self._pl_cache[schluessel]
        # Punkt 189: Rechnungen nacheinander – gleichzeitige Anfragen (Kacheln, Entitäten, Plan der Integration) rechnen
        # denselben Probelauf nicht mehrfach parallel; wer wartet, findet danach das Ergebnis im Cache
        with self._rechnen:
            if schluessel not in self._pl_cache:
                erg = probelauf.rechne(CACHE, ATTR, rg.lade(REGELN, VORLAGE), ziel, vorgemerkt, halten_pfad=HALTEN,
                                       unbenutzt_pfad=UNBENUTZT_HALTEN, verwendet=verwendet, verwendet_info=verwendet_info)
                # 0.5.4 (Punkte 170–176): bis zu drei Stände behalten – Vorschau und Empfehlungen rechnen teils mit
                # anderen Parametern als die Tabellen und sollen deren Stand nicht verdrängen
                alt = {k: v for k, v in self._pl_cache.items() if k[2:] == schluessel[2:]}
                while len(alt) >= 3:
                    alt.pop(next(iter(alt)))
                self._pl_cache = {**alt, schluessel: erg}
            return self._pl_cache[schluessel]

    def verlauf(self, ziel, passiv):
        if not os.path.exists(CACHE):
            return None
        probelauf.messwerte_setzen(STRUKTUR)        # Punkt 293
        # Punkt 372: der Verlauf ruft halte_unbenutzt nicht auf; ein Probelauf setzt vorher den Modulzustand (Regeltyp unbenutzt).
        # Außerhalb von _rechnen aufgerufen (nicht wiederbetretbar) – probelauf() nimmt die Sperre selbst und gibt sie wieder frei.
        try:
            self.probelauf(ziel, passiv)
        except Exception:
            _LOG.exception("Probelauf vor dem Verlauf fehlgeschlagen – Regeltyp unbenutzt ggf. mit altem Stand")
        # Punkt 372: die Treffer der Regel unbenutzt hängen von der Verwendung ab – deren Fingerabdruck gehört in den Schlüssel
        schluessel = (ziel, passiv, self.mtime(CACHE), self.mtime(ATTR), self.mtime(REGELN), self.mtime(STRUKTUR),
                      self.verwendung_stempel()[2])
        if schluessel in self._vl_cache:
            return self._vl_cache[schluessel]
        with self._rechnen:                         # Punkt 189: wie probelauf
            if schluessel not in self._vl_cache:
                self._vl_cache = {schluessel: probelauf.verlauf(CACHE, ATTR, rg.lade(REGELN, VORLAGE), ziel, passiv)}
            return self._vl_cache[schluessel]

    def historie(self):
        """Punkt 188: bisherige DB-Größe (Sensor der Integration, max. 2 Jahre) – höchstens einmal je Stunde aus der HA-DB."""
        stunde = int(time.time() // 3600)
        if self._hist[0] != stunde:
            try:
                h = analyse.historie_groesse(datenbank.ziel(optionen()),
                                             f"{HA_CONFIG}/.storage/core.entity_registry")
            except Exception as e:  # noqa: BLE001 – ohne Historie zeigt das Chart nur die Prognose
                _LOG.exception("Historie der DB-Größe nicht lesbar")
                h = {"entity_id": None, "punkte": [], "grund": str(e)}
            self._hist = (stunde, h)
        return self._hist[1]


Z = Zustand()


# ---------------------------------------------------------------- Jobs

def _zuwachs_monate():
    """Punkt 287: Speicherdauer der Zuwachsdaten in Monaten (App-Option zuwachs_monate, 1 bis 240, Vorgabe 24)."""
    try:
        monate = int(optionen().get("zuwachs_monate"))
    except (TypeError, ValueError):
        return zuwachs.ZUWACHS_MONATE
    return monate if monate >= 1 else zuwachs.ZUWACHS_MONATE      # ungültige Werte (0, negativ) gelten als Vorgabe


@datenbank.feste_verbindung
def _analyse_sync():
    # Punkt 133 (0.5.3): Schritt 0 – Recorder-Einrichtung frisch prüfen (Ergebnis zeigt die GUI als Banner)
    try:
        _PKD["schl"] = None
        for w in pkd_pruefung()["warnungen"]:
            if w.get("art") == "einrichtung":
                _LOG.warning("Analyse: Schritt 0 %s %s", w["titel"], w["text"])
    except Exception:  # noqa: BLE001 – die Prüfung darf die Analyse nicht verhindern
        _LOG.exception("Prüfung der Recorder-Einrichtung fehlgeschlagen")
    opt = optionen()
    db = datenbank.ziel(opt)
    pkd = _pkd_wirksam()
    reg, gel = analyse.lies_registry(f"{HA_CONFIG}/.storage/core.entity_registry")
    try:
        reg_d = analyse.lies_registry_details(f"{HA_CONFIG}/.storage/core.entity_registry")
    except Exception:  # noqa: BLE001 – Zusatzinformation (Punkte 185/186), die Analyse soll trotzdem laufen
        _LOG.exception("Registry-Details konnten nicht gelesen werden")
        reg_d = {}
    zustaende = analyse.hole_zustaende()
    try:
        hku = herkunft.ermittle(HA_CONFIG, zustaende)
    except Exception:  # noqa: BLE001 – Herkunft ist Zusatzinformation, die Analyse soll trotzdem laufen
        _LOG.exception("Herkunft konnte nicht ermittelt werden")
        hku = {}
    return analyse.analyse(db, CACHE, zustaende, reg, gel, pkd, hku, reg_d, ZUWACHS, _zuwachs_monate(), STRUKTUR, BESTAND)


def _cache_version():
    if not os.path.exists(CACHE):
        return 0
    import sqlite3
    try:
        con = sqlite3.connect(f"file:{CACHE}?mode=ro", uri=True)
        wert = dict(con.execute("SELECT schluessel, wert FROM info")).get("cache_version", "1")
        con.close()
        return int(wert)
    except (sqlite3.Error, ValueError):
        return 0


@datenbank.feste_verbindung
def _attribut_sync():
    if not optionen().get('attribut_analyse_freigegeben', False):
        raise ValueError('Attributanalyse wegen hoher Last gesperrt. Separate Freigabe in den App-Optionen erforderlich.')
    db = datenbank.ziel(optionen())
    erg = analyse.attribut_analyse(db, ATTR)
    try:   # Punkt 334: die Attributzeilen im heutigen Bestand mit dem frischen Stand nachziehen
        bestand.attribute_nachtragen(BESTAND, CACHE, ATTR, analyse.lokaler_tag(time.time()))
    except Exception:  # noqa: BLE001 – Zusatzstatistik
        _LOG.exception("Bestand: Attribute konnten nicht nachgetragen werden")
    return erg


@datenbank.feste_verbindung
def _beide_sync():
    """Punkt 90 (0.4.5): Knopf „Analyse starten“ der Web-GUI – erst die Analyse, direkt danach die Attribut-Analyse (ein Job)."""
    _LOG.info("Analyse und Attribut-Analyse: Schritt 1/2 Analyse")
    erg = {"analyse": _analyse_sync()}
    if Z.job is not None:
        Z.job['analyse_fertig'] = True
    if not optionen().get('attribut_analyse_freigegeben', False):
        erg['attribute'] = {'uebersprungen': True, 'grund': 'Attributanalyse nicht freigegeben'}
        return erg
    if Z.job is not None:
        Z.job.update(schritt="attribute", schritt_start=time.time())
    _LOG.info("Analyse und Attribut-Analyse: Schritt 2/2 Attribut-Analyse")
    erg["attribute"] = _attribut_sync()
    return erg


HERZSCHLAG_S = 30


async def _herzschlag(art):
    """Punkt 109 (0.4.9): alle 30 s eine Zeile im App-Log, solange eine Analyse läuft – zeigt, dass die App lebt."""
    start = time.time()
    while True:
        await asyncio.sleep(HERZSCHLAG_S)
        f = analyse.FORTSCHRITT
        teil = ""
        if art == "beide":
            teil = " – Schritt 2/2 Attribut-Analyse" if (Z.job or {}).get("schritt") == "attribute" else " – Schritt 1/2 Analyse"
        if f.get("art") == "attribute":
            n, erw = f.get("zeilen") or 0, f.get("erwartet")
            mehr = f"{f.get('schritt', '')}: {loeschen._z(n)} Zuordnungen" + (f" von ca. {loeschen._z(erw)} ({min(99, 100 * n // erw)} %)" if erw else "")
        elif f.get("schritt"):
            mehr = f"Schritt {f.get('nr')}/{f.get('von')} {f.get('schritt')}"
        else:
            mehr = ""
        _LOG.info("%s läuft seit %s%s%s", JOBNAMEN.get(art, art), loeschen._dauer(time.time() - start), teil, f" · {mehr}" if mehr else "")


async def starte_job(art, fn=None, zusatz=None, danach=None):
    if Z.job:
        return False
    Z.job = {"art": art, "start": time.time(), **(zusatz or {})}
    Z.job_monoton = _monotonic()
    stop = threading.Event()
    Z.analyse_stop = stop

    def begrenzter_lauf():
        funktion = fn or {"analyse": _analyse_sync, "attribute": _attribut_sync, "beide": _beide_sync}[art]
        if art not in ('analyse', 'attribute', 'beide'):
            return funktion()
        with lastschutz.begrenzt(stop) as grenzen:
            ergebnis = funktion()
            # A successfully published result must not become a timeout error
            # merely because final local bookkeeping crossed the deadline.
            if stop.is_set():
                raise lastschutz.AnalyseGestoppt('Analyse abgebrochen; abgeschlossene Ergebnisse bleiben erhalten.')
            return ergebnis

    async def lauf():
        herz = asyncio.create_task(_herzschlag(art)) if art in ("analyse", "attribute", "beide") else None   # Punkt 109
        try:
            ergebnis = await asyncio.to_thread(begrenzter_lauf)
            Z.letzter_job = {"art": art, "ende": time.time(), "ok": True, "ergebnis": ergebnis}
            Z.letzter_fehler = None
            if art in ("analyse", "attribute", "beide"):         # Punkt 376: Statusbericht im Hintergrund vorberechnen
                _bericht_vorberechnen()
        except lastschutz.AnalyseGestoppt as e:
            Z.letzter_fehler = str(e)
            Z.letzter_job = {"art": art, "ende": time.time(), "ok": False, "abgebrochen": True,
                            "analyse_fertig": bool((Z.job or {}).get('analyse_fertig')),
                            "schritt": (Z.job or {}).get('schritt')}
            _LOG.info('%s: %s', art, e)
        except Exception as e:  # noqa: BLE001 – Fehler in der GUI anzeigen
            _LOG.exception("Job %s fehlgeschlagen", art)
            Z.letzter_fehler = f"{JOBNAMEN.get(art, art)}: {e}"
            Z.letzter_job = {"art": art, "ende": time.time(), "ok": False}
        finally:
            if herz:
                herz.cancel()
            Z.job = None
            if danach:
                await danach()

    asyncio.create_task(lauf())
    return True


JOBNAMEN = {"analyse": "Analyse", "attribute": "Attribut-Analyse", "beide": "Analyse und Attribut-Analyse", "loeschen": "Löschlauf"}


BEIDE = {"zusatz": {"schritt": "analyse"}}      # Punkt 318: Analyse und danach Attribut-Analyse als ein Job (Zustand wie beim Knopf der GUI)


async def nachtlauf():
    """Täglich zur eingestellten Uhrzeit Analyse und Attribut-Analyse; beim ersten Start oder altem Cache-Aufbau sofort die Analyse."""
    if optionen().get('analyse_automatisch', False) and _cache_version() < analyse.CACHE_VERSION:
        _LOG.info("Cache fehlt oder hat alten Aufbau – starte Analyse")
        await starte_job("analyse")
    elif optionen().get('analyse_automatisch', False) and not os.path.exists(STRUKTUR):
        _LOG.info("Struktur der Datenbank noch nicht erfasst – starte Analyse")
        await starte_job("analyse")
    zuletzt = None
    while True:
        await asyncio.sleep(30)
        uhr = optionen().get("analyse_uhrzeit", "00:05")
        jetzt = time.localtime()
        if optionen().get('analyse_automatisch', False) and time.strftime("%H:%M", jetzt) == uhr and zuletzt != jetzt.tm_yday:
            zuletzt = jetzt.tm_yday
            await starte_job("beide", **BEIDE)


# ---------------------------------------------------------------- HTTP

# Nur für Tests außerhalb des Add-ons: zusätzlich erlaubte Client-IPs (kommagetrennt).
# Punkt 322: Im Add-on (SUPERVISOR_TOKEN gesetzt) wirkt DBH_ERLAUBT nie – die Ingress-Sperre lässt sich dort nicht aufheben.
IM_ADDON = bool(os.environ.get("SUPERVISOR_TOKEN"))
ERLAUBT = {INGRESS_IP, "127.0.0.1"} | ({ip.strip() for ip in os.environ.get("DBH_ERLAUBT", "").split(",") if ip.strip()} if not IM_ADDON else set())
if IM_ADDON and os.environ.get("DBH_ERLAUBT"):
    _LOG.warning("DBH_ERLAUBT wird im Add-on ignoriert.")


# Punkt 164 (0.5.4): Name und Version dieser App (vom Supervisor; ohne Supervisor aus DBH_APP_NAME/DBH_APP_VERSION) –
# die Oberfläche zeigt damit, ob sie zur stabilen App oder zur Beta gehört
APP = {"name": os.environ.get("DBH_APP_NAME", "UGSo MariaDB Hygiene Manager"), "version": os.environ.get("DBH_APP_VERSION", "0.1.15")}
SCHLUESSEL = {"wert": None}     # Zugang der Integration (Punkt 62), beim Start aus /data gelesen bzw. erzeugt


@web.middleware
async def nur_ingress(request, handler):
    if request.path.startswith("/api/auto/"):
        # Integration RS DB Hygiene aus HA Core: nur mit Schlüssel, unabhängig von der Adresse
        if not SCHLUESSEL["wert"] or not automatik.zugang_ok(request, SCHLUESSEL["wert"]):
            return web.Response(status=403, text="Schlüssel fehlt oder falsch")
    elif request.remote not in ERLAUBT:
        return web.Response(status=403, text="Nur über Home-Assistant-Ingress erreichbar")
    else:
        # Punkt 320: Schutz gegen Anfragen fremder Webseiten (CSRF) – zusätzlich zu Ingress
        if request.method not in ("GET", "HEAD", "OPTIONS"):
            if request.headers.get("Sec-Fetch-Site") == "cross-site":
                return web.Response(status=403, text="Anfrage von fremder Seite abgelehnt")
            if request.can_read_body and request.content_type != "application/json":
                return web.Response(status=415, text="Nur application/json erlaubt")
    try:
        antwort = await handler(request)
    except rg.RegelFehler as e:
        antwort = web.json_response({"fehler": str(e)}, status=400)
    # Punkt 332: die Seite fragt der Browser bei jedem Laden nach (304 ohne Änderung, sonst sofort die neue Fassung nach einem
    # Update, ohne Strg+F5); API-Antworten sind Live-Daten und werden nie zwischengespeichert
    antwort.headers.setdefault("Cache-Control", "no-cache" if request.path == "/" else "no-store")
    return antwort


def _parameter(request):
    q = request.query
    ziel = q.get("ziel")
    # passive (früher „vorgemerkte“) Regeln mitrechnen; der alte Parametername wird weiter angenommen
    return (int(ziel) if ziel and ziel.isdigit() else None), "1" in (q.get("passiv"), q.get("vorgemerkt"))


async def index(_request):
    return web.FileResponse(os.path.join(APP_DIR, "static", "index.html"))


async def database_test(_request):
    target = datenbank.ziel(optionen())
    try:
        result = await asyncio.to_thread(datenbank.verbindungsstatus, target)
        if not result['schema_ready']:
            result['fehler'] = 'Datenbank verbunden, aber das Recorder-Schema fehlt oder ist unvollständig. Recorder erst nach geprüfter Datenübernahme umstellen.'
        return web.json_response(result, status=200 if result['ok'] else 409)
    except Exception:
        return web.json_response({"ok": False, "fehler": "Datenbankverbindung fehlgeschlagen. Host, Benutzer, Passwort, TLS und Leserechte prüfen."}, status=400)


async def status(_request):
    info, attr = {}, None
    if os.path.exists(CACHE):
        import sqlite3
        con = sqlite3.connect(f"file:{CACHE}?mode=ro", uri=True)
        info = dict(con.execute("SELECT schluessel, wert FROM info"))
        con.close()
    if os.path.exists(ATTR):
        import sqlite3
        con = sqlite3.connect(f"file:{ATTR}?mode=ro", uri=True)
        attr = dict(con.execute("SELECT schluessel, wert FROM info"))
        con.close()
    await asyncio.to_thread(_integration_abfragen)
    integration = {"da": _INTEGRATION["da"], "exakt": _INTEGRATION["exakt"],      # Punkt 272: Chips in der Oberfläche
                   "version": _INTEGRATION["version"] if time.time() - _INTEGRATION["version_zeit"] < 300 else None}
    job = dict(Z.job) if Z.job else None
    if job is not None:
        job['dauer_s'] = max(0, _monotonic() - getattr(Z, 'job_monoton', _monotonic()))
        if analyse.FORTSCHRITT.get('pause_s'):
            job['pause_s'] = analyse.FORTSCHRITT['pause_s']
    return web.json_response({"job": job, "letzter_job": Z.letzter_job, "fehler": Z.letzter_fehler,
                              "analyse": info, "attribute": attr, "optionen": datenbank.public_options(optionen()), "integration": integration,
                              "regeln_geaendert": Z.mtime(REGELN), "app": APP,
                              "pruefung": await asyncio.to_thread(pkd_pruefung),
                              "kompatibilitaet": await asyncio.to_thread(_schema_befund)})     # Punkt 302: Chip


_PKD = {"schl": None, "erg": None}


def pkd_pruefung():
    """Punkt 85: purge_keep_days der configuration.yaml gegen App-Option und aktive Regeln; neu nur bei geänderten Dateien."""
    cfg = f"{HA_CONFIG}/configuration.yaml"
    # Punkt 133: bei `recorder: !include …` zählt auch die eingebundene Datei
    schl = (Z.mtime(cfg), Z.mtime(_PKD["include"]) if _PKD.get("include") else None, Z.mtime(REGELN), Z.mtime(OPTIONEN_PFAD))
    if _PKD["schl"] != schl:
        rec = analyse.lies_recorder(cfg)
        rec["backend"] = optionen().get("db_typ", "mariadb")
        _PKD["include"] = rec.get("include")
        try:
            regel_daten = rg.lade(REGELN, VORLAGE)
        except Exception:  # noqa: BLE001 – kaputte Regeldatei meldet der Tab Regeln; die Prüfung nutzt dann nur die Option
            regel_daten = {"standard": {}, "regeln": []}
        _PKD.update(schl=schl, erg={"ha_purge_keep_days": rec["purge_keep_days"], "auto_purge": rec["auto_purge"],
                                    "option_purge_keep_days": int(optionen().get("purge_keep_days") or 0),
                                    "warnungen": warnungen.pkd_pruefung(rec, optionen().get("purge_keep_days"), regel_daten)})
    return _PKD["erg"]


async def job_starten(request):
    art = request.match_info["art"]
    if art not in ("analyse", "attribute", "beide"):
        raise web.HTTPNotFound()
    laufend = Z.job
    ok = await starte_job(art, zusatz={"schritt": "analyse"} if art == "beide" else None)
    if not ok:
        return web.json_response({"gestartet": False, "job": laufend,
                                  "fehler": f"Es läuft bereits: {laufend['art'] if laufend else 'ein Job'}"}, status=409)
    return web.json_response({"gestartet": True, "job": Z.job}, status=202)


async def analyse_abbrechen(request):
    if not Z.job or Z.job['art'] not in ('analyse', 'attribute', 'beide'):
        return web.json_response({'abbruch': False}, status=409)
    Z.analyse_stop.set()
    return web.json_response({'abbruch': True}, status=202)


async def probelauf_summe(request):
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    return web.json_response({"stand": r["stand"], "summe": r["summe"], "regeln": r["regeln"], "events": r.get("events", []),
                              "unbenutzt": r.get("unbenutzt")})      # Punkt 372: Treffer, Zu-/Abgänge, Karenz der unbenutzt-Regeln


async def prognose_verlauf(request):
    """Punkt 179: DB-Größe je Monat über den Prognosezeitraum – ohne Regeln, nur HA:standard, aktive (passive nur mit Haken), aktive + passive Regeln."""
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.verlauf, ziel, vm)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    return web.json_response({**r, "historie": await asyncio.to_thread(Z.historie)})


async def zuwachs_events(request):
    """Punkt 286: Event-Zuwachs pro Tag – Summe und je Event-Typ (Chart der Kachel Events). ?von=…&bis=… wie bei /api/zuwachs.
    Punkt 292: ?muster=… (kommagetrennt, * und ? wie in Event-Regeln) beschränkt auf die passenden Event-Typen."""
    if not os.path.exists(ZUWACHS):
        return web.json_response({"fehler": "Noch keine Zuwachs-Statistik vorhanden"}, status=404)
    q = request.query
    try:
        von = zuwachs.datum_tag(q["von"]) if q.get("von") else None
        bis = zuwachs.datum_tag(q["bis"]) if q.get("bis") else None
    except ValueError:
        return web.json_response({"fehler": "von/bis als JJJJ-MM-TT oder Tageszahl angeben"}, status=400)
    # Punkt 292: ?muster=script_*,call_service – nur passende Event-Typen (Zuwachs-Chart der Event-Regelkarte)
    muster = [x.strip() for x in q["muster"].split(",") if x.strip()] if "muster" in q else None
    return web.json_response(await asyncio.to_thread(zuwachs.lies_events, ZUWACHS, von, bis, muster))


async def struktur_lesen(_request):
    """Punkt 288: letzter Tagesstand der Datenbank-Struktur (Reiter Dashboard) und der Stand davor; stand null ohne Erfassung."""
    erg = await asyncio.to_thread(struktur.lies, STRUKTUR)
    await asyncio.to_thread(probelauf.messwerte_setzen, STRUKTUR)
    erg["zeilengroessen"] = probelauf.MESSUNG          # Punkt 293: womit die Prognose rechnet
    return web.json_response(erg)


async def zuwachs_tage(request):
    """Neue Zeilen pro Tag (States, 5-Min, Langzeit, Attribute) aus zuwachs.db. ?entity=sensor.x (ohne: Summe aller Entitäten),
    ?von=2026-09-01&bis=2026-10-01 (auch als Tageszahl); None = Tag liegt außerhalb der Abdeckung der Quelle."""
    if not os.path.exists(ZUWACHS):
        return web.json_response({"fehler": "Noch keine Zuwachs-Statistik vorhanden"}, status=404)
    q = request.query
    try:
        von = zuwachs.datum_tag(q["von"]) if q.get("von") else None
        bis = zuwachs.datum_tag(q["bis"]) if q.get("bis") else None
    except ValueError:
        return web.json_response({"fehler": "von/bis als JJJJ-MM-TT oder Tageszahl angeben"}, status=400)
    return web.json_response(await asyncio.to_thread(zuwachs.lies, ZUWACHS, q.get("entity") or None, von, bis))


async def werte_lesen(request):
    """Punkt 312: gespeicherte Werte einer Entität (States, 5-Min, Langzeit) aus der HA-DB, auf ≤ 400 Zeitfenster verdichtet.
    ?entity=sensor.x&tage=90 (0 = alles)."""
    q = request.query
    if not q.get("entity"):
        return web.json_response({"fehler": "entity fehlt"}, status=400)
    try:
        tage = max(0, min(3660, int(q.get("tage", "90"))))
    except ValueError:
        return web.json_response({"fehler": "tage als Zahl angeben"}, status=400)
    db = datenbank.ziel(optionen())
    try:
        return web.json_response(await asyncio.to_thread(werte.lies, db, q["entity"], tage))
    except Exception as e:  # noqa: BLE001 – HA-DB nicht lesbar (z. B. im Testcontainer ohne Datenbank)
        _LOG.exception("Werte nicht lesbar")
        return web.json_response({"fehler": "Werte nicht lesbar (Einzelheiten im Protokoll der App)"}, status=500)


async def events_aufschluesselung(request):
    """Drilldown im Reiter Events: ?typ=call_service (Stufe 1: Dienste) und ?typ=call_service&schluessel=mqtt.publish (Stufe 2: Parameter).
    Ohne ?typ: welche Event-Typen aufschlüsselbar sind (Wert = hat Stufe 2)."""
    q = request.query
    if not q.get("typ"):
        return web.json_response({"typen": eventsplit.unterstuetzt()})
    db = datenbank.ziel(optionen())
    try:
        return web.json_response(await asyncio.to_thread(eventsplit.lies, db, q["typ"], q.get("schluessel") or None))
    except ValueError as e:
        return web.json_response({"fehler": str(e)}, status=400)
    except Exception:  # noqa: BLE001 – HA-DB nicht lesbar
        _LOG.exception("Event-Aufschlüsselung nicht lesbar")
        return web.json_response({"fehler": "Aufschlüsselung nicht lesbar (Einzelheiten im Protokoll der App)"}, status=500)


async def klassen(_request):
    """Punkt 166: alle Paare domain|device_class aktiver und deaktivierter Entitäten (Punkt 185) aus der letzten Analyse – Auswahl für klasse-Regeln.
    zaehler = davon Zähler (state_class total/total_increasing), die der Zähler-Schutz von klasse-Regeln ausnimmt."""
    r = await asyncio.to_thread(Z.probelauf, None, False)
    if not r:
        return web.json_response({"klassen": [], "fehler": "Noch keine Analyse vorhanden"})
    zahl = {}
    for e in r["entitaeten"]:
        if rg.ist_verwaist(e["status"]) or not e.get("device_class"):
            continue
        k = zahl.setdefault(f'{e["domain"]}|{e["device_class"]}', [0, 0])
        k[0] += 1
        k[1] += (e.get("state_class") or "").startswith("total")
    return web.json_response({"klassen": [{"muster": m, "anzahl": a, "zaehler": z} for m, (a, z) in sorted(zahl.items())]})


async def plattformen(_request):
    """Punkt 196: alle Integrationen (platform der Registry) nicht verwaister Entitäten – Auswahl für herkunft-Regeln.
    Gleiche Form wie api/klassen; leer, solange der Cache noch keine Integration kennt (vor Cache-Version 7)."""
    r = await asyncio.to_thread(Z.probelauf, None, False)
    if not r:
        return web.json_response({"klassen": [], "fehler": "Noch keine Analyse vorhanden"})
    zahl = {}
    for e in r["entitaeten"]:
        if rg.ist_verwaist(e["status"]) or not e.get("plattform"):
            continue
        k = zahl.setdefault(e["plattform"], [0, 0])
        k[0] += 1
        k[1] += (e.get("state_class") or "").startswith("total")
    return web.json_response({"klassen": [{"muster": m, "anzahl": a, "zaehler": z} for m, (a, z) in sorted(zahl.items())],
                              **({} if zahl else {"fehler": "Keine Integrationen bekannt – bitte einmal neu analysieren"})})


async def pareto(request):
    """Punkt 194: Wer schreibt am meisten? Stufen Top N mit Anteil am Zuwachs und Ersparnis bei `tage` Tagen Kurzzeit."""
    ziel, vm = _parameter(request)
    t = request.query.get("tage", "14")
    tage = int(t) if t.isdigit() and int(t) > 0 else 14
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"stufen": [], "fehler": "Noch keine Analyse vorhanden"})

    def rechne():
        return optimierung.pareto(r, optimierung.histogramme(CACHE, ATTR), warnungen.kontext(HA_CONFIG), ziel, tage)
    return web.json_response(await asyncio.to_thread(rechne))


async def verursacher_lesen(request):
    """Punkt 305: Reiter Analyse – Plattform → Gerät → Entität nach Zuwachs je Tag oder Bestand, Pareto-Kurve, Erstauftreten-Kohorten."""
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    try:
        return web.json_response(await asyncio.to_thread(verursacher.baue, r, request.query))
    except ValueError:
        return web.json_response({"fehler": "von/bis als JJJJ-MM-TT angeben"}, status=400)


async def verursacher_baum(request):
    """Punkt 306: Baum Integration → Gerät → Entität für den zoombaren Donut im Reiter Dashboard (je Vorhaltezeit)."""
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    return web.json_response(await asyncio.to_thread(verursacher.baum, r, request.query))


async def prognose_vorhaltung(request):
    """Reiter Prognose › Vorhaltung: Kurzzeit-Prognose je Entität mit wirksamer Vorhaltedauer und Regel (Donut mit Drilldown)."""
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    return web.json_response(await asyncio.to_thread(verursacher.vorhaltung, r))


async def verlauf_lesen(request):
    """Punkt 308: Reiter Dashboard › Zeitverlauf – Zuwachs im Jahr/Monat/Tag-Verlauf, aufgeteilt nach Kategorie oder Tabelle."""
    if not os.path.exists(ZUWACHS):
        return web.json_response({"fehler": "Noch keine Zuwachs-Statistik vorhanden"}, status=404)
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    try:
        bestand_sicht = request.query.get("sicht") == "bestand"      # Punkt 334: Bestand statt Zuwachs
        if bestand_sicht and not os.path.exists(BESTAND):
            return web.json_response({"fehler": "Noch kein Bestand erfasst – er entsteht mit der nächsten Analyse"}, status=404)
        return web.json_response(await asyncio.to_thread(verlauf.baue, r, BESTAND if bestand_sicht else ZUWACHS, request.query))
    except ValueError as e:
        return web.json_response({"fehler": f"Ungültige Angabe: {e}"}, status=400)


SORTIERBAR = {"entity_id", "status", "rows", "rows_24h", "first_ts", "last_ts", "kz_first_ts", "lts_first_ts", "lts_rows", "kurz_rows",
              "loeschbar", "prognose_bytes", "herkunft", "labels", "device_class", "plattform",
              "loesch_summe", "loesch_states", "loesch_kurz", "loesch_lts", "loesch_attr_zeilen",
              "attr_bytes", "attr_zeilen", "attr_zuwachs_tag", "attr_avg", "attr_loesch", "attr_anteil", "loesch_mb", "faktor_bestand"}
ATTR_SUMMEN = ("attr_bytes", "attr_zuwachs_tag", "attr_loesch")


def summen(liste):
    """Summe bzw. Anzahl je Spalte (Punkt 12)."""
    s = {"entitaeten": len(liste), "geraete": len({e["device_id"] for e in liste if e.get("device_id")}),
         "plattformen": len({e["plattform"] for e in liste if e.get("plattform")}),   # Punkt 339
         "aktiv": 0, "deaktiviert": 0, "verwaist": 0, "rows": 0, "rows_24h": 0, "lts_rows": 0, "kurz_rows": 0, "loeschbar": 0,
         "loesch_summe": 0, "loesch_states": 0, "loesch_kurz": 0, "loesch_lts": 0, "loesch_attr_zeilen": None, "loesch_mb": 0,
         "first_ts": None, "last_ts": None, "kz_first_ts": None, "lts_first_ts": None,
         # Punkt 115: Entitäten mit Label und Zahl verschiedener Labels
         "labels": sum(1 for e in liste if e.get("labels")),
         "label_namen": len({x["name"] for e in liste for x in e.get("labels_info") or []})}
    for art in rg.WERTE:
        s[art] = {"regel": 0, "std": 0}
    for k in ATTR_SUMMEN:
        s[k] = None          # None = keine Attribut-Analyse vorhanden
    s["attr_zeilen"], gewicht = None, 0
    for e in liste:
        for k in ATTR_SUMMEN:
            if e.get(k) is not None:
                s[k] = (s[k] or 0) + e[k]
        if e.get("attr_zeilen") is not None:
            s["attr_zeilen"] = (s["attr_zeilen"] or 0) + e["attr_zeilen"]
            gewicht += (e["rows"] or 0) * probelauf.B_STATE
        s["aktiv" if e["status"] == "aktiv" else "deaktiviert" if e["status"] == "deaktiviert" else "verwaist"] += 1
        for k in ("rows", "rows_24h", "lts_rows", "kurz_rows"):   # kurz_rows: Punkt 135 (0.5.3)
            s[k] += e[k] or 0
        s["loeschbar"] += e["loeschbar"]["states"] or 0
        for k in ("loesch_summe", "loesch_states", "loesch_kurz", "loesch_lts", "loesch_mb"):   # loesch_mb: Punkt 197
            s[k] += e.get(k) or 0
        if e.get("loesch_attr_zeilen") is not None:
            s["loesch_attr_zeilen"] = (s["loesch_attr_zeilen"] or 0) + e["loesch_attr_zeilen"]
        if e["first_ts"] and (s["first_ts"] is None or e["first_ts"] < s["first_ts"]):
            s["first_ts"] = e["first_ts"]
        for k in ("kz_first_ts", "lts_first_ts"):   # Punkt 309
            if e.get(k) and (s[k] is None or e[k] < s[k]):
                s[k] = e[k]
        if e["last_ts"] and (s["last_ts"] is None or e["last_ts"] > s["last_ts"]):
            s["last_ts"] = e["last_ts"]
        for art in rg.WERTE:
            w = (e["werte"] or {}).get(art)
            if w:
                s[art]["regel" if w["regel"] else "std"] += 1
    # Ø Attributgröße und Anteil über die Auswahl (gewichtet, nicht Mittel der Prozente)
    nutz = (s["attr_bytes"] or 0) / probelauf.B_ATTR_FAKTOR
    s["attr_avg"] = round(nutz / s["attr_zeilen"]) if s["attr_zeilen"] else None
    s["attr_anteil"] = round(100 * s["attr_bytes"] / (s["attr_bytes"] + gewicht), 1) if s["attr_bytes"] else None
    return s


_LABELS = {"schl": None, "daten": {}}


def _mit_labels(r):
    """Punkt 115 (0.4.10): HA-Labels (Entität und Gerät) live aus der Registry an die Entitäten hängen – ohne neue Analyse.
    Neu gelesen wird nur, wenn sich eine der drei Registry-Dateien geändert hat; danach je Probelauf-Stand einmal."""
    schl = tuple(Z.mtime(os.path.join(HA_CONFIG, ".storage", d)) for d in herkunft.LABEL_DATEIEN)
    if _LABELS["schl"] != schl:
        try:
            _LABELS["daten"] = herkunft.labels(HA_CONFIG)
        except Exception:  # noqa: BLE001 – Labels sind Zusatzinformation
            _LOG.exception("Labels nicht lesbar")
            _LABELS["daten"] = {}
        _LABELS["schl"] = schl
    if r.get("_labels_schl") != schl:
        for e in r["entitaeten"]:
            li = _LABELS["daten"].get(e["entity_id"]) or []
            e["labels_info"] = li
            e["labels"] = ", ".join(x["name"] for x in li)
        r["_labels_schl"] = schl
    return r


# Ansehen einer Empfehlung mit mehreren Entitäten: die ID-Liste wäre als GET-Parameter zu lang, daher legt die Oberfläche sie
# vorab ab (POST /api/idliste) und filtert mit f_liste=<Schlüssel>; gehalten werden die letzten 20 Listen
_IDLISTEN = {}


def _gefiltert(r, q, fehler_ziel=None):
    _mit_labels(r)
    such = (q.get("q") or "").lower()
    liste_k = (q.get("f_liste") or "").strip()
    liste = _IDLISTEN.get(liste_k) if liste_k else None
    if liste_k and liste is None and fehler_ziel is not None:
        fehler_ziel["liste"] = "Liste nicht mehr vorhanden, bitte „Ansehen“ erneut wählen"
    domain, status_f, regel_f = q.get("domain"), q.get("status"), q.get("regel")
    hinweis = q.get("hinweis") == "1"
    spalten_ok, fehler, _aktiv = spaltenfilter.baue(q)
    if fehler_ziel is not None:
        fehler_ziel.update(fehler)
    out = []
    for e in r["entitaeten"]:
        if not spalten_ok(e):
            continue
        if such and such not in e["entity_id"]:
            continue
        if liste is not None and e["entity_id"] not in liste:
            continue
        if domain and e["domain"] != domain:
            continue
        if status_f == "aktiv" and e["status"] != "aktiv":
            continue
        if status_f == "verwaist" and not rg.ist_verwaist(e["status"]):
            continue
        if status_f == "deaktiviert" and e["status"] != "deaktiviert":
            continue
        regeln_e = {v["regel"] for v in (e["werte"] or {}).values() if v["regel"]}
        if regel_f == "mit" and not regeln_e:
            continue
        if regel_f == "ohne" and (regeln_e or rg.ist_verwaist(e["status"])):
            continue
        if regel_f and regel_f not in ("mit", "ohne") and regel_f not in regeln_e:
            continue
        if hinweis and not (e["hinweise"] or e["geschuetzt"]):
            continue
        out.append(e)
    # ab 0.4.1 (Punkt 74) Mehrfachsortierung: sort=status,-rows (Minus = absteigend), stabil von der letzten Stufe her
    for k, ab in reversed(sortierung(q)):
        out.sort(key=_sortwert(k), reverse=ab)
    return out


def sortierung(q):
    """Sortierstufen [(spalte, absteigend)] aus sort=a,-b; alte Form sort=a&desc=1 bleibt gültig. Standard: -rows."""
    roh = [s.strip() for s in (q.get("sort") or "").split(",") if s.strip()]
    if len(roh) == 1 and not roh[0].startswith("-") and "desc" in q:
        roh = [("-" if q.get("desc", "1") == "1" else "") + roh[0]]
    stufen = [(s.lstrip("-"), s.startswith("-")) for s in roh if s.lstrip("-") in SORTIERBAR]
    return stufen or [("rows", True)]


def _sortwert(k):
    if k == "loeschbar":
        return lambda e: e["loeschbar"]["states"]
    if k in ("labels", "device_class", "plattform"):      # Punkte 115/167/339: ohne Label, Klasse bzw. Integration hinten (aufsteigend)
        return lambda e: (not e.get(k), (e.get(k) or "").lower())
    if k in ("entity_id", "status", "herkunft"):
        return lambda e: (e.get(k) or "").lower()
    return lambda e: e[k] if e[k] is not None else -1


async def entitaeten(request):
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    fehler = {}
    liste = _gefiltert(r, request.query, fehler)
    if request.query.get("nur_ids") == "1":    # Punkt 91: „alle N gefilterten auswählen“
        # Punkt 369: dazu je Regel, wie viele der gefilterten Entitäten sie trifft – Vorschlagsliste für „Regel erweitern“
        zaehler = {}
        for e in liste:
            for regel in {v["regel"] for v in (e["werte"] or {}).values() if v["regel"]}:
                zaehler[regel] = zaehler.get(regel, 0) + 1
        return web.json_response({"gesamt": len(liste), "ids": [e["entity_id"] for e in liste], "regeln": zaehler})
    off =max(0, int(request.query.get("offset", 0) or 0))
    lim = int(request.query.get("limit", 100) or 0)          # 0 = alle
    seite = liste[off:off + lim] if lim > 0 else liste[off:]
    domains = sorted({e["domain"] for e in r["entitaeten"]})
    alle = r["entitaeten"]
    return web.json_response({"gesamt": len(liste), "alle": len(alle), "offset": off, "limit": lim, "domains": domains,
                              "filter_fehler": fehler, "optionen": spaltenfilter.optionen(alle),
                              "summen": {"gefiltert": summen(liste), "gesamt": summen(alle)},
                              "zeilen": seite})


class _SichererCsvWriter:
    """Punkt 321: Textzellen, die mit = + - @ (oder Tab/CR) beginnen, bekommen ein ' vorangestellt – Tabellenkalkulationen
    führen sie sonst als Formel aus. Zahlen bleiben unverändert."""

    def __init__(self, buf):
        self._w = csv.writer(buf, delimiter=";")

    def writerow(self, zeile):
        self._w.writerow([("'" + z) if isinstance(z, str) and z[:1] in ("=", "+", "-", "@", "\t", "\r") else z for z in zeile])


async def export_csv(request):
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        raise web.HTTPNotFound()
    buf = io.StringIO()
    w = _SichererCsvWriter(buf)
    w.writerow(["entity_id", "herkunft_art", "herkunft", "herkunft_info", "labels", "status", "rows", "rows_24h", "state_class", "device_class", "lts_rows", "kurz_rows",
                "kurzzeit", "kurzzeit_regel", "langzeit", "langzeit_regel",
                "loeschmenge_sofort_states", "loeschmenge_sofort_kurz", "loeschmenge_sofort_lts",
                "attr_bestand_bytes", "attr_zeilen", "attr_zuwachs_tag_bytes", "attr_avg_bytes",
                "loeschmenge_sofort_attr_bytes", "attr_anteil_prozent", "hinweise",
                # Punkte 118/120 (0.4.11): erster/letzter über alle Datenarten, dahinter je Datenart
                *[f"{a}{k}" for a in ("", "states_", "kurz_", "lts_") for k in ("erster", "letzter")],
                "loeschmenge_sofort_bytes", "integration", "kurz_je_state_bestand"])   # Punkte 197/339/366: am Ende, damit die übrigen Spalten ihren Platz behalten
    ts = lambda t: time.strftime("%Y-%m-%d %H:%M:%S", time.localtime(t)) if t else ""  # noqa: E731
    zeilen = _gefiltert(r, request.query)      # hängt auch die Labels an (Punkt 115)
    name = "dbh_probelauf.csv"
    if request.method == "POST":               # Punkt 91: „Auswahl als CSV“ – genau die gewählten Entitäten, ohne Filter
        ids = set((await request.json()).get("ids") or [])
        zeilen, name = [e for e in r["entitaeten"] if e["entity_id"] in ids], "dbh_auswahl.csv"
    for e in zeilen:
        wv = e["werte"] or {}
        zelle = lambda a, k: (wv.get(a) or {}).get(k) or ""  # noqa: E731
        w.writerow([e["entity_id"], e.get("herkunft_art", ""), e.get("herkunft", ""), e.get("herkunft_info", ""),
                    e.get("labels", ""), e["status"], e["rows"], e["rows_24h"], e["state_class"], e.get("device_class") or "", e["lts_rows"], e["kurz_rows"],
                    zelle("kurzzeit", "anzeige"), zelle("kurzzeit", "regel"), zelle("langzeit", "anzeige"), zelle("langzeit", "regel"),
                    e["loeschbar"]["states"], e["loeschbar"]["kurz"], e["loeschbar"]["lts"],
                    *[("" if e.get(k) is None else (round(e[k]) if isinstance(e[k], float) and k != "attr_anteil" else e[k]))
                      for k in ("attr_bytes", "attr_zeilen", "attr_zuwachs_tag", "attr_avg", "attr_loesch", "attr_anteil")],
                    " | ".join(e["hinweise"]),
                    *[ts(e.get(k)) for k in ("first_ts", "last_ts", "st_first_ts", "st_last_ts", "kurz_first_ts", "kurz_last_ts",
                                             "lts_first_ts", "lts_last_ts")], round(e.get("loesch_mb") or 0), e.get("plattform") or "",
                    "" if e.get("faktor_bestand") is None else round(e["faktor_bestand"], 2)])
    return web.Response(text="﻿" + buf.getvalue(), content_type="text/csv", charset="utf-8",
                        headers={"Content-Disposition": f"attachment; filename={name}"})


async def regeln_lesen(_request):
    daten = rg.lade(REGELN, VORLAGE)
    return web.json_response({"daten": daten, "version": Z.mtime(REGELN),
                              "ueberschneidungen": rg.entity_ueberschneidungen(daten)})


async def regeln_schreiben(request):
    body = await request.json()
    if float(body.get("version") or 0) != Z.mtime(REGELN):
        return web.json_response({"fehler": "Regeln wurden zwischenzeitlich geändert – bitte neu laden"}, status=409)
    neu = body["daten"]
    # Punkt 127: HA-Standard ist nicht löschbar – fehlt sie in der Eingabe, bleibt sie mit ihrem bisherigen Schalter erhalten
    if all(r.get("id") != rg.HA_STANDARD_ID for r in neu.get("regeln") or []):
        alt = next((r for r in rg.lade(REGELN, VORLAGE)["regeln"] if r["id"] == rg.HA_STANDARD_ID), None)
        if alt:
            neu = {**neu, "regeln": [*(neu.get("regeln") or []), alt]}
    daten = rg.speichere(REGELN, neu)
    return web.json_response({"daten": daten, "version": Z.mtime(REGELN),
                              "ueberschneidungen": rg.entity_ueberschneidungen(daten)})


# Punkte 123/124 (0.5.2): Regeln verwalten – Zurücksetzen, Sicherungen, Export und Import.
# Jede Ersetzung legt vorher eine Sicherung an und ist gesperrt, solange ein Löschlauf läuft.
def _ersetzen_gesperrt(body):
    if Z.job and Z.job.get("art") == "loeschen":
        return web.json_response({"fehler": "gesperrt, solange der Löschlauf läuft"}, status=409)
    if float(body.get("version") or 0) != Z.mtime(REGELN):
        return web.json_response({"fehler": "Regeln wurden zwischenzeitlich geändert – bitte neu laden"}, status=409)
    return None


def _ersetze_regeln(daten, grund):
    sicherung = rg.sichere(REGELN, SICHERUNGEN, grund)
    daten = rg.speichere(REGELN, daten)
    _LOG.info("Regeln ersetzt (%s): %d Regeln, davon %d aktiv; Sicherung %s", grund, *rg.kennzahlen(daten).values(), sicherung)
    return web.json_response({"daten": daten, "version": Z.mtime(REGELN), "sicherung": sicherung,
                              "ueberschneidungen": rg.entity_ueberschneidungen(daten)})


def _vorlage():
    with open(VORLAGE, encoding="utf-8") as f:
        return rg.lies_import(json.load(f))


async def regeln_verwalten(_request):
    """Kennzahlen für die Rückfragen: aktuelle Regeln, Startregeln und die Liste der Sicherungen.
    Punkt 182: startvorlage markiert Stände mit genau dem Inhalt der Startregeln."""
    vorlage = _vorlage()
    fp = rg.fingerabdruck(vorlage)
    return web.json_response({"aktuell": rg.kennzahlen(rg.lade(REGELN, VORLAGE), fp), "vorlage": rg.kennzahlen(vorlage),
                              "sicherungen": rg.liste_sicherungen(SICHERUNGEN, fp), "behalten": rg.SICHERUNGEN_BEHALTEN,
                              "gesperrt": bool(Z.job and Z.job.get("art") == "loeschen")})


async def regeln_zuruecksetzen(request):
    body = await request.json()
    gesperrt = _ersetzen_gesperrt(body)
    return gesperrt if gesperrt is not None else _ersetze_regeln(_vorlage(), "zuruecksetzen")


async def regeln_wiederherstellen(request):
    body = await request.json()
    try:
        daten = rg.lies_sicherung(SICHERUNGEN, body.get("name"))
    except (rg.RegelFehler, ValueError) as e:
        return web.json_response({"fehler": str(e)}, status=400)
    gesperrt = _ersetzen_gesperrt(body)
    return gesperrt if gesperrt is not None else _ersetze_regeln(daten, "wiederherstellen")


async def regeln_export(_request):
    daten = rg.lade(REGELN, VORLAGE)
    inhalt = {"_export": {"app": "UGSo MariaDB Hygiene Manager", "zeit": time.strftime("%Y-%m-%d %H:%M:%S")}, **daten}
    name = f"ugso_mariadb_hygiene_regeln_{time.strftime('%Y-%m-%d')}.json"
    return web.Response(text=json.dumps(inhalt, ensure_ascii=False, indent=1), content_type="application/json", charset="utf-8",
                        headers={"Content-Disposition": f"attachment; filename={name}"})


async def regeln_import(request):
    """Importierte Datei prüfen (pruefen = true: nur Vorschau) bzw. die Regeln damit ersetzen."""
    body = await request.json()
    try:
        daten = rg.lies_import(body.get("datei"))
    except (rg.RegelFehler, ValueError, TypeError) as e:
        return web.json_response({"fehler": str(e)}, status=400)
    if body.get("pruefen"):
        return web.json_response({"neu": rg.kennzahlen(daten), "aktuell": rg.kennzahlen(rg.lade(REGELN, VORLAGE)),
                                  "export": (body.get("datei") or {}).get("_export")})
    gesperrt = _ersetzen_gesperrt(body)
    return gesperrt if gesperrt is not None else _ersetze_regeln(daten, "import")


async def regel_vorschau(request):
    """Welche Entitäten träfe diese Regel – wo wird sie überstimmt (Punkt 29) und was bewirkt sie (Punkt 170)?

    Treffer: die Regel allein betrachtet (mit Zähler-Schutz). Überstimmt: im vollständigen Regelwerk, in das die
    Regel an ihrer Stelle eingesetzt wird (bestehende ID ersetzt, neue am Ende), gewinnt bei mindestens einem Wert,
    den sie setzt, eine andere Regel. Wirkung: zusätzliche Löschmenge sofort und Ersparnis im Prognosezeitraum
    gegenüber den heutigen Regeln (optimierung.wirkung).
    """
    body = await request.json()
    regel = rg.normalisiere({"regeln": [body], "events": {}})["regeln"][0]
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"anzahl": 0, "treffer": [], "fehler": "Noch keine Analyse vorhanden"})
    bestand = rg.lade(REGELN, VORLAGE)
    hist = await asyncio.to_thread(optimierung.histogramme, CACHE, ATTR)
    fn = optimierung.event_wirkung if regel["typ"] == "event" else optimierung.wirkung
    erg = await asyncio.to_thread(fn, regel, r, bestand, hist, ziel)
    # Punkt 291: Die Wirkung oben vergleicht mit dem heutigen Regelwerk – bei einer gespeicherten Regel ist sie selbst darin
    # enthalten, unverändert also 0. Dazu die Ersparnis der gespeicherten Fassung wie in „Prognosen je Regel“ (gegenüber
    # „ohne Regeln“); die Karte zeigt gespeichert + Änderung. None = Regel noch nicht gespeichert bzw. im Probelauf ohne Wirkung.
    gesp = next((x for x in r.get("regeln", []) if x.get("regel") == regel["id"]), None)
    erg["ersparnis_gespeichert"] = gesp["ersparnis_bytes"] if gesp else None
    erg["gespeichert"] = any(x["id"] == regel["id"] for x in bestand["regeln"])
    return web.json_response(erg)


async def optimierungen(request):
    """Punkt 176: Regelvorschläge aus der letzten Analyse."""
    ziel, vm = _parameter(request)
    r = await asyncio.to_thread(Z.probelauf, ziel, vm)
    if not r:
        return web.json_response({"vorschlaege": [], "fehler": "Noch keine Analyse vorhanden"})

    def rechne():
        hist = optimierung.histogramme(CACHE, ATTR)
        ktx = warnungen.kontext(HA_CONFIG)
        return optimierung.vorschlaege(r, rg.lade(REGELN, VORLAGE), hist, ktx, HA_CONFIG,
                                       optimierung.lies_ignoriert(DATA), ziel)
    t0 = time.time()
    liste = await asyncio.to_thread(rechne)
    return web.json_response({"vorschlaege": liste, "stand": r["stand"], "dauer_s": round(time.time() - t0, 2)})


async def idliste_ablegen(request):
    ids = frozenset(str(i) for i in ((await request.json()).get("ids") or []))
    schl = hashlib.md5("\n".join(sorted(ids)).encode()).hexdigest()[:12]
    _IDLISTEN.pop(schl, None)
    _IDLISTEN[schl] = ids
    while len(_IDLISTEN) > 20:
        del _IDLISTEN[next(iter(_IDLISTEN))]
    return web.json_response({"schluessel": schl})


async def optimierung_ignorieren(request):
    body = await request.json()
    s = await asyncio.to_thread(optimierung.setze_ignoriert, DATA, str(body.get("id") or ""), bool(body.get("ignorieren", True)))
    return web.json_response({"ignoriert": sorted(s)})


async def _regelcheck_daten():
    """Punkt 232: Regelwerk-Check auf dem Probelauf (nur aktive Regeln) – zwischengespeichert je Stand."""
    r = await asyncio.to_thread(Z.probelauf, None, False)
    if not r:
        return None, None, None
    bestand = rg.lade(REGELN, VORLAGE)
    ign = optimierung.lies_ignoriert(DATA)
    live = await asyncio.to_thread(tote.live_oder_none, ENTITY_REGISTRY)     # Punkt 281: tote Muster live prüfen (30 s Zwischenspeicher)
    schl = (id(r), (r.get("stand") or {}).get("analyse_zeit"), Z.mtime(REGELN), tuple(sorted(ign)), id(live[0]) if live else None)
    return r, bestand, await asyncio.to_thread(regelcheck.berechne, r, bestand, ign, schl, live)


async def _tote_befund():
    """Punkt 281: (Regeldaten, Bezug der Prüfung, Probelauf-Zeilen je Entität) – live, ersatzweise nach der Analyse."""
    bestand = rg.lade(REGELN, VORLAGE)
    pl = await asyncio.to_thread(Z.probelauf, None, False)
    live = await asyncio.to_thread(tote.live_oder_none, ENTITY_REGISTRY, True)
    ents = (pl or {}).get("entitaeten", [])
    return bestand, tote.bezug(ents, live), {e["entity_id"]: e for e in ents}, pl is not None


async def regeln_tote(_request):
    """Punkt 281: Regeln mit toten Entitäten samt Befund und den Daten, die noch in der DB liegen."""
    bestand, bz, zeilen, analyse_da = await _tote_befund()
    if bz["live"] is None and not analyse_da:
        return web.json_response({"verfuegbar": False, "grund": "Weder HA noch eine Analyse liefert den Stand der Entitäten – bitte zuerst eine Analyse starten."})
    gefunden = tote.finde(bestand, bz)
    regeln, anzahl = [], 0
    for r in bestand["regeln"]:
        if r["id"] not in gefunden:
            continue
        eintraege = []
        for t in gefunden[r["id"]]:
            e = zeilen.get(t["muster"]) or {}
            eintraege.append({**t, "text": tote.GRUND_TEXT[t["grund"]], "rows": e.get("rows") or 0, "lts_rows": e.get("lts_rows") or 0, "analyse": bool(e)})
        anzahl += len(eintraege)
        regeln.append({"regel": r["id"], "name": r["name"], "typ": r["typ"], "aktiv": r["aktiv"], "muster_gesamt": len(r["muster"]),
                       "ganz": len(eintraege) == len(r["muster"]), "eintraege": eintraege})
    return web.json_response({"verfuegbar": True, "live": bz["live"] is not None, "anzahl": anzahl, "regeln": regeln})


async def regeln_tote_entfernen(request):
    """Punkt 281: gewählte tote Einträge aus den Regeln nehmen. Der Befund wird hier frisch berechnet, die Anzeige gibt nur die Auswahl vor.
    Sicherung der Regeln wie bei Import und Wiederherstellen; an HA und der Datenbank wird nichts verändert."""
    body = await request.json()
    gesperrt = _ersetzen_gesperrt(body)
    if gesperrt is not None:
        return gesperrt
    bestand, bz, _zeilen, _da = await _tote_befund()
    neu, bericht = tote.entferne(bestand, tote.finde(bestand, bz), body.get("auswahl"))
    if not bericht["muster"]:
        return web.json_response({"fehler": "Nichts zu entfernen – die Einträge sind inzwischen nicht mehr tot oder schon weg"}, status=409)
    try:
        antwort = _ersetze_regeln(neu, "tote_entitaeten")
    except rg.RegelFehler as e:
        return web.json_response({"fehler": str(e)}, status=400)
    _LOG.info("Tote Entitäten aus Regeln entfernt: %d Einträge, Regeln geändert %s, ganz entfernt %s",
              bericht["muster"], bericht["regeln_geaendert"], bericht["regeln_entfernt"])
    return web.json_response({**json.loads(antwort.text), "bericht": bericht})


async def regeln_entitaeten_entfernen(request):
    """Punkt 343: ausgewählte Entitäten aus einer Regel nehmen (Entitätentabelle › „Aus Regel entfernen“).
    Ohne `regel` nur die Übersicht: welche Regeln nennen Entitäten der Auswahl mit fester ID. Mit `regel` wird entfernt –
    mit Sicherung der Regeln wie bei den toten Einträgen; an HA und der Datenbank ändert sich nichts."""
    body = await request.json()
    ids = [str(i) for i in body.get("ids") or []]
    regel_id = body.get("regel")
    if not regel_id:
        return web.json_response({"regeln": tote.treffer_in_regeln(rg.lade(REGELN, VORLAGE), ids), "version": Z.mtime(REGELN)})
    gesperrt = _ersetzen_gesperrt(body)
    if gesperrt is not None:
        return gesperrt
    neu, bericht = tote.entferne_ids(rg.lade(REGELN, VORLAGE), ids, str(regel_id))
    if not bericht["muster"]:
        return web.json_response({"fehler": "Nichts zu entfernen – die Entitäten stehen nicht (mehr) mit fester ID in dieser Regel"}, status=409)
    try:
        antwort = _ersetze_regeln(neu, "entitaeten_entfernt")
    except rg.RegelFehler as e:
        return web.json_response({"fehler": str(e)}, status=400)
    _LOG.info("Entitäten aus Regel %s entfernt: %d Einträge, Regel ganz entfernt: %s", regel_id, bericht["muster"], bericht["regel_entfernt"])
    return web.json_response({**json.loads(antwort.text), "bericht": bericht})


async def regeln_entitaeten_hinzufuegen(request):
    """Punkt 369: ausgewählte Entitäten als feste Einträge in eine bestehende Regel aufnehmen (Entitätentabelle › „Regel erweitern“).
    Sicherung der Regeln wie bei „Aus Regel entfernen“; an HA und der Datenbank ändert sich nichts."""
    body = await request.json()
    ids = [str(i) for i in body.get("ids") or []]
    gesperrt = _ersetzen_gesperrt(body)
    if gesperrt is not None:
        return gesperrt
    try:
        neu, bericht = tote.fuege_ids_hinzu(rg.lade(REGELN, VORLAGE), ids, str(body.get("regel") or ""))
    except ValueError as e:
        return web.json_response({"fehler": str(e)}, status=400)
    if not bericht["muster"]:
        return web.json_response({"fehler": "Nichts hinzuzufügen – die Entitäten stehen schon in dieser Regel"}, status=409)
    try:
        antwort = _ersetze_regeln(neu, "entitaeten_hinzugefuegt")
    except rg.RegelFehler as e:
        return web.json_response({"fehler": str(e)}, status=400)
    _LOG.info("Entitäten in Regel %s aufgenommen: %d neue Einträge, %d schon vorhanden", body.get("regel"), bericht["muster"], bericht["schon"])
    return web.json_response({**json.loads(antwort.text), "bericht": bericht})


async def regelcheck_lesen(_request):
    t0 = time.time()
    _r, _b, daten = await _regelcheck_daten()
    if daten is None:
        return web.json_response({"befunde": [], "fehler": "Noch keine Analyse vorhanden"})
    return web.json_response({**daten, "dauer_s": round(time.time() - t0, 2)})


async def _regelcheck_variante(body):
    r, bestand, daten = await _regelcheck_daten()
    if daten is None:
        raise ValueError("Noch keine Analyse vorhanden")
    b = regelcheck.finde(daten, str(body.get("id") or ""))
    if not b:
        raise ValueError("Befund nicht mehr vorhanden – bitte neu laden")
    v = await asyncio.to_thread(regelcheck.variante_fuer, r, bestand, b, int(body.get("variante") or 0),
                                body.get("auswahl"), body.get("name"))
    return bestand, v


async def regelcheck_vorschau(request):
    """Variante eines Befunds neu bewerten (Teilauswahl und Name beim Zusammenlegen)."""
    try:
        _b, v = await _regelcheck_variante(await request.json())
    except ValueError as e:
        return web.json_response({"fehler": str(e)}, status=400)
    return web.json_response(v)


async def regelcheck_uebernehmen(request):
    """Variante übernehmen – mit Sicherung der Regeln wie bei Import und Wiederherstellen."""
    body = await request.json()
    gesperrt = _ersetzen_gesperrt(body)
    if gesperrt is not None:
        return gesperrt
    try:
        bestand, v = await _regelcheck_variante(body)
        return _ersetze_regeln(regelcheck.anwenden(bestand, v), "regelcheck")
    except (rg.RegelFehler, ValueError) as e:
        return web.json_response({"fehler": str(e)}, status=400)


async def muster_verdichten(request):
    """Punkt 171: Platzhalter-Muster für eine Auswahl von Entity-IDs."""
    body = await request.json()
    r = await asyncio.to_thread(Z.probelauf, None, False)
    if not r:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    return web.json_response(await asyncio.to_thread(optimierung.verdichte, list(body.get("ids") or []), r))


async def entitaet_liste(_request):
    """Punkte 172/173: kompakte Liste aller Entitäten für Autovervollständigung und „Regel für …“ –
    [entity_id, Zeilen je Tag, nicht verwaist (1/0; glob-Regeln treffen auch Deaktivierte), Zähler (1/0), device_class, Status]."""
    r = await asyncio.to_thread(Z.probelauf, None, False)
    if not r:
        return web.json_response({"e": []})
    return web.json_response({"e": [[e["entity_id"], e["rows_24h"] or 0, int(not rg.ist_verwaist(e["status"])),
                                     int((e.get("state_class") or "").startswith("total")), e.get("device_class") or "", e["status"]]
                                    for e in r["entitaeten"]]})


async def regel_pruefen(request):
    """Punkt 54: Warnungen vor dem Speichern einer Regel (Energie-Dashboard, Zähler, kurze Kurzzeit, Helfer, breite Event-Muster)."""
    body = await request.json()
    regel = rg.normalisiere({"regeln": [body], "events": {}})["regeln"][0]
    pl = await asyncio.to_thread(Z.probelauf, None, False)
    if not pl:
        return web.json_response({"warnungen": []})
    ktx = await asyncio.to_thread(warnungen.kontext, HA_CONFIG)
    return web.json_response({"warnungen": await asyncio.to_thread(warnungen.pruefe_regel, regel, pl, ktx)})


async def lts_ohne(_request):
    if not os.path.exists(CACHE):
        return web.json_response([])
    import sqlite3
    con = sqlite3.connect(f"file:{CACHE}?mode=ro", uri=True)
    z = [dict(zip(("statistic_id", "source", "rows", "in_registry"), x))
         for x in con.execute("SELECT * FROM lts_ohne_entitaet ORDER BY rows DESC")]
    con.close()
    return web.json_response(z)


# ---------------------------------------------------------------- Löschlauf (Stufe A)

def _loesch_optionen():
    opt = optionen()
    return (bool(opt.get("loeschen_freigegeben")), int(opt.get("loeschen_max_zeilen") or 5_000_000),
            int(opt.get("loeschen_max_zeilen_b") or 2_000_000),     # Punkt 82: eigene Grenze für Stufe B
            int(opt.get("loeschen_max_zeilen_attr") or 2_000_000))  # Punkt 295: eigene Grenze fürs Abtrennen der Attribute


def _pkd_wirksam():
    """Punkt 103 (0.4.8): Die configuration.yaml hat Vorrang; die App-Option wirkt nur, wenn sie kleiner ist (0 = Wert der Datei)."""
    yaml = analyse.lies_purge_keep_days(f"{HA_CONFIG}/configuration.yaml")
    opt = int(optionen().get("purge_keep_days") or 0)
    return min(opt, yaml) if opt else yaml


def _aktuelle_pkd():
    """purge_keep_days, wie die nächste Analyse ihn nähme (Punkt 83) – nach der Regel aus Punkt 103."""
    return _pkd_wirksam()


_PLAN_LAUFEND = {}     # Punkt 383: laufende Plan-Berechnungen je Schlüssel


async def _loesch_plan(request_or_regel, ausnahme=None):
    """Löschplan; Punkt 383: Fragen App-Oberfläche, Status der Integration und Start des Laufs gleichzeitig nach demselben Plan
    (gleiche Regel und Ausnahme, gleicher Stand von Analyse, Regeln, Optionen und Job), rechnet nur die erste Anfrage; die übrigen
    warten auf dasselbe Ergebnis und bekommen eine eigene Kopie. Bisher rechneten nach jeder Analyse zwei bis drei Berechnungen
    zu je 10–20 s gleichzeitig und bremsten sich gegenseitig."""
    regel = request_or_regel if isinstance(request_or_regel, (str, type(None))) else (request_or_regel.query.get("regel") or None)
    if ausnahme is None:   # Punkt 53: einmalige Ausnahme über der Obergrenze, vom Nutzer bestätigt
        ausnahme = not isinstance(request_or_regel, (str, type(None))) and request_or_regel.query.get("ausnahme") == "1"
    schl = (regel, bool(ausnahme), Z.mtime(CACHE), Z.mtime(ATTR), Z.mtime(REGELN), Z.mtime(OPTIONEN_PFAD), (Z.job or {}).get("art"), bool(Z.lauf))
    laufend = _PLAN_LAUFEND.get(schl)
    if laufend is not None:
        laufend["mit"] += 1
        p = await asyncio.shield(laufend["aufgabe"])
        return copy.deepcopy(p)     # eigene Kopie: Aufrufer ergänzen den Plan teils (z. B. analyse_vorher)
    eintrag = {"aufgabe": asyncio.ensure_future(_loesch_plan_rechnen(regel, ausnahme)), "mit": 0}
    _PLAN_LAUFEND[schl] = eintrag
    eintrag["aufgabe"].add_done_callback(lambda _t: _PLAN_LAUFEND.pop(schl, None) if _PLAN_LAUFEND.get(schl) is eintrag else None)
    p = await asyncio.shield(eintrag["aufgabe"])
    # Haben andere mitgewartet, bekommt auch die erste Anfrage eine Kopie – das Original bleibt für deren Kopien unverändert
    return copy.deepcopy(p) if eintrag["mit"] else p


async def _loesch_plan_rechnen(regel, ausnahme):
    uhr = _Stoppuhr("Plan")                                   # Punkt 108: langsame Schritte ins Log
    pl = await asyncio.to_thread(Z.probelauf, None, False)   # ohne passive Regeln, Zeitraum = purge_keep_days
    uhr("Probelauf")
    if not pl:
        return None
    frei, grenze, grenze_b, grenze_attr = _loesch_optionen()
    stufe_b = await asyncio.to_thread(_integration_da)
    uhr("Integration prüfen (HA-API)")
    exakt = stufe_b and await asyncio.to_thread(_integration_exakt)       # Punkt 121
    p = await asyncio.to_thread(loeschen.plan, pl, CACHE, grenze, regel, stufe_b, bool(ausnahme), grenze_b, exakt, grenze_attr)
    uhr("Löschplan")
    p["freigegeben"] = frei
    pkd = await asyncio.to_thread(_aktuelle_pkd)
    p["sperren"] = loeschen.sperren(p, frei, Z.job, os.environ.get("SUPERVISOR_TOKEN"), pkd)
    # Läufe aus HA analysieren bei altem Stand vorher selbst (Punkt 83) – dafür keine Sperre wegen der Analyse
    p["sperren_auto"] = loeschen.sperren(p, frei, Z.job, os.environ.get("SUPERVISOR_TOKEN"), pkd, analyse_pruefen=False)
    if _info(CACHE).get("db_identity") != datenbank.identitaet(datenbank.ziel(optionen())):
        for key in ("sperren", "sperren_auto"):
            p[key].append("Datenbankverbindung geändert – vor dem Löschen neu analysieren.")
    if datenbank.ziel(optionen()) == "mariadb" and not exakt:
        for key in ("sperren", "sperren_auto"):
            p[key].append("MariaDB-Löschläufe benötigen die UGSo-Integration mit purge_states.")
    # Punkt 302: Recorder-Schema nicht freigegeben → jeder Löschlauf gesperrt (manuell, aus HA, Nachtlauf), Analysen laufen weiter
    p["schema"] = await asyncio.to_thread(_schema_befund)
    if p["schema"]["befund"]:
        p["sperren"].insert(0, p["schema"]["befund"]["text"])
        p["sperren_auto"].insert(0, p["schema"]["befund"]["text"])
    uhr("Recorder-Schema prüfen")
    # Punkt 126: mit Grenze lokale Mitternacht (exakt) gilt auch eine Analyse vom Vortag als veraltet
    p["analyse_veraltet"] = loeschen.analyse_veraltet(p["analyse_zeit"], p["purge_keep_days"], pkd, loeschen.ANALYSE_FRISCH_S, exakt=p.get("exakt", False))
    # Punkt 110 (0.4.9): während eines Backups startet kein neuer Lauf (manuell und aus HA)
    bk = await asyncio.to_thread(loeschen.backup_laeuft, os.environ.get("SUPERVISOR_TOKEN"))
    uhr("Backup prüfen")
    p["backup"] = bk[1] if bk[0] else None
    if bk[0] and not Z.lauf:
        text = f"Backup läuft ({bk[1]}) – der Löschlauf startet erst danach."
        p["sperren"].append(text)
        p["sperren_auto"].append(text)
    regel_daten = rg.lade(REGELN, VORLAGE)
    p["regel_namen"] = {r["id"]: r["name"] for r in regel_daten["regeln"]}
    p["verwaist_ungedeckt"] = loeschen.verwaist_ungedeckt(pl, regel_daten)
    p["nicht_ausgefuehrt"] = _nicht_ausgefuehrt(pl, regel_daten, p["stufe_b"])
    try:   # Punkt 54: Risiken dieses Laufs
        ktx = await asyncio.to_thread(warnungen.kontext, HA_CONFIG)
        uhr("Energie- und Helfer-Quellen")
        p["risiken"] = warnungen.risiken_plan(p, pl, ktx)
    except Exception:  # noqa: BLE001 – Warnungen sind Zusatz, der Plan soll trotzdem kommen
        _LOG.exception("Risiken des Plans nicht ermittelt")
        p["risiken"] = []
    laeufe = await asyncio.to_thread(loeschen.protokolle, LAEUFE, 1, Z.lauf.start if Z.lauf else None)
    uhr("Löschprotokoll")
    # Punkt 303 (geschlossen 26.11.): Prognose für den Status der Integration über den Zeitraum der Option prognose_jahre
    # (wie der Statusbericht), nicht über purge_keep_days; der Löschplan selbst bleibt bei purge_keep_days
    try:
        pp = await asyncio.to_thread(Z.probelauf, _prognose_ziel(), False) or pl
    except Exception:  # noqa: BLE001 – Prognose ist Zusatz, der Plan soll trotzdem kommen
        _LOG.exception("Prognose für den Status nicht berechnet")
        pp = pl
    uhr("Prognose (Zeitraum der Option)")
    p["prognose_bytes"] = (pp.get("summe") or {}).get("prognose_bytes")      # für den Status der Integration
    p["prognose_tage"] = (pp.get("stand") or {}).get("ziel_tage")
    p["letzter_lauf"] = {k: laeufe[0].get(k) for k in ("start", "ende", "status", "geloescht", "geplant_zeilen", "nur_regel", "fehler", "backup_warte_s")} if laeufe else None
    return p


async def loesch_plan(request):
    p = await _loesch_plan(request)
    if p is None:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    return web.json_response(p)


async def loesch_zaehlvorschau(request):
    """Explicit, bounded short-term preview; never start the deletion worker."""
    try:
        data = await request.json()
    except (ValueError,TypeError):
        return web.json_response({'fehler':'Ungültige JSON-Auswahl.'},status=400)
    if not isinstance(data,dict) or set(data) != {'name','vor_ts'}:
        return web.json_response({'fehler':'Nur name und vor_ts sind für die Zählvorschau erlaubt.'},status=400)
    if Z.job or Z.lauf:
        return web.json_response({'fehler':'Zählvorschau wartet, bis der laufende Job beendet ist.'},status=409)
    try:
        result = await asyncio.to_thread(loeschen.zaehlvorschau_kurz,
            data['name'],data['vor_ts'],os.environ.get('SUPERVISOR_TOKEN'))
    except loeschen.LoeschFehler as exc:
        return web.json_response({'fehler':str(exc)},status=409)
    except Exception:
        # Do not expose headers, credentials, connection details or request bodies.
        return web.json_response({'fehler':'Zählvorschau fehlgeschlagen; kein Löschlauf gestartet.'},status=502)
    return web.json_response(result)


async def loesch_start(request):
    body = await request.json()
    p = await _loesch_plan(body.get("regel") or None, bool(body.get("ausnahme")))
    if p is None:
        return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=404)
    if p["sperren"]:
        return web.json_response({"fehler": " ".join(p["sperren"])}, status=409)
    if body.get("kennung") != p["kennung"]:
        return web.json_response({"fehler": "Der Plan hat sich seit der Anzeige geändert (Regeln oder Analyse) – bitte neu laden und erneut prüfen."}, status=409)
    if not await _starte_lauf(p, "manuell"):
        return web.json_response({"fehler": "Es läuft bereits ein Job"}, status=409)
    return web.json_response({"gestartet": True, "job": Z.job}, status=202)


async def _starte_lauf(p, ausgeloest):
    db = datenbank.ziel(optionen())
    lauf = loeschen.Lauf(p, db, LAEUFE, os.environ.get("SUPERVISOR_TOKEN"), ausgeloest, attr_pfad=ATTR, cache_pfad=CACHE)   # Punkt 260

    async def danach():   # danach Protokoll aufräumen und frische Zahlen für Kacheln und Löschpotenzial
        Z.lauf = None
        await asyncio.to_thread(_protokoll_aufraeumen)
        await starte_job("beide", **BEIDE)      # Punkt 318: auch die Attribut-Analyse, sonst bleibt sie bis zur nächsten Nacht stehen

    ok = await starte_job("loeschen", lauf.fuehre_aus, {"fortschritt": lauf.fortschritt, "nur_regel": p["nur_regel"]}, danach)
    if ok:
        Z.lauf = lauf
    return ok


# ---------------------------------------------------------------- Automatik (Punkt 62): Schnittstelle für die Integration

_AUTO = {"zeit": 0, "schl": None, "p": None, "rechnet": False}
LANGSAM_S = 5
WARNUNG_S = 10      # Punkt 117 (0.4.10): erst ab hier WARNING; der Probelauf braucht nach jeder Analyse gut 5 s


def _langsam(dauer, text, *args):
    """Punkt 117: langsame Schritte ab LANGSAM_S als INFO, ab WARNUNG_S als WARNING ins Log."""
    if dauer > LANGSAM_S:
        _LOG.log(logging.WARNING if dauer > WARNUNG_S else logging.INFO, text, *args)


class _Stoppuhr:
    """Punkt 108 (0.4.9): misst Schritte; was länger als LANGSAM_S dauert, steht mit Name und Dauer im Log
    (ab 0.4.10 erst über WARNUNG_S als Warnung, Punkt 117)."""

    def __init__(self, was):
        self.was, self.t = was, time.time()

    def __call__(self, schritt):
        jetzt = time.time()
        _langsam(jetzt - self.t, "%s: Schritt „%s“ dauerte %.1f s", self.was, schritt, jetzt - self.t)
        self.t = jetzt


async def _auto_plan_rechnen(schl):
    if _AUTO["rechnet"]:
        return
    _AUTO["rechnet"] = True
    t0 = time.time()
    try:
        p = await _loesch_plan(None)
        _AUTO.update(zeit=time.time(), schl=schl, p=p)
    except Exception:  # noqa: BLE001 – der alte Stand bleibt gültig
        _LOG.exception("Status für HA: Plan nicht berechnet")
    finally:
        _AUTO["rechnet"] = False
        dauer = time.time() - t0
        _langsam(dauer, "Status für HA: Plan neu berechnet in %.1f s (die Antworten kamen solange aus dem letzten Stand)", dauer)


async def _auto_plan():
    """Plan für den Status der Integration (fragt alle 30 s, im Lauf alle 5 s).

    Ab 0.4.9 (Punkt 108) wartet die Abfrage nie auf die Neuberechnung: Ist der Stand älter als 15 s oder haben sich
    Analyse, Regeln, Optionen oder der Job geändert, rechnet ein Hintergrund-Task nach; geantwortet wird sofort mit dem
    letzten Stand. Nur ganz ohne Stand (erste Abfrage nach dem Start) wird gewartet."""
    schl = (Z.mtime(CACHE), Z.mtime(REGELN), Z.mtime(OPTIONEN_PFAD), (Z.job or {}).get("art"))
    if _AUTO["p"] is None:
        await _auto_plan_rechnen(schl)
    elif _AUTO["schl"] != schl or time.time() - _AUTO["zeit"] > 15:
        asyncio.create_task(_auto_plan_rechnen(schl))
    return _AUTO["p"]


def _info(pfad):
    """Tabelle info eines Caches (Analyse oder Attribut-Analyse) als dict, leer wenn es ihn nicht gibt."""
    if not os.path.exists(pfad):
        return {}
    import sqlite3
    con = sqlite3.connect(f"file:{pfad}?mode=ro", uri=True)
    try:
        return dict(con.execute("SELECT schluessel, wert FROM info"))
    except sqlite3.Error:
        return {}
    finally:
        con.close()


async def auto_status(request):
    _integration_kopf(request)
    uhr = _Stoppuhr("Status für HA")
    p = await _auto_plan()
    uhr("Plan (Zwischenspeicher)")
    info = _info(CACHE)
    db = datenbank.ziel(optionen())
    db_bytes = await asyncio.to_thread(analyse.db_belegt_bytes, db) if datenbank.vorhanden(db) else None
    _BERICHT["db"] = (time.time(), db_bytes)       # Punkt 376: der Statusbericht nimmt diesen Wert, statt selbst zu messen
    await _bericht_zaehler_async()
    laeufe = await asyncio.to_thread(loeschen.protokolle, LAEUFE, 1, Z.lauf.start if Z.lauf else None)
    uhr("Löschprotokoll")
    st = automatik.status(p, Z.job, Z.letzter_fehler, info, db_bytes, (p or {}).get("prognose_bytes"),
                          optionen(), laeufe, _info(ATTR), (p or {}).get("prognose_tage"), _bericht_zaehler())
    st["stand_alter_s"] = round(time.time() - _AUTO["zeit"], 1) if _AUTO["zeit"] else None
    return web.json_response(st)


# ---------------------------------------------------------------- Statusbericht (Punkt 376)

_BERICHT = {"lock": None, "zaehler": None, "geladen": False, "task": None, "nochmal": False, "db": (0, None)}
STANDARD_BERICHT = (7, 5, "zahlen")
PROGNOSE_JAHRE = 1.0      # Punkte 376/303: Prognosezeitraum von Bericht und Sensor, wie die Vorgabe der Oberfläche      # nur dieser Aufruf speist die Zähler der Sensoren
DB_BYTES_ALTER_S = 600


def _bericht_lock():
    if _BERICHT["lock"] is None:
        _BERICHT["lock"] = asyncio.Lock()
    return _BERICHT["lock"]


def _zaehler_aus(b):
    if not isinstance(b, dict):
        return None
    return {"tote_muster": (b.get("drift") or {}).get("tote_muster"), "regelcheck_rot": (b.get("regelcheck") or {}).get("rot"),
            "neu_ohne_regel": (b.get("abdeckung") or {}).get("neu_ohne_regel"), "ampel": b.get("ampel")}


def _zaehler_laden():
    b = bericht.lies_json(BERICHT)
    return _zaehler_aus(b) if ((b or {}).get("stand") or {}).get("zeitraum_tage") == STANDARD_BERICHT[0] else None


async def _bericht_zaehler_async():
    """Einmalig nach dem Start den Zwischenspeicher aus bericht.json füllen (Dateizugriff im Thread)."""
    if not _BERICHT["geladen"]:
        _BERICHT["geladen"] = True
        z = await asyncio.to_thread(_zaehler_laden)
        if _BERICHT["zaehler"] is None:
            _BERICHT["zaehler"] = z


def _bericht_zaehler():
    """Zähler für den Status der Integration – billig: nur der Zwischenspeicher im Speicher, nie eine Rechnung."""
    return _BERICHT["zaehler"]


async def _bericht_speichern(b, standard):
    """Gelieferten Bericht als bericht.json ablegen; nur der Standardbericht stellt die Zähler (Zwischenspeicher)."""
    if standard:
        _BERICHT["zaehler"] = _zaehler_aus(b)
    try:
        await asyncio.to_thread(bericht.schreibe_json, BERICHT, b)
    except OSError:
        _LOG.exception("Statusbericht konnte nicht gespeichert werden")


def _vorschlaege_rechnen(pl):
    hist = optimierung.histogramme(CACHE, ATTR)
    ktx = warnungen.kontext(HA_CONFIG)
    liste = optimierung.vorschlaege(pl, rg.lade(REGELN, VORLAGE), hist, ktx, HA_CONFIG, optimierung.lies_ignoriert(DATA), None)
    # nur, was der Bericht braucht (keine Detaildaten der Vorschläge ablegen)
    return [{k: v.get(k) for k in ("titel", "art", "anzahl", "ersparnis_bytes", "ignoriert")} for v in liste]


def _prognose_ziel():
    """Prognosezeitraum von Statusbericht und Prognose-Sensor in Tagen aus der Option prognose_jahre (Vorgabe 1 Jahr wie das Feld
    „Prognosezeitraum“ der Oberfläche, gleiche Umrechnung Jahre × 365). Ungültige Werte: Vorgabe."""
    try:
        jahre = float(optionen().get("prognose_jahre", PROGNOSE_JAHRE))
    except (TypeError, ValueError):
        jahre = PROGNOSE_JAHRE
    if not 0.5 <= jahre <= 20:
        jahre = PROGNOSE_JAHRE
    return round(jahre * 365)


def _basis_stempel(pl):
    return {"analyse_zeit": (pl.get("stand") or {}).get("analyse_zeit"), "ziel_tage": (pl.get("stand") or {}).get("ziel_tage"), "regeln_mtime": Z.mtime(REGELN), "attr_mtime": Z.mtime(ATTR),
            "struktur_mtime": Z.mtime(STRUKTUR), "ignoriert": sorted(optimierung.lies_ignoriert(DATA))}


async def _bericht_vorschlaege(pl, frisch=False):
    """Vorschläge aus bericht_basis.json, wenn der Stempel passt (Analyse, Regeln, Attribute, Struktur, Ignorier-Liste), sonst frisch
    (und neu abgelegt). Ein fehlgeschlagener Baustein (None) wird nie abgelegt und beim nächsten Mal neu versucht."""
    try:
        stempel = await asyncio.to_thread(_basis_stempel, pl)
        if not frisch:
            b = await asyncio.to_thread(bericht.lies_json, BERICHT_BASIS)
            if b and b.get("stempel") == stempel and b.get("vorschlaege") is not None:
                return b["vorschlaege"]
        vs = await asyncio.to_thread(_vorschlaege_rechnen, pl)
        await asyncio.to_thread(bericht.schreibe_json, BERICHT_BASIS, {"stempel": stempel, "vorschlaege": vs})
        return vs
    except Exception:  # noqa: BLE001 – der Bericht darf nie an einem Baustein scheitern
        _LOG.exception("Statusbericht: Vorschläge nicht berechnet")
        return None


def _lts_ohne_anzahl():
    if not os.path.exists(CACHE):
        return None
    import sqlite3
    con = sqlite3.connect(f"file:{CACHE}?mode=ro", uri=True)
    try:
        return con.execute("SELECT COUNT(*) FROM lts_ohne_entitaet").fetchone()[0]
    finally:
        con.close()


def _registry_lesen():
    with open(ENTITY_REGISTRY, encoding="utf-8") as f:
        return json.load(f)


async def _db_bytes_bericht():
    """Zuletzt von auto_status gemessener Wert (nicht älter als 10 min), sonst frisch messen."""
    zeit, wert = _BERICHT["db"]
    if wert is not None and time.time() - zeit < DB_BYTES_ALTER_S:
        return wert
    db = datenbank.ziel(optionen())
    return await asyncio.to_thread(analyse.db_belegt_bytes, db) if datenbank.vorhanden(db) else None


def _vergleich_laden(zeitraum):
    """Punkt 379: einmalig alten Stichtag übernehmen, dann den Vergleichsstand für den Zeitraum wählen (Dateizugriff, im Thread)."""
    try:
        bericht.migriere_stichtag(BERICHT_STICHTAG, BERICHT_STAENDE)
    except Exception:  # noqa: BLE001 – eine kaputte Altdatei darf den Vergleich nicht verhindern
        _LOG.exception("Statusbericht: alter Stichtag nicht übernommen")
    return bericht.vergleich_waehlen(BERICHT_STAENDE, zeitraum)


async def _bericht_eingabe(pl, vorschlaege=None, frisch=False, zeitraum=None):
    """Eingabe-Dict für bericht.baue. Jeder Baustein für sich: Fehler → Eintrag None, nie ein Abbruch.
    zeitraum bestimmt den Vergleichsstand (Punkt 379), ohne Angabe der des Standardberichts."""
    e = {"probelauf": pl, "zuwachs_pfad": ZUWACHS, "app_version": APP["version"]}
    e["vorschlaege"] = vorschlaege if vorschlaege is not None else await _bericht_vorschlaege(pl, frisch)

    async def baustein(name, fn):
        try:
            e[name] = await fn()
        except Exception:  # noqa: BLE001
            _LOG.exception("Statusbericht: Baustein %s nicht berechnet", name)
            e[name] = None

    async def regelcheck_f():        # immer über den Zwischenspeicher mit Live-Stand – passt so zu den toten Mustern
        _r, _b, daten = await _regelcheck_daten()
        return (daten or {}).get("zusammenfassung")

    async def tote_f():
        bestand_, bz, _z, _da = await _tote_befund()
        return tote.finde(bestand_, bz)

    async def laeufe_f():
        return await asyncio.to_thread(loeschen.protokolle, LAEUFE, 1000, Z.lauf.start if Z.lauf else None)

    async def registry_f():
        return await asyncio.to_thread(_registry_lesen)

    async def regeln_f():
        return await asyncio.to_thread(rg.lade, REGELN, VORLAGE)

    async def lts_f():
        return await asyncio.to_thread(_lts_ohne_anzahl)

    async def stichtag_f():
        return await asyncio.to_thread(_vergleich_laden, zeitraum or STANDARD_BERICHT[0])

    async def prog_b():
        return (pl.get("summe") or {}).get("prognose_bytes")

    async def prog_t():
        return (pl.get("stand") or {}).get("ziel_tage")

    for name, fn in (("regelcheck", regelcheck_f), ("tote", tote_f), ("db_bytes", _db_bytes_bericht), ("laeufe", laeufe_f),
                     ("registry", registry_f), ("regeln", regeln_f), ("lts_ohne", lts_f), ("stichtag", stichtag_f),
                     ("prognose_bytes", prog_b), ("prognose_tage", prog_t)):
        await baustein(name, fn)
    return e


async def _standardbericht(pl, vorschlaege=None, e=None):
    """Standardbericht (7 Tage, nur Zahlen) rechnen und als Zähler-Quelle ablegen; ersetzt bericht.json nicht bei Fehlern."""
    if e is None:
        e = await _bericht_eingabe(pl, vorschlaege)
    b = await asyncio.to_thread(bericht.baue, e, *STANDARD_BERICHT, bericht.schwellen_aus_optionen(optionen()))
    await _bericht_speichern(b, True)
    return b


async def _bericht_vorberechnung():
    """Hintergrund: teure Bausteine ablegen, danach Standardbericht für die Zähler. Wird eine Analyse während der Rechnung fertig
    (Flag „nochmal“), rechnet die Schleife erneut. Fehler werden nur geloggt."""
    try:
        while True:
            _BERICHT["nochmal"] = False
            try:
                pl = await asyncio.to_thread(Z.probelauf, _prognose_ziel(), False)
                if pl:
                    vs = await _bericht_vorschlaege(pl, True)
                    async with _bericht_lock():
                        e = await _bericht_eingabe(pl, vs)
                        try:
                            b = await _standardbericht(pl, e=e)
                        except Exception:  # noqa: BLE001 – Tagesstand trotzdem sichern, dann ohne Kennzahlen
                            _LOG.exception("Statusbericht: Standardbericht fehlgeschlagen")
                            b = None
                        # Punkt 379: Tagesstand nach jeder erfolgreichen Analyse; die Vergleichsbasis (vor heute) ist schon gewählt.
                        # Punkt 380: erst nach dem Standardbericht, damit dessen Kennzahlen im Stand landen.
                        try:
                            await asyncio.to_thread(bericht.stand_sichern, BERICHT_STAENDE, bericht.stichtag_neu(e, b=b))
                        except Exception:  # noqa: BLE001 – ohne Tagesstand fehlt nur der spätere Vergleich
                            _LOG.exception("Statusbericht: Tagesstand nicht gespeichert")
            except Exception:  # noqa: BLE001 – Vorberechnung ist Zusatz, die Analyse bleibt gültig
                _LOG.exception("Statusbericht: Vorberechnung fehlgeschlagen")
            if not _BERICHT["nochmal"]:
                return
    finally:
        _BERICHT["task"] = None


def _bericht_vorberechnen():
    """Nach einer erfolgreichen Analyse oder Attribut-Analyse starten; läuft schon eine, rechnet sie danach noch einmal."""
    t = _BERICHT["task"]
    if t is not None and not t.done():
        _BERICHT["nochmal"] = True
        return
    _BERICHT["task"] = asyncio.create_task(_bericht_vorberechnung())      # Referenz merken, sonst kann die Task eingesammelt werden


def _bericht_parameter(q):
    """(zeitraum_tage, top_n, details, stichtag_setzen) aus der Query; ValueError mit Text bei ungültigen Werten.
    stichtag_setzen wird seit Punkt 379 nur noch geprüft und nicht mehr ausgewertet (still ignoriert, Kompatibilität)."""
    def zahl(name, vorgabe, lo, hi):
        roh = q.get(name)
        if roh is None or roh == "":
            return vorgabe
        try:
            w = int(roh)
        except ValueError:
            raise ValueError(f"{name} muss eine ganze Zahl sein") from None
        if not lo <= w <= hi:
            raise ValueError(f"{name} muss zwischen {lo} und {hi} liegen")
        return w
    details = q.get("details", "zahlen")
    if details not in ("zahlen", "ids"):
        raise ValueError("details muss zahlen oder ids sein")
    setzen = q.get("stichtag_setzen", "0")
    if setzen not in ("0", "1"):
        raise ValueError("stichtag_setzen muss 0 oder 1 sein")
    return zahl("zeitraum_tage", 7, 1, 90), zahl("top_n", 5, 1, 50), details, setzen == "1"


async def auto_bericht(request):
    """Punkt 376: Statusbericht für die wöchentliche Mail der Integration (Schlüsselschutz über nur_ingress)."""
    try:
        zeitraum, top_n, details, _setzen = _bericht_parameter(request.query)    # Punkt 379: _setzen ohne Wirkung
    except ValueError as f:
        return web.json_response({"fehler": str(f)}, status=400)
    t = _BERICHT["task"]
    if t is not None and not t.done():       # läuft die Vorberechnung, nicht doppelt rechnen: auf sie warten (vor dem Lock)
        try:
            await asyncio.shield(t)
        except Exception:  # noqa: BLE001 – Fehler der Vorberechnung sind dort geloggt
            pass
    try:
        async with _bericht_lock():        # gleichzeitige Aufrufe rechnen nicht doppelt
            pl = await asyncio.to_thread(Z.probelauf, _prognose_ziel(), False)
            if not pl:
                return web.json_response({"fehler": "Noch keine Analyse vorhanden"}, status=409)
            e = await _bericht_eingabe(pl, zeitraum=zeitraum)
            b = await asyncio.to_thread(bericht.baue, e, zeitraum, top_n, details, bericht.schwellen_aus_optionen(optionen()))
            # Punkt 380: fertige Mail (Betreff, Text, HTML) – die Automation versendet sie nur noch
            b["mail"] = await asyncio.to_thread(bericht_mail.mail, b)
            await _bericht_speichern(b, (zeitraum, top_n, details) == STANDARD_BERICHT)
    except Exception as f:  # noqa: BLE001 – klare Antwort statt 500 ohne Text
        _LOG.exception("Statusbericht fehlgeschlagen")
        return web.json_response({"fehler": f"Statusbericht fehlgeschlagen: {f}"}, status=500)
    return web.json_response(b)


async def auto_loeschlauf(request):
    _integration_kopf(request)
    try:
        body = await request.json()
    except Exception:  # noqa: BLE001 – Aufruf ohne Body
        body = {}
    if not optionen().get("automatik_freigegeben"):
        return web.json_response({"gestartet": False, "sperren": [automatik.AUTOMATIK_AUS]}, status=409)
    regel = body.get("regel") or None
    p = await _loesch_plan(regel, False)
    if p is None:
        return web.json_response({"gestartet": False, "sperren": ["Noch keine Analyse vorhanden."]}, status=409)
    if p["sperren_auto"]:
        return web.json_response({"gestartet": False, "sperren": p["sperren_auto"]}, status=409)
    if p["analyse_veraltet"]:
        # Punkt 83: Analyse älter als 6 h oder purge_keep_days geändert – erst analysieren, dann mit frischem Plan löschen
        grund = p["analyse_veraltet"]
        if not await starte_job("analyse", danach=lambda: _auto_lauf_nach_analyse(regel, grund)):
            return web.json_response({"gestartet": False, "sperren": ["Es läuft bereits ein Job."]}, status=409)
        _AUTO["zeit"] = 0
        _LOG.info("Lauf aus HA: zuerst Analyse (%s)", grund)
        return web.json_response({"gestartet": True, "analyse_vorher": True, "grund": grund, "plan": None, "risiken": []}, status=202)
    if not await _starte_lauf(p, "automatik"):
        return web.json_response({"gestartet": False, "sperren": ["Es läuft bereits ein Job."]}, status=409)
    _AUTO["zeit"] = 0
    st = automatik.status(p, Z.job, None, {}, None, None, optionen(), [])
    return web.json_response({"gestartet": True, "plan": st["plan"], "risiken": [r["text"] for r in p.get("risiken", [])]}, status=202)


async def _auto_lauf_nach_analyse(regel, grund):
    """Punkt 83: nach der vorgeschalteten Analyse den Lauf mit frischem Plan starten. Darf er nicht starten, steht das im
    Löschprotokoll (Status „nicht gestartet“) – die Integration meldet dann trotzdem ugso_mariadb_hygiene_lauf_beendet."""
    _AUTO["zeit"] = 0
    p, gruende = None, []
    if not (Z.letzter_job or {}).get("ok"):
        gruende = [f"Die vorgeschaltete Analyse ist fehlgeschlagen ({Z.letzter_fehler or 'ohne Meldung'})."]
    else:
        p = await _loesch_plan(regel, False)
        if p is None:
            gruende = ["Noch keine Analyse vorhanden."]
        elif p["sperren_auto"] or p["analyse_veraltet"]:
            gruende = p["sperren_auto"] or [p["analyse_veraltet"]]
    if not gruende:
        p["analyse_vorher"] = True
        if await _starte_lauf(p, "automatik"):
            return
        gruende = ["Es läuft bereits ein Job."]
    _LOG.warning("Lauf aus HA nach der Analyse (%s) nicht gestartet: %s", grund, " ".join(gruende))
    await asyncio.to_thread(loeschen.protokoll_nicht_gestartet, LAEUFE, "automatik", gruende, p)
    _AUTO["zeit"] = 0


async def auto_analyse(_request):
    ok = await starte_job("analyse")
    _AUTO["zeit"] = 0
    return web.json_response({"gestartet": ok, "sperren": [] if ok else ["Es läuft bereits ein Job."]}, status=202 if ok else 409)


async def auto_attribut_analyse(_request):
    """ab 0.4.1 (Punkt 65): Attribut-Analyse aus HA heraus (Knopf, Dienst, Automation) – lesend, ohne Automatik-Schalter."""
    ok = await starte_job("attribute")
    _AUTO["zeit"] = 0
    return web.json_response({"gestartet": ok, "sperren": [] if ok else ["Es läuft bereits ein Job."]}, status=202 if ok else 409)


async def auto_abbrechen(_request):
    if not Z.lauf:
        return web.json_response({"abbruch": False, "sperren": ["Kein Löschlauf aktiv."]}, status=409)
    Z.lauf.abbruch = True
    return web.json_response({"abbruch": True})


async def loesch_abbrechen(_request):
    if not Z.lauf:
        return web.json_response({"fehler": "Kein Löschlauf aktiv"}, status=409)
    Z.lauf.abbruch = True
    return web.json_response({"abbruch": True})


async def loesch_protokoll(_request):
    laufend = Z.lauf.start if Z.lauf else None
    return web.json_response(await asyncio.to_thread(loeschen.protokolle, LAEUFE, 100000, laufend))


async def loesch_summe(_request):
    return web.json_response(await asyncio.to_thread(loeschen.summe_liste, LAEUFE_SUMME))


def _protokoll_aufraeumen():
    """Monatssumme nachtragen und Läufe älter als protokoll_tage löschen (Punkt 45)."""
    try:
        tage = int(optionen().get("protokoll_tage", 365) or 0)
        weg = loeschen.aufraeumen(LAEUFE, LAEUFE_SUMME, tage, Z.lauf.start if Z.lauf else None)
        if weg:
            _LOG.info("Löschprotokoll: %d Läufe älter als %d Tage entfernt", weg, tage)
    except Exception:  # noqa: BLE001 – Aufräumen darf die App nicht stören
        _LOG.exception("Löschprotokoll aufräumen fehlgeschlagen")


_INTEGRATION = {"zeit": 0, "da": False, "exakt": False, "version": None, "version_zeit": 0,   # Punkt 272: version meldet die Integration im Kopf ihrer Anfragen
                "schema": None}           # Punkt 302: Bereich freigegebener Schemas der Integration (ab 0.6.2b1 im Kopf)
INTEGRATION_FRISCH_S = 300
_HA_VERSION = {"zeit": 0, "wert": None, "befund": ""}


def _integration_kopf(request):
    """Version (Punkt 272) und Schema-Bereich (Punkt 302) aus dem Kopf einer Anfrage der Integration merken."""
    v = request.headers.get("X-DBH-Integration-Version")     # ab 0.5.6b16
    if v:
        _INTEGRATION.update(version=v[:40], version_zeit=time.time(),
                            schema=kompat.bereich_aus_kopf(request.headers.get(kompat.KOPF_SCHEMA)))


def _ha_version():
    """HA-Version vom Supervisor (für die Meldungen von Punkt 302), 10 Minuten zwischengespeichert; ohne Supervisor None."""
    if time.time() - _HA_VERSION["zeit"] > 600:
        try:
            wert = automatik._supervisor("/core/info")["data"]["version"]
        except Exception:  # noqa: BLE001 – Testcontainer ohne Supervisor, HA nicht erreichbar
            wert = None
        _HA_VERSION.update(zeit=time.time(), wert=wert)
    return _HA_VERSION["wert"]


def _schema_befund():
    """Punkt 302: {"schema", "quelle", "eigene_freigabe", "integration", "befund"} – befund None heißt: Löschen erlaubt."""
    db = datenbank.ziel(optionen())
    k = kompat.lade(HA_CONFIG)
    schema = kompat.schema_der_db(db)
    frisch = time.time() - _INTEGRATION["version_zeit"] < INTEGRATION_FRISCH_S
    integ = _INTEGRATION["schema"] if frisch else None
    befund = kompat.bewerte(schema, k, integ, _ha_version())
    text = befund and befund["text"]
    if text != _HA_VERSION.get("befund"):       # nur bei Änderung ins Log, nicht bei jeder Statusabfrage
        _HA_VERSION["befund"] = text
        if befund:
            _LOG.warning("Löschen gesperrt (Punkt 302): %s [%s]", befund["text"], befund["details"])
        else:
            _LOG.info("Recorder-Schema %s freigegeben (%s)", schema, k["quelle"])
    return {"schema": schema, "quelle": k["quelle"], "eigene_freigabe": k["quelle"] == "eigene",
            "app": (k["daten"] or {}).get("app"), "integration": integ, "befund": befund}


def _integration_abfragen():
    if time.time() - _INTEGRATION["zeit"] > 60:
        d = loeschen.integration_dienste(os.environ.get("SUPERVISOR_TOKEN"))
        _INTEGRATION.update(zeit=time.time(), da="purge" in d, exakt="purge_states" in d)


def _integration_da():
    """Ist die Mini-Integration (Dienst ugso_mariadb_hygiene.purge) aktiv? 60 s zwischengespeichert."""
    _integration_abfragen()
    return _INTEGRATION["da"]


def _integration_exakt():
    """Punkt 121 (0.4.12): Bietet die Integration purge_states (ab 0.4.5) – Löschen bis zur lokalen Mitternacht?"""
    _integration_abfragen()
    return _INTEGRATION["exakt"]


def _nicht_ausgefuehrt(pl, regel_daten, stufe_b=False):
    """Was ein Lauf nicht löscht (Punkt 44): Attribute (Stufe C) – ohne Integration auch Langzeit, 5-Min-Statistik, Events."""
    aktiv = [r for r in regel_daten["regeln"] if r.get("aktiv", True)]
    su = pl["summe"]
    return {"langzeit_regeln": sum(1 for r in aktiv if r.get("langzeit") not in (None, "", "unbegrenzt")),
            "attribute_regeln": sum(1 for r in aktiv if r.get("attribute") not in (None, "", "wie_kurzzeit")),
            "lts_zeilen": su.get("loeschbar_lts", 0), "kurz_zeilen": su.get("loeschbar_kurz", 0),
            "attr_bytes": su.get("loeschbar_attr_bytes"), "events_zeilen": su.get("loeschbar_events", 0), "stufe_b": stufe_b}


def _app_info():
    try:
        d = automatik._supervisor("/addons/self/info")["data"]
        APP.update(name=d.get("name"), version=d.get("version"))
    except Exception as e:  # noqa: BLE001 – nur Anzeige
        _LOG.warning("Name und Version der App nicht lesbar: %s", e)


async def beim_start(app):
    await asyncio.to_thread(_protokoll_aufraeumen)
    await asyncio.to_thread(probelauf.messwerte_setzen, STRUKTUR)   # Punkt 293: gemessene Zeilengrößen ab dem Start
    try:   # Punkt 85: Prüfung bei jedem Start (die GUI zeigt sie als Banner)
        for w in (await asyncio.to_thread(pkd_pruefung))["warnungen"]:
            _LOG.warning("%s %s", w.get("titel", ""), w["text"])
    except Exception:  # noqa: BLE001 – die Prüfung darf den Start nicht verhindern
        _LOG.exception("Prüfung purge_keep_days fehlgeschlagen")
    SCHLUESSEL["wert"] = await asyncio.to_thread(automatik.schluessel, DATA)
    if os.environ.get("SUPERVISOR_TOKEN"):   # nur im Add-on: Name/Version (Punkt 164)
        await asyncio.to_thread(_app_info)
    if os.environ.get("SUPERVISOR_TOKEN"):   # nur im Add-on: bei HA anmelden (Discovery)
        app["discovery"] = asyncio.create_task(asyncio.to_thread(automatik.melde_discovery, SCHLUESSEL["wert"]))
    app["nachtlauf"] = asyncio.create_task(nachtlauf())


def erstelle_app():
    app = web.Application(middlewares=[nur_ingress], client_max_size=4 * 1024 * 1024)
    app.add_routes([
        web.get("/", index),
        web.post("/api/database/test", database_test),
        web.static("/assets/", os.path.join(APP_DIR, "static"), show_index=False),
        web.get("/api/status", status),
        web.post("/api/analyse/abbrechen", analyse_abbrechen),
        web.post("/api/job/{art}", job_starten),
        web.get("/api/probelauf", probelauf_summe),
        web.get("/api/prognose_verlauf", prognose_verlauf),
        web.get("/api/zuwachs", zuwachs_tage),
        web.get("/api/werte", werte_lesen),
        web.get("/api/events/aufschluesselung", events_aufschluesselung),
        web.get("/api/zuwachs/events", zuwachs_events),
        web.get("/api/struktur", struktur_lesen),
        web.get("/api/entitaeten", entitaeten),
        web.get("/api/klassen", klassen),
        web.get("/api/plattformen", plattformen),
        web.get("/api/pareto", pareto),
        web.get("/api/verursacher", verursacher_lesen),
        web.get("/api/verursacher/baum", verursacher_baum),
        web.get("/api/prognose/vorhaltung", prognose_vorhaltung),
        web.get("/api/verlauf", verlauf_lesen),
        web.get("/api/export.csv", export_csv),
        web.post("/api/export.csv", export_csv),
        web.get("/api/regeln", regeln_lesen),
        web.put("/api/regeln", regeln_schreiben),
        web.post("/api/regeln/vorschau", regel_vorschau),
        web.post("/api/regeln/pruefen", regel_pruefen),
        web.get("/api/optimierungen", optimierungen),
        web.post("/api/optimierungen/ignorieren", optimierung_ignorieren),
        web.post("/api/idliste", idliste_ablegen),
        web.get("/api/regelcheck", regelcheck_lesen),
        web.post("/api/regelcheck/vorschau", regelcheck_vorschau),
        web.post("/api/regelcheck/uebernehmen", regelcheck_uebernehmen),
        web.get("/api/regeln/tote", regeln_tote),
        web.post("/api/regeln/tote/entfernen", regeln_tote_entfernen),
        web.post("/api/regeln/entitaeten_entfernen", regeln_entitaeten_entfernen),
        web.post("/api/regeln/entitaeten_hinzufuegen", regeln_entitaeten_hinzufuegen),
        web.post("/api/muster/verdichten", muster_verdichten),
        web.get("/api/entitaet_liste", entitaet_liste),
        web.get("/api/regeln/verwalten", regeln_verwalten),
        web.post("/api/regeln/zuruecksetzen", regeln_zuruecksetzen),
        web.post("/api/regeln/wiederherstellen", regeln_wiederherstellen),
        web.get("/api/regeln/export", regeln_export),
        web.post("/api/regeln/import", regeln_import),
        web.get("/api/lts_ohne_entitaet", lts_ohne),
        web.get("/api/loeschen/plan", loesch_plan),
        web.post("/api/loeschen/zaehlvorschau", loesch_zaehlvorschau),
        web.post("/api/loeschen/start", loesch_start),
        web.post("/api/loeschen/abbrechen", loesch_abbrechen),
        web.get("/api/loeschen/protokoll", loesch_protokoll),
        web.get("/api/loeschen/summe", loesch_summe),
        web.get("/api/auto/status", auto_status),
        web.get("/api/auto/bericht", auto_bericht),
        web.post("/api/auto/loeschlauf", auto_loeschlauf),
        web.post("/api/auto/analyse", auto_analyse),
        web.post("/api/auto/attribut_analyse", auto_attribut_analyse),
        web.post("/api/auto/abbrechen", auto_abbrechen),
    ])
    app.on_startup.append(beim_start)
    return app


if __name__ == "__main__":
    os.makedirs(DATA, exist_ok=True)
    web.run_app(erstelle_app(), host="0.0.0.0", port=int(os.environ.get("DBH_PORT", 8099)), access_log=None)
