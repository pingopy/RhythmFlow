from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

MAX_POINTS_PER_NOTE = 1200
LEADERBOARD_LIMIT = 10
ALLOWED_ORIGINS = ["http://localhost:5173", "http://127.0.0.1:5173"]

app = FastAPI(title="RhythmFlow API", version="0.1.0")
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)

_scores: list[dict] = []


class ScoreIn(BaseModel):
    track_hash: str = Field(min_length=8, max_length=64)
    player: str = Field(min_length=1, max_length=24)
    score: int = Field(ge=0)
    total_notes: int = Field(gt=0)
    perfect: int = Field(ge=0)
    good: int = Field(ge=0)
    miss: int = Field(ge=0)


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.post("/scores", status_code=201)
def submit_score(payload: ScoreIn) -> dict:
    if payload.perfect + payload.good + payload.miss != payload.total_notes:
        raise HTTPException(422, "A soma de acertos deve ser igual ao total de notas")
    if payload.score > MAX_POINTS_PER_NOTE * payload.total_notes:
        raise HTTPException(422, "Score acima do máximo possível para esta música")
    entry = payload.model_dump()
    _scores.append(entry)
    return entry


@app.get("/leaderboard/{track_hash}")
def leaderboard(track_hash: str) -> list[dict]:
    track_scores = [s for s in _scores if s["track_hash"] == track_hash]
    track_scores.sort(key=lambda s: s["score"], reverse=True)
    return track_scores[:LEADERBOARD_LIMIT]
