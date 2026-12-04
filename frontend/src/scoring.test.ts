import { describe, expect, it } from "vitest";
import { accuracy, applyJudgement, createScore, multiplierFor } from "./scoring";
import type { Judgement } from "./timing";

function play(sequence: Judgement[]) {
  return sequence.reduce(applyJudgement, createScore());
}

describe("multiplierFor", () => {
  it("S-01: sobe a cada 10 de combo e trava em 4x", () => {
    expect(multiplierFor(0)).toBe(1);
    expect(multiplierFor(9)).toBe(1);
    expect(multiplierFor(10)).toBe(2);
    expect(multiplierFor(30)).toBe(4);
    expect(multiplierFor(100)).toBe(4);
  });
});

describe("applyJudgement", () => {
  it("S-02: perfect no combo 0 vale 300 e aumenta o combo", () => {
    const state = play(["perfect"]);
    expect(state.score).toBe(300);
    expect(state.combo).toBe(1);
  });

  it("S-03: miss zera o combo e preserva o combo maximo", () => {
    const state = play(["perfect", "perfect", "miss"]);
    expect(state.combo).toBe(0);
    expect(state.maxCombo).toBe(2);
    expect(state.miss).toBe(1);
  });

  it("S-04: nao muta o estado anterior", () => {
    const before = createScore();
    applyJudgement(before, "perfect");
    expect(before.score).toBe(0);
  });

  it("S-05: score maximo respeita o limite de 1200 pontos por nota da API", () => {
    const total = 100;
    const state = play(Array<Judgement>(total).fill("perfect"));
    expect(state.score).toBeLessThanOrEqual(1200 * total);
  });
});

describe("accuracy", () => {
  it("S-06: sem notas e 0", () => {
    expect(accuracy(createScore())).toBe(0);
  });

  it("S-07: perfect vale 1 e good vale 0.5", () => {
    expect(accuracy(play(["perfect", "perfect", "good", "good"]))).toBe(75);
  });
});
