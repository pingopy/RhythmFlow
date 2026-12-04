import { LANES } from "./beatmap";
import { LANE_KEYS, type Game } from "./game";
import { accuracy, multiplierFor } from "./scoring";
import type { Judgement } from "./timing";

export const CANVAS_WIDTH = 480;
export const CANVAS_HEIGHT = 640;

const LANE_WIDTH = 100;
const LEFT = 40;
const HIT_Y = 540;
const TOP_Y = 60;
const NOTE_HEIGHT = 20;
const LOOKAHEAD_MS = 1500;
const COLORS = ["#ef4444", "#eab308", "#22c55e", "#3b82f6"];
const JUDGEMENT_COLORS: Record<Judgement, string> = {
  perfect: "#22c55e",
  good: "#eab308",
  miss: "#ef4444",
};

export function draw(
  ctx: CanvasRenderingContext2D,
  game: Game,
  nowMs: number,
  last: Judgement | null,
): void {
  ctx.fillStyle = "#0f172a";
  ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

  for (let lane = 0; lane < LANES; lane++) {
    ctx.fillStyle = lane % 2 === 0 ? "#172033" : "#1e293b";
    ctx.fillRect(LEFT + lane * LANE_WIDTH, 0, LANE_WIDTH, CANVAS_HEIGHT);
  }

  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(LEFT, HIT_Y);
  ctx.lineTo(LEFT + LANES * LANE_WIDTH, HIT_Y);
  ctx.stroke();

  ctx.fillStyle = "#94a3b8";
  ctx.font = "bold 20px system-ui";
  ctx.textAlign = "center";
  LANE_KEYS.forEach((key, lane) => {
    ctx.fillText(key.toUpperCase(), LEFT + lane * LANE_WIDTH + LANE_WIDTH / 2, HIT_Y + 40);
  });

  for (const note of game.visibleNotes(nowMs, LOOKAHEAD_MS)) {
    const progress = (note.time - nowMs) / LOOKAHEAD_MS;
    const y = HIT_Y - progress * (HIT_Y - TOP_Y);
    ctx.fillStyle = COLORS[note.lane];
    ctx.fillRect(LEFT + note.lane * LANE_WIDTH + 8, y - NOTE_HEIGHT / 2, LANE_WIDTH - 16, NOTE_HEIGHT);
  }

  const { score, combo } = game.score;
  ctx.fillStyle = "#e2e8f0";
  ctx.font = "bold 22px system-ui";
  ctx.textAlign = "left";
  ctx.fillText(`Score ${score}`, 16, 30);
  ctx.textAlign = "right";
  ctx.fillText(`${accuracy(game.score).toFixed(1)}%`, CANVAS_WIDTH - 16, 30);
  ctx.textAlign = "center";
  ctx.fillText(`Combo ${combo}  x${multiplierFor(combo)}`, CANVAS_WIDTH / 2, 30);

  if (last) {
    ctx.fillStyle = JUDGEMENT_COLORS[last];
    ctx.font = "bold 32px system-ui";
    ctx.fillText(last.toUpperCase(), CANVAS_WIDTH / 2, HIT_Y - 80);
  }
}
