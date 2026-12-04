export interface Note {
  time: number;
  lane: number;
}

export interface Beatmap {
  bpm: number;
  notes: Note[];
}

export const LANES = 4;
const LANE_PATTERN = [0, 1, 2, 3, 1, 2, 0, 3];
const LEAD_IN_MS = 2000;

export function buildDemoBeatmap(bpm = 120, beats = 64): Beatmap {
  const beatMs = 60000 / bpm;
  const notes: Note[] = [];
  for (let i = 0; i < beats; i++) {
    notes.push({
      time: LEAD_IN_MS + i * beatMs,
      lane: LANE_PATTERN[i % LANE_PATTERN.length],
    });
  }
  return { bpm, notes };
}
