import { chessComGames } from "./chessCom";
import { lichessGames } from "./lichess";
import type { GameHistoryOptions, PlayerGame } from "./types";

export { GameHistoryHttpError } from "./request";
export type { GameHistoryOptions, GameProvider, PlayerGame } from "./types";

/**
 * Read public finished games newest first. Iteration starts the first request.
 * Chess.com buffers a month at a time. Lichess streams individual games.
 * Break the loop to finish early or use options.signal to cancel a pending request.
 *
 * @throws GameHistoryHttpError for unsuccessful HTTP responses during iteration.
 */
export async function* streamGames(
  options: GameHistoryOptions,
): AsyncGenerator<PlayerGame> {
  const { provider, limit, signal } = options;
  const username = options.username.trim().toLowerCase();
  if (!/^[a-z0-9_-]+$/.test(username)) throw new TypeError("Invalid username");
  if (provider !== "lichess" && provider !== "chess.com") {
    throw new TypeError("Invalid game provider");
  }
  if (limit !== undefined && (!Number.isSafeInteger(limit) || limit < 1)) {
    throw new RangeError("limit must be a positive integer");
  }

  const games = provider === "lichess" ? lichessGames : chessComGames;
  let count = 0;
  for await (const game of games({ ...options, username })) {
    signal?.throwIfAborted();
    yield game;
    count++;
    if (count === limit) return;
  }
}

/**
 * Collect all matching records in memory. An empty history resolves to [].
 * A failed import rejects the promise. Use streamGames for incremental processing.
 *
 * @throws GameHistoryHttpError for unsuccessful HTTP responses.
 */
export async function downloadGames(
  options: GameHistoryOptions,
): Promise<PlayerGame[]> {
  const games: PlayerGame[] = [];
  for await (const game of streamGames(options)) games.push(game);
  return games;
}
