from fastapi.testclient import TestClient

from app.main import LEADERBOARD_LIMIT, MAX_POINTS_PER_NOTE, app

client = TestClient(app)
TRACK = "abcdef1234567890"


def make_payload(**overrides):
    payload = {
        "track_hash": TRACK,
        "player": "lucas",
        "score": 5000,
        "total_notes": 10,
        "perfect": 6,
        "good": 3,
        "miss": 1,
    }
    payload.update(overrides)
    return payload


def test_health():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_submit_valid_score():
    response = client.post("/scores", json=make_payload())
    assert response.status_code == 201
    assert len(client.get(f"/leaderboard/{TRACK}").json()) == 1


def test_reject_inconsistent_hits():
    response = client.post("/scores", json=make_payload(miss=0))
    assert response.status_code == 422


def test_reject_impossible_score():
    too_high = MAX_POINTS_PER_NOTE * 10 + 1
    response = client.post("/scores", json=make_payload(score=too_high))
    assert response.status_code == 422


def test_reject_missing_fields():
    response = client.post("/scores", json={"player": "lucas"})
    assert response.status_code == 422


def test_rejected_score_is_not_saved():
    client.post("/scores", json=make_payload(miss=0))
    assert client.get(f"/leaderboard/{TRACK}").json() == []


def test_leaderboard_sorted_desc():
    for score in (100, 900, 400):
        client.post("/scores", json=make_payload(score=score))
    scores = [s["score"] for s in client.get(f"/leaderboard/{TRACK}").json()]
    assert scores == [900, 400, 100]


def test_leaderboard_empty_track():
    assert client.get("/leaderboard/unknowntrack").json() == []


def test_leaderboard_is_limited_to_top_entries():
    for score in range(LEADERBOARD_LIMIT + 2):
        client.post("/scores", json=make_payload(score=score))
    board = client.get(f"/leaderboard/{TRACK}").json()
    assert len(board) == LEADERBOARD_LIMIT
    assert board[0]["score"] == LEADERBOARD_LIMIT + 1
