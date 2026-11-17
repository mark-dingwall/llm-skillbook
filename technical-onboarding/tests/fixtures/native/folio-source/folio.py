"""Folio: a synchronous, in-process import queue with a file-backed receipt ledger."""
from collections import deque
import json
from pathlib import Path

class Intake:
    def __init__(self):
        self.pending = deque()
        self.seen = set()

    def submit(self, record_id, text):
        if not text.strip():
            raise ValueError("empty record")
        if record_id in self.seen:
            return None
        self.seen.add(record_id)
        self.pending.append((record_id, text))
        return record_id

class Ledger:
    def __init__(self, path):
        self.path = Path(path)

    def append(self, item):
        self.path.parent.mkdir(parents=True, exist_ok=True)
        with self.path.open("a", encoding="utf-8") as stream:
            stream.write(json.dumps(item) + "\n")

    def entries(self):
        if not self.path.exists():
            return []
        return [json.loads(line) for line in self.path.read_text().splitlines()]

def drain_one(intake, ledger):
    if not intake.pending:
        return None
    record_id, text = intake.pending.popleft()
    item = {"id": record_id, "text": text.strip().upper()}
    ledger.append(item)
    return record_id
