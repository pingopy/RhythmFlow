import { describe, expect, it } from "vitest";
import type { Beatmap } from "./beatmap";
import { Game } from "./game";
import { GOOD_WINDOW_MS } from "./timing";

const beatmap: Beatmap = {
  bpm: 120,
  notes: [
    { time: 1000, lane: 0 },
    { time: 1500, lane: 1 },
  ],
};

describe("Game", () => {
  it("G-01: apertar a pista certa no tempo certo e perfect", () => {
    const game = new Game(beatmap);
    expect(game.press(0, 1000)).toBe("perfect");
    expect(game.score.score).toBe(300);
  });

  it("G-02: pista errada nao acerta nada", () => {
    const game = new Game(beatmap);
    expect(game.press(2, 1000)).toBeNull();
    expect(game.score.combo).toBe(0);
  });

  it("G-03: fora da janela a nota continua pendente", () => {
    const game = new Game(beatmap);
    expect(game.press(0, 1000 - GOOD_WINDOW_MS - 1)).toBeNull();
    expect(game.press(0, 1000)).toBe("perfect");
  });

  it("G-04: a mesma nota nao pode ser acertada duas vezes", () => {
    const game = new Game(beatmap);
    game.press(0, 1000);
    expect(game.press(0, 1000)).toBeNull();
  });

  it("G-05: nota que passou da janela vira miss", () => {
    const game = new Game(beatmap);
    expect(game.update(1000 + GOOD_WINDOW_MS + 1)).toBe(1);
    expect(game.score.miss).toBe(1);
  });

  it("G-06: so termina quando todas as notas foram julgadas", () => {
    const game = new Game(beatmap);
    game.press(0, 1000);
    expect(game.finished).toBe(false);
    game.press(1, 1500);
    expect(game.finished).toBe(true);
  });
});
