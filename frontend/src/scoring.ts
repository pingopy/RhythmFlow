import type { Judgement } from "./timing";

export const POINTS: Record<Judgement, number> = { perfect: 300, good: 100, miss: 0 };
export const MAX_MULTIPLIER = 4;
export const NOTES_PER_MULTIPLIER = 10;

export interface ScoreState {
  score: number;
  combo: number;
  maxCombo: number;
  perfect: number;
  good: number;
  miss: number;
}

export function createScore(): ScoreState {
  return { score: 0, combo: 0, maxCombo: 0, perfect: 0, good: 0, miss: 0 };
}

export function multiplierFor(combo: number): number {
  return Math.min(MAX_MULTIPLIER, 1 + Math.floor(combo / NOTES_PER_MULTIPLIER));
}

export function applyJudgement(state: ScoreState, judgement: Judgement): ScoreState {
  const next = { ...state, [judgement]: state[judgement] + 1 };
  if (judgement === "miss") {
    next.combo = 0;
    return next;
  }
  next.score = state.score + POINTS[judgement] * multiplierFor(state.combo);
  next.combo = state.combo + 1;
  next.maxCombo = Math.max(state.maxCombo, next.combo);
  return next;
}

export function accuracy(state: ScoreState): number {
  const total = state.perfect + state.good + state.miss;
  if (total === 0) return 0;
  return Math.round(((state.perfect + state.good * 0.5) / total) * 10000) / 100;
}
