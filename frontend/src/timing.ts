export type Judgement = "perfect" | "good" | "miss";

export const PERFECT_WINDOW_MS = 45;
export const GOOD_WINDOW_MS = 110;

export function judge(deltaMs: number): Judgement {
  const distance = Math.abs(deltaMs);
  if (distance <= PERFECT_WINDOW_MS) return "perfect";
  if (distance <= GOOD_WINDOW_MS) return "good";
  return "miss";
}
