import { request } from "./request";
import type { GameHistoryOptions, PlayerGame } from "./types";

interface ChessComGame {
  url: string;
  pgn?: string | null;
  rules: string;
  rated: boolean;
  end_time: number;
  white: { username: string };
  black: { username: string };
}

function toGame(game: ChessComGame): PlayerGame {
  if (
    typeof game.url !== "string" ||
    !game.url.startsWith("https://www.chess.com/") ||
    typeof game.white?.username !== "string" ||
    typeof game.black?.username !== "string" ||
    typeof game.rules !== "string" ||
    typeof game.rated !== "boolean" ||
    (game.pgn != null && typeof game.pgn !== "string")
  ) {
    throw new Error("Invalid Chess.com game");
  }
  return {
    provider: "chess.com",
    url: game.url,
    pgn: game.pgn?.trim() ? game.pgn : null,
    variant: game.rules === "chess" ? "standard" : game.rules,
    rated: game.rated,
    white: game.white.username,
    black: game.black.username,
  };
}

export async function* chessComGames(options: GameHistoryOptions) {
  const base = `https://api.chess.com/pub/player/${options.username}/games/`;
  const index = await request(base + "archives", options);
  const archives: unknown = (await index.json())?.archives;
  if (!Array.isArray(archives)) {
    throw new Error("Invalid Chess.com archive list");
  }

  const months = new Set<string>();
  for (const archive of archives) {
    // Only use month keys from the index. Never forward a server request to an arbitrary URL.
    const month =
      typeof archive === "string" && archive.toLowerCase().startsWith(base)
        ? archive.slice(base.length)
        : "";
    if (!/^\d{4}\/(0[1-9]|1[0-2])$/.test(month)) {
      throw new Error("Invalid Chess.com archive URL");
    }
    months.add(month);
  }

  for (const month of [...months].sort().reverse()) {
    const response = await request(base + month, options);
    const games: ChessComGame[] = (await response.json())?.games;
    if (
      !Array.isArray(games) ||
      !games.every((game) => Number.isFinite(game?.end_time))
    ) {
      throw new Error(`Invalid Chess.com archive: ${month}`);
    }
    games.sort((a, b) => b.end_time - a.end_time);
    for (const game of games) {
      yield toGame(game);
    }
  }
}
