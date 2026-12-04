import { describe, expect, it } from "vitest";
import { LANES, buildDemoBeatmap } from "./beatmap";

describe("buildDemoBeatmap", () => {
  it("B-01: gera a quantidade pedida de notas", () => {
    expect(buildDemoBeatmap(120, 32).notes).toHaveLength(32);
  });

  it("B-02: notas em ordem crescente de tempo", () => {
    const times = buildDemoBeatmap().notes.map((n) => n.time);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  });

  it("B-03: todas as pistas ficam entre 0 e 3", () => {
    for (const note of buildDemoBeatmap().notes) {
      expect(note.lane).toBeGreaterThanOrEqual(0);
      expect(note.lane).toBeLessThan(LANES);
    }
  });

  it("B-04: e deterministico", () => {
    expect(buildDemoBeatmap()).toEqual(buildDemoBeatmap());
  });
});
