import os
import sqlite3
from contextlib import contextmanager
from pathlib import Path
from typing import Iterator

DEFAULT_DB_PATH = Path(__file__).resolve().parent.parent / "rhythmflow.db"

SCHEMA = """
CREATE TABLE IF NOT EXISTS scores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    track_hash TEXT NOT NULL,
    player TEXT NOT NULL,
    score INTEGER NOT NULL,
    total_notes INTEGER NOT NULL,
    perfect INTEGER NOT NULL,
    good INTEGER NOT NULL,
    miss INTEGER NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_scores_track_score ON scores (track_hash, score DESC);
"""


def get_db_path() -> str:
    return os.environ.get("RHYTHMFLOW_DB", str(DEFAULT_DB_PATH))


@contextmanager
def connect() -> Iterator[sqlite3.Connection]:
    conn = sqlite3.connect(get_db_path())
    conn.row_factory = sqlite3.Row
    try:
        conn.executescript(SCHEMA)
        yield conn
        conn.commit()
    finally:
        conn.close()


def insert_score(entry: dict) -> None:
    with connect() as conn:
        conn.execute(
            "INSERT INTO scores (track_hash, player, score, total_notes, perfect, good, miss) "
            "VALUES (:track_hash, :player, :score, :total_notes, :perfect, :good, :miss)",
            entry,
        )


def top_scores(track_hash: str, limit: int) -> list[dict]:
    with connect() as conn:
        rows = conn.execute(
            "SELECT track_hash, player, score, total_notes, perfect, good, miss "
            "FROM scores WHERE track_hash = ? ORDER BY score DESC, id ASC LIMIT ?",
            (track_hash, limit),
        ).fetchall()
    return [dict(row) for row in rows]
