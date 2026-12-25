import { request } from "./request";
import type { GameHistoryOptions, PlayerGame } from "./types";

async function* lines(body: ReadableStream<Uint8Array>) {
  const reader = body.getReader();
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let pending = "";
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      pending += decoder.decode(value, { stream: true });
      const chunks = pending.split("\n");
      pending = chunks.pop()!;
      for (const line of chunks) {
        if (line.trim()) yield line;
      }
    }
    pending += decoder.decode();
    if (pending.trim()) yield pending;
  } finally {
    // Stop the export on early exit without masking a failed read or abort.
    await reader.cancel().catch(() => {});
    reader.releaseLock();
  }
}

function toGame(line: string): PlayerGame {
  const game = JSON.parse(line);
  const white = game?.players?.white?.user?.name ?? null;
  const black = game?.players?.black?.user?.name ?? null;
  if (
    typeof game?.id !== "string" ||
    !/^[a-zA-Z0-9]+$/.test(game.id) ||
    typeof game.pgn !== "string" ||
    !game.pgn.trim() ||
    typeof game.variant !== "string" ||
    typeof game.rated !== "boolean" ||
    !game.players?.white ||
    !game.players.black ||
    (white !== null && typeof white !== "string") ||
    (black !== null && typeof black !== "string")
  ) {
    throw new Error("Invalid Lichess game");
  }
  return {
    provider: "lichess",
    url: `https://lichess.org/${game.id}`,
    pgn: game.pgn,
    variant: game.variant,
    rated: game.rated,
    white,
    black,
  };
}

export async function* lichessGames(options: GameHistoryOptions) {
  const query = new URLSearchParams({ pgnInJson: "true" });
  if (options.limit !== undefined) query.set("max", String(options.limit));
  const response = await request(
    `https://lichess.org/api/games/user/${options.username}?${query}`,
    options,
    "application/x-ndjson",
  );
  if (!response.body) throw new Error("Missing Lichess export stream");
  for await (const line of lines(response.body)) {
    yield toGame(line);
  }
}
