"""One app-owned HA connection; project processes retain their isolation."""
import json
import os
from pathlib import Path
import secrets
import socket
import subprocess
import threading


class SharedHA:
    def __init__(self, root):
        self.root = Path(root)
        self.lock = threading.RLock()
        self.process = None
        self.config = None
        self.secret = secrets.token_urlsafe(32)
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            self.port = listener.getsockname()[1]
        self.state = {'connected': False, 'ready': False, 'clients': 0}

    def ensure(self, config):
        with self.lock:
            if self.process is None or self.process.poll() is not None or self.config != config:
                self.close()
                listening = threading.Event()
                self.process = subprocess.Popen(
                    ['node', str(self.root / 'runtime' / 'ha-hub-run.mjs')],
                    stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.PIPE,
                    text=True, encoding='utf-8',
                    creationflags=subprocess.CREATE_NO_WINDOW if os.name == 'nt' else 0)
                process = self.process
                process.stdin.write(json.dumps({'config': config, 'port': self.port, 'secret': self.secret}) + '\n')
                process.stdin.flush()
                self.config = dict(config)

                def collect():
                    for line in process.stdout:
                        try:
                            message = json.loads(line)
                            if self.process is not process:
                                continue
                            if message.get('type') == 'status':
                                self.state = message['status']
                            elif message.get('type') == 'listening':
                                listening.set()
                        except (ValueError, KeyError):
                            continue

                threading.Thread(target=collect, daemon=True).start()
                # Consume stderr without exposing configuration or credentials.
                def discard_errors():
                    for _ in process.stderr:
                        pass

                threading.Thread(target=discard_errors, daemon=True).start()
                if not listening.wait(10) or process.poll() is not None:
                    self.close()
                    raise ValueError('Zentrale HA-Verbindung konnte nicht gestartet werden.')
            return {**config, 'shared': {'port': self.port, 'secret': self.secret}}

    def status(self):
        with self.lock:
            return {**self.state, 'running': self.process is not None and self.process.poll() is None}

    def close(self):
        with self.lock:
            process, self.process = self.process, None
            if process is not None:
                if process.poll() is None:
                    process.terminate()
                    try:
                        process.wait(timeout=5)
                    except subprocess.TimeoutExpired:
                        process.kill()
                        process.wait(timeout=5)
                for stream in (process.stdin, process.stdout, process.stderr):
                    if stream and not stream.closed:
                        stream.close()
            self.state = {'connected': False, 'ready': False, 'clients': 0}
