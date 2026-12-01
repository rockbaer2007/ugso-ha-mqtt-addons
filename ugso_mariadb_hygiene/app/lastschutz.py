"""Cooperative analysis limits. These are not a host CPU quota."""
from contextlib import contextmanager
from contextvars import ContextVar
import logging
import threading
import time


class AnalyseGestoppt(Exception):
    pass


AKTIV = ContextVar('ugso_analysis_limits', default=None)
ABSCHNITT_S = 180
ERHOLUNG_S = 30
_LOG = logging.getLogger('lastschutz')


class Grenzen:
    def __init__(self, stop=None):
        self.stop = stop if stop is not None else threading.Event()
        self.start = time.monotonic()
        self.pause = 0.5
        self.verbindungen = []
        self.automatisch = False
        self.fortschritt = None

    def pruefen(self):
        if self.stop.is_set():
            raise AnalyseGestoppt('Analyse abgebrochen; abgeschlossene Ergebnisse bleiben erhalten.')
        if time.monotonic() - self.start >= ABSCHNITT_S:
            if not self.automatisch:
                raise AnalyseGestoppt('Analyse nach drei Minuten beendet; keine automatische Wiederholung.')
            # Only the bounded MariaDB main scan opts in. This does not retry
            # failed SQL, clear checkpoints or start another concurrent job.
            if self.fortschritt is not None:
                self.fortschritt['pause_s'] = ERHOLUNG_S
            _LOG.info('Hauptanalyse: %s Sekunden Entlastungspause; danach automatisch weiter.', ERHOLUNG_S)
            try:
                if self.stop.wait(ERHOLUNG_S):
                    raise AnalyseGestoppt('Analyse abgebrochen; abgeschlossene Ergebnisse bleiben erhalten.')
                self.start = time.monotonic()
                _LOG.info('Hauptanalyse: automatisch fortgesetzt; gleicher Job und Prüfpunkt.')
            finally:
                if self.fortschritt is not None:
                    self.fortschritt.pop('pause_s', None)

    def vor_abfrage(self):
        self.pruefen()
        self.stop.wait(min(self.pause, max(0, ABSCHNITT_S - (time.monotonic() - self.start))))
        self.pruefen()


@contextmanager
def automatische_hauptanalyse(fortschritt):
    """Keep one bounded main scan running across interruptible rest periods."""
    grenzen = AKTIV.get()
    if grenzen is None:
        yield
        return
    alt = grenzen.automatisch, grenzen.fortschritt
    grenzen.automatisch, grenzen.fortschritt = True, fortschritt
    try:
        yield
    finally:
        grenzen.automatisch, grenzen.fortschritt = alt
        # A following attribute phase gets its own full budget. It does not
        # inherit automatic continuation or the elapsed main-analysis time.
        grenzen.start = time.monotonic()


@contextmanager
def begrenzt(stop=None):
    grenzen = Grenzen(stop)
    token = AKTIV.set(grenzen)
    try:
        yield grenzen
    finally:
        # Do not drain an unfinished streaming cursor when stopping a scan.
        try:
            for con in grenzen.verbindungen:
                if con.open:
                    con.close()
        finally:
            AKTIV.reset(token)
