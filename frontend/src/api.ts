import type { ScoreState } from "./scoring";

export const DEFAULT_API_URL = "http://127.0.0.1:8000";
export const DEMO_TRACK_HASH = "demo-120bpm-v1";

export interface LeaderboardEntry {
  player: string;
  score: number;
  perfect: number;
  good: number;
  miss: number;
}

export class ApiError extends Error {
  readonly status?: number;

  constructor(message: string, status?: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function submitScore(
  player: string,
  trackHash: string,
  state: ScoreState,
  totalNotes: number,
  baseUrl: string = DEFAULT_API_URL,
  fetchFn: typeof fetch = fetch,
): Promise<void> {
  let response: Response;
  try {
    response = await fetchFn(`${baseUrl}/scores`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        track_hash: trackHash,
        player,
        score: state.score,
        total_notes: totalNotes,
        perfect: state.perfect,
        good: state.good,
        miss: state.miss,
      }),
    });
  } catch {
    throw new ApiError("API indisponivel");
  }
  if (!response.ok) {
    throw new ApiError(`Score recusado (${response.status})`, response.status);
  }
}

export async function fetchLeaderboard(
  trackHash: string,
  baseUrl: string = DEFAULT_API_URL,
  fetchFn: typeof fetch = fetch,
): Promise<LeaderboardEntry[]> {
  let response: Response;
  try {
    response = await fetchFn(`${baseUrl}/leaderboard/${encodeURIComponent(trackHash)}`);
  } catch {
    throw new ApiError("API indisponivel");
  }
  if (!response.ok) {
    throw new ApiError(`Falha ao carregar ranking (${response.status})`, response.status);
  }
  return (await response.json()) as LeaderboardEntry[];
}
