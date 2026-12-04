import { expect, test } from "@playwright/test";

const validPayload = (track: string) => ({
  track_hash: track,
  player: "qa",
  score: 900,
  total_notes: 3,
  perfect: 2,
  good: 1,
  miss: 0,
});

test("E-02: score enviado aparece no ranking", async ({ request }) => {
  const track = `e2e-${Date.now()}`;
  const post = await request.post("/scores", { data: validPayload(track) });
  expect(post.status()).toBe(201);

  const response = await request.get(`/leaderboard/${track}`);
  const board = await response.json();
  expect(board).toHaveLength(1);
  expect(board[0].player).toBe("qa");
});

test("E-03: score impossivel e rejeitado", async ({ request }) => {
  const track = `e2e-${Date.now()}-cheat`;
  const cheat = { ...validPayload(track), score: 1200 * 3 + 1 };
  const post = await request.post("/scores", { data: cheat });
  expect(post.status()).toBe(422);

  const board = await (await request.get(`/leaderboard/${track}`)).json();
  expect(board).toEqual([]);
});
