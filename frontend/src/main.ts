import { AudioClock } from "./audio";
import { buildDemoBeatmap } from "./beatmap";
import { Game, LANE_KEYS } from "./game";
import { CANVAS_HEIGHT, CANVAS_WIDTH, draw } from "./renderer";
import { accuracy } from "./scoring";
import type { Judgement } from "./timing";

const canvas = document.getElementById("game") as HTMLCanvasElement;
const startButton = document.getElementById("start") as HTMLButtonElement;
const result = document.getElementById("result") as HTMLElement;

canvas.width = CANVAS_WIDTH;
canvas.height = CANVAS_HEIGHT;
const ctx = canvas.getContext("2d") as CanvasRenderingContext2D;

const clock = new AudioClock();
let game = new Game(buildDemoBeatmap());
let last: Judgement | null = null;
let running = false;

draw(ctx, game, -5000, null);

function finish(): void {
  running = false;
  clock.stop();
  const s = game.score;
  result.textContent =
    `Score ${s.score} | Precisao ${accuracy(s).toFixed(1)}% | Combo max ${s.maxCombo} | ` +
    `Perfect ${s.perfect} | Good ${s.good} | Miss ${s.miss}`;
  startButton.disabled = false;
}

function loop(): void {
  if (!running) return;
  const now = clock.nowMs();
  if (game.update(now) > 0) last = "miss";
  draw(ctx, game, now, last);
  if (game.finished) {
    finish();
    return;
  }
  requestAnimationFrame(loop);
}

startButton.addEventListener("click", async () => {
  startButton.disabled = true;
  result.textContent = "";
  const beatmap = buildDemoBeatmap();
  game = new Game(beatmap);
  last = null;
  await clock.start(beatmap.notes.map((n) => n.time));
  running = true;
  requestAnimationFrame(loop);
});

window.addEventListener("keydown", (event) => {
  if (!running || event.repeat) return;
  const lane = LANE_KEYS.indexOf(event.key.toLowerCase());
  if (lane < 0) return;
  const judgement = game.press(lane, clock.nowMs());
  if (judgement) last = judgement;
});
