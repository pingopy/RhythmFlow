import type { Beatmap } from "./beatmap";
import { applyJudgement, createScore, type ScoreState } from "./scoring";
import { GOOD_WINDOW_MS, judge, type Judgement } from "./timing";

export const LANE_KEYS = ["d", "f", "j", "k"];

interface TrackedNote {
  time: number;
  lane: number;
  judged: boolean;
}

export class Game {
  score: ScoreState = createScore();
  private notes: TrackedNote[];

  constructor(beatmap: Beatmap) {
    this.notes = beatmap.notes
      .map((n) => ({ time: n.time, lane: n.lane, judged: false }))
      .sort((a, b) => a.time - b.time);
  }

  press(lane: number, nowMs: number): Judgement | null {
    const target = this.notes.find(
      (n) => !n.judged && n.lane === lane && Math.abs(n.time - nowMs) <= GOOD_WINDOW_MS,
    );
    if (!target) return null;
    target.judged = true;
    const result = judge(nowMs - target.time);
    this.score = applyJudgement(this.score, result);
    return result;
  }

  update(nowMs: number): number {
    let missed = 0;
    for (const note of this.notes) {
      if (!note.judged && nowMs - note.time > GOOD_WINDOW_MS) {
        note.judged = true;
        this.score = applyJudgement(this.score, "miss");
        missed++;
      }
    }
    return missed;
  }

  get finished(): boolean {
    return this.notes.every((n) => n.judged);
  }

  visibleNotes(nowMs: number, lookaheadMs: number): { time: number; lane: number }[] {
    return this.notes.filter((n) => !n.judged && n.time - nowMs <= lookaheadMs);
  }
}
