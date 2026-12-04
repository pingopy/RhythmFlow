from app import db

TRACK = "abcdef1234567890"


def entry(**overrides):
    data = {
        "track_hash": TRACK,
        "player": "lucas",
        "score": 1000,
        "total_notes": 4,
        "perfect": 3,
        "good": 1,
        "miss": 0,
    }
    data.update(overrides)
    return data


def test_scores_persist_across_connections():
    db.insert_score(entry())
    rows = db.top_scores(TRACK, 10)
    assert len(rows) == 1
    assert rows[0]["player"] == "lucas"


def test_top_scores_filters_by_track():
    db.insert_score(entry())
    db.insert_score(entry(track_hash="another-track-1"))
    assert len(db.top_scores(TRACK, 10)) == 1


def test_top_scores_respects_limit():
    for score in range(5):
        db.insert_score(entry(score=score))
    assert len(db.top_scores(TRACK, 3)) == 3


def test_ties_keep_insertion_order():
    db.insert_score(entry(player="primeiro", score=500))
    db.insert_score(entry(player="segundo", score=500))
    players = [r["player"] for r in db.top_scores(TRACK, 10)]
    assert players == ["primeiro", "segundo"]


def test_database_path_comes_from_environment(tmp_path, monkeypatch):
    custom = tmp_path / "custom.db"
    monkeypatch.setenv("RHYTHMFLOW_DB", str(custom))
    db.insert_score(entry())
    assert custom.exists()
