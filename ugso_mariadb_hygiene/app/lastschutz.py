"""Cooperative analysis limits. These are not a host CPU quota."""
from contextlib import contextmanager
from contextvars import ContextVar
import threading
import time


class AnalyseGestoppt(Exception):
    pass


AKTIV = ContextVar('ugso_analysis_limits', default=None)


class Grenzen:
    def __init__(self, stop=None):
        self.stop = stop if stop is not None else threading.Event()
        self.start = time.monotonic()
        self.pause = 0.5
        self.verbindungen = []

    def pruefen(self):
        if self.stop.is_set():
            raise AnalyseGestoppt('Analyse abgebrochen; abgeschlossene Ergebnisse bleiben erhalten.')
        if time.monotonic() - self.start >= 180:
            raise AnalyseGestoppt('Analyse nach drei Minuten beendet; keine automatische Wiederholung.')

    def vor_abfrage(self):
        self.pruefen()
        self.stop.wait(min(self.pause, max(0, 180 - (time.monotonic() - self.start))))
        self.pruefen()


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
