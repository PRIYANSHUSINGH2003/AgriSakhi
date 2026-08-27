import sqlite3
import json
from pathlib import Path
from datetime import datetime, timezone

class Storage:
    def __init__(self, path: str):
        self.path = path
        Path(path).parent.mkdir(parents=True, exist_ok=True)
        self._init()

    def _conn(self):
        return sqlite3.connect(self.path)

    def _init(self):
        with self._conn() as con:
            con.execute("""CREATE TABLE IF NOT EXISTS conversations (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                request_id TEXT,
                query TEXT NOT NULL,
                response_json TEXT NOT NULL,
                created_at TEXT NOT NULL
            )""")
            con.execute("""CREATE TABLE IF NOT EXISTS sync_queue (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                event_type TEXT NOT NULL,
                payload_json TEXT NOT NULL,
                created_at TEXT NOT NULL,
                synced INTEGER NOT NULL DEFAULT 0
            )""")

    def save_conversation(self, request_id: str, query: str, response: dict):
        with self._conn() as con:
            con.execute(
                "INSERT INTO conversations(request_id, query, response_json, created_at) VALUES (?,?,?,?)",
                (request_id, query, json.dumps(response, ensure_ascii=False), datetime.now(timezone.utc).isoformat()),
            )

    def recent(self, limit: int = 12) -> list[dict]:
        with self._conn() as con:
            rows = con.execute(
                "SELECT request_id, query, response_json, created_at FROM conversations ORDER BY id DESC LIMIT ?", (limit,)
            ).fetchall()
        return [
            {"request_id": r[0], "query": r[1], "response": json.loads(r[2]), "created_at": r[3]}
            for r in rows
        ]
