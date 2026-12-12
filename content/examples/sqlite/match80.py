"""Explore SQLite query plans and WAL snapshots on a disposable Match 80 database."""

import sqlite3
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory


SCORECARD = """
    SELECT ball_no, runs
    FROM score_events
    WHERE match_id = ? AND over_no = ?
    ORDER BY ball_no
"""


def show_plan(connection, title):
    print(f"\n{title}")
    for _, _, _, detail in connection.execute("EXPLAIN QUERY PLAN " + SCORECARD, (80, 10)):
        print(" ", detail)


def ball_four(connection):
    return connection.execute(
        "SELECT runs FROM score_events WHERE match_id = 80 AND over_no = 10 AND ball_no = 4"
    ).fetchone()[0]


def main():
    with TemporaryDirectory(prefix="sqlite-match80-") as directory:
        db = Path(directory) / "match80.sqlite"
        with closing(sqlite3.connect(db, isolation_level=None)) as writer:
            mode = writer.execute("PRAGMA journal_mode=WAL").fetchone()[0]
            assert mode == "wal"
            writer.execute("PRAGMA synchronous=FULL")
            writer.execute("PRAGMA wal_autocheckpoint=0")
            writer.execute("""CREATE TABLE score_events (
                id INTEGER PRIMARY KEY,
                match_id INTEGER NOT NULL,
                over_no INTEGER NOT NULL,
                ball_no INTEGER NOT NULL,
                runs INTEGER NOT NULL CHECK (runs >= 0)
            )""")
            writer.execute("BEGIN")
            writer.executemany(
                "INSERT INTO score_events(match_id, over_no, ball_no, runs) VALUES (?, ?, ?, ?)",
                ((match, over, ball, 4 if (match, over, ball) == (80, 10, 4) else ball % 3)
                 for match in range(1, 121) for over in range(1, 13) for ball in range(1, 7)),
            )
            writer.execute("COMMIT")

            show_plan(writer, "1. No suitable index")
            writer.execute("CREATE INDEX delivery ON score_events (match_id, over_no, ball_no)")
            show_plan(writer, "2. Index and table lookups")
            writer.execute("DROP INDEX delivery")
            writer.execute("CREATE INDEX delivery_cover ON score_events (match_id, over_no, ball_no, runs)")
            show_plan(writer, "3. Covering index")
            writer.execute("PRAGMA wal_checkpoint(TRUNCATE)")

            with closing(sqlite3.connect(db, isolation_level=None)) as reader_a:
                reader_a.execute("BEGIN")
                assert ball_four(reader_a) == 4
                writer.execute("BEGIN IMMEDIATE")
                writer.execute(
                    "UPDATE score_events SET runs = 2 WHERE match_id = 80 AND over_no = 10 AND ball_no = 4"
                )
                writer.execute("COMMIT")
                with closing(sqlite3.connect(db, isolation_level=None)) as reader_b:
                    assert ball_four(reader_a) == 4
                    assert ball_four(reader_b) == 2
                    print("\nBefore ending A: reader A sees 4; reader B sees 2.")
                    print("Checkpoint with A open (busy, log frames, checkpointed frames):",
                          writer.execute("PRAGMA wal_checkpoint(PASSIVE)").fetchone())
                    reader_a.execute("COMMIT")
                    assert ball_four(reader_a) == 2
                    print("After ending A: a new read sees 2.")
                    print("Checkpoint after A ends:", writer.execute("PRAGMA wal_checkpoint(TRUNCATE)").fetchone())


if __name__ == "__main__":
    main()
