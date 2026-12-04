import { describe, expect, it, vi } from "vitest";
import { ApiError, fetchLeaderboard, submitScore } from "./api";
import { applyJudgement, createScore } from "./scoring";

const BASE = "http://api.test";
const state = ["perfect", "perfect", "good"].reduce(
  (s, j) => applyJudgement(s, j as "perfect" | "good"),
  createScore(),
);

function fakeFetch(response: Response | Error) {
  return vi.fn(async () => {
    if (response instanceof Error) throw response;
    return response;
  }) as unknown as typeof fetch & ReturnType<typeof vi.fn>;
}

describe("submitScore", () => {
  it("F-01: envia o payload esperado pela API", async () => {
    const fetchFn = fakeFetch(new Response("{}", { status: 201 }));
    await submitScore("lucas", "demo-120bpm-v1", state, 3, BASE, fetchFn);
    const [url, init] = fetchFn.mock.calls[0] as [string, RequestInit];
    expect(url).toBe(`${BASE}/scores`);
    expect(init.method).toBe("POST");
    expect(JSON.parse(init.body as string)).toEqual({
      track_hash: "demo-120bpm-v1",
      player: "lucas",
      score: state.score,
      total_notes: 3,
      perfect: 2,
      good: 1,
      miss: 0,
    });
  });

  it("F-02: resposta 422 vira ApiError com status", async () => {
    const fetchFn = fakeFetch(new Response("{}", { status: 422 }));
    await expect(submitScore("lucas", "demo-120bpm-v1", state, 3, BASE, fetchFn)).rejects.toMatchObject({
      name: "ApiError",
      status: 422,
    });
  });

  it("F-03: API fora do ar vira ApiError", async () => {
    const fetchFn = fakeFetch(new Error("network down"));
    await expect(submitScore("lucas", "demo-120bpm-v1", state, 3, BASE, fetchFn)).rejects.toBeInstanceOf(ApiError);
  });
});

describe("fetchLeaderboard", () => {
  it("F-04: devolve a lista do ranking", async () => {
    const entries = [{ player: "lucas", score: 900, perfect: 2, good: 1, miss: 0 }];
    const fetchFn = fakeFetch(new Response(JSON.stringify(entries), { status: 200 }));
    await expect(fetchLeaderboard("demo-120bpm-v1", BASE, fetchFn)).resolves.toEqual(entries);
  });

  it("F-05: codifica o hash na URL", async () => {
    const fetchFn = fakeFetch(new Response("[]", { status: 200 }));
    await fetchLeaderboard("a b/c", BASE, fetchFn);
    expect(fetchFn.mock.calls[0][0]).toBe(`${BASE}/leaderboard/a%20b%2Fc`);
  });

  it("F-06: erro HTTP vira ApiError", async () => {
    const fetchFn = fakeFetch(new Response("{}", { status: 500 }));
    await expect(fetchLeaderboard("demo-120bpm-v1", BASE, fetchFn)).rejects.toBeInstanceOf(ApiError);
  });
});
