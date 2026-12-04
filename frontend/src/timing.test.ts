import { describe, expect, it } from "vitest";
import { GOOD_WINDOW_MS, PERFECT_WINDOW_MS, judge } from "./timing";

describe("judge", () => {
  it("T-01: acerto exato é perfect", () => {
    expect(judge(0)).toBe("perfect");
  });

  it("T-02: borda da janela perfect", () => {
    expect(judge(PERFECT_WINDOW_MS)).toBe("perfect");
  });

  it("T-03: logo após a janela perfect é good", () => {
    expect(judge(PERFECT_WINDOW_MS + 1)).toBe("good");
  });

  it("T-04: fora da janela good é miss", () => {
    expect(judge(GOOD_WINDOW_MS + 1)).toBe("miss");
  });

  it("T-05: adiantado e atrasado têm o mesmo resultado", () => {
    expect(judge(-60)).toBe(judge(60));
  });
});
