import { chessComGames } from "./chessCom";
import { lichessGames } from "./lichess";
import type { GameHistoryOptions, PlayerGame } from "./types";

export { GameHistoryHttpError } from "./request";
export type { GameHistoryOptions, GameProvider, PlayerGame } from "./types";

/** Read finished public games, newest first, without buffering the entire history. */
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

/** Collect the same games as streamGames into a single array. */
export async function downloadGames(
  options: GameHistoryOptions,
): Promise<PlayerGame[]> {
  const games: PlayerGame[] = [];
  for await (const game of streamGames(options)) games.push(game);
  return games;
}
