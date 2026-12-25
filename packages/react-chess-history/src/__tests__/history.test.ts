/** @jest-environment node */

import { Chess } from "chess.js";

import { downloadGames, GameHistoryHttpError, streamGames } from "../index";

const PGN =
  '[Event "München"]\n[White "Alice"]\n[Black "Bob"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1';
const BASE = "https://api.chess.com/pub/player/alice/games/";
const CHESS_COM = { provider: "chess.com", username: " Alice " } as const;
const LICHESS = { provider: "lichess", username: "Alice" } as const;

function chessGame(id: number) {
  return {
    url: `https://www.chess.com/game/live/${id}`,
    end_time: id,
    white: { username: "Alice" },
    black: { username: "Bob" },
    rules: "chess",
    rated: true,
    pgn: PGN,
  };
}

function lichessGame(id: string) {
  return {
    id,
    variant: "standard",
    rated: true,
    pgn: PGN,
    players: {
      white: { user: { name: "Alice" } },
      black: { user: { name: "Bob" } },
    },
  };
}

function responses(...queue: Response[]) {
  return jest.fn<ReturnType<typeof fetch>, Parameters<typeof fetch>>(
    async () => {
      const next = queue.shift();
      if (!next) throw new Error("Unexpected request");
      return next;
    },
  );
}

describe("Chess.com", () => {
  it("reads each month once, on demand, newest first across years and empty archives", async () => {
    const fetch = responses(
      Response.json({
        archives: ["2023/11", "2025/02", "2024/01", "2025/02"].map(
          (month) => BASE + month,
        ),
      }),
      Response.json({ games: [chessGame(2), chessGame(3)] }),
      Response.json({ games: [] }),
      Response.json({
        games: [{ ...chessGame(1), pgn: undefined, rules: "bughouse" }],
      }),
    );
    const stream = streamGames({ ...CHESS_COM, fetch });
    expect(fetch).not.toHaveBeenCalled();
    const first = await stream.next();
    expect(first.value).toEqual({
      provider: "chess.com",
      url: chessGame(3).url,
      white: "Alice",
      black: "Bob",
      rated: true,
      variant: "standard",
      pgn: PGN,
    });
    expect(fetch).toHaveBeenCalledTimes(2);
    const rest = [];
    for await (const game of stream) rest.push(game);
    expect(rest.map((game) => game.url)).toEqual([
      chessGame(2).url,
      chessGame(1).url,
    ]);
    expect(rest[1]).toMatchObject({ pgn: null, variant: "bughouse" });
    expect(fetch.mock.calls.map(([url]) => url)).toEqual(
      ["archives", "2025/02", "2024/01", "2023/11"].map((path) => BASE + path),
    );
    expect(
      new Headers(fetch.mock.calls[0][1]?.headers).get("User-Agent"),
    ).toContain("react-chess-tools");
  });

  it("stops before requesting older archives at the limit", async () => {
    const fetch = responses(
      Response.json({ archives: [BASE + "2024/02", BASE + "2024/03"] }),
      Response.json({ games: [chessGame(1)] }),
    );
    await expect(
      downloadGames({ ...CHESS_COM, fetch, limit: 1 }),
    ).resolves.toHaveLength(1);
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it.each([
    "https://example.org/games/2025/01",
    BASE + "2025/13",
    BASE + "2025/01?x=1",
  ])("rejects unexpected archive %s", async (archive) => {
    const fetch = responses(Response.json({ archives: [archive] }));
    await expect(downloadGames({ ...CHESS_COM, fetch })).rejects.toThrow(
      "archive URL",
    );
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it("reports an HTTP failure after a successful month instead of returning partial data", async () => {
    const fetch = responses(
      Response.json({ archives: [BASE + "2024/02", BASE + "2024/03"] }),
      Response.json({ games: [chessGame(1)] }),
      new Response("Slow down", {
        status: 429,
        headers: { "Retry-After": "60" },
      }),
    );
    await expect(downloadGames({ ...CHESS_COM, fetch })).rejects.toMatchObject({
      name: "GameHistoryHttpError",
      status: 429,
      retryAfter: "60",
      url: BASE + "2024/02",
    });
  });

  it("aborts between games even when the month is already buffered", async () => {
    const controller = new AbortController();
    const fetch = responses(
      Response.json({ archives: [BASE + "2024/02"] }),
      Response.json({ games: [chessGame(1), chessGame(2)] }),
    );
    const games = streamGames({
      ...CHESS_COM,
      fetch,
      signal: controller.signal,
    });
    await games.next();
    controller.abort();
    await expect(games.next()).rejects.toBe(controller.signal.reason);
    expect(fetch.mock.calls[1][1]?.signal).toBe(controller.signal);
  });

  it.each([
    [{}],
    [{ games: [null, chessGame(1)] }],
    [{ games: [{ ...chessGame(1), white: null }] }],
  ])("rejects malformed monthly payloads %j", async (payload) => {
    const fetch = responses(
      Response.json({ archives: [BASE + "2024/02"] }),
      Response.json(payload),
    );
    await expect(downloadGames({ ...CHESS_COM, fetch })).rejects.toThrow(
      "Invalid Chess.com",
    );
  });
});

describe("Lichess", () => {
  it("streams unlimited NDJSON across split UTF-8 characters, blank lines, CRLF and a final line without a newline", async () => {
    const first = lichessGame("aBc12345");
    const second = {
      ...lichessGame("second"),
      players: { white: first.players.white, black: { aiLevel: 1 } },
    };
    const bytes = new TextEncoder().encode(
      `\n${JSON.stringify(first)}\r\n  \n${JSON.stringify(second)}`,
    );
    const split = bytes.indexOf(0xc3) + 1;
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(bytes.slice(0, split));
        controller.enqueue(bytes.slice(split));
        controller.close();
      },
    });
    const fetch = responses(new Response(body));
    const games = await downloadGames({ ...LICHESS, fetch });
    expect(fetch.mock.calls[0][0]).toBe(
      "https://lichess.org/api/games/user/alice?pgnInJson=true",
    );
    expect(new Headers(fetch.mock.calls[0][1]?.headers).get("Accept")).toBe(
      "application/x-ndjson",
    );
    expect(games).toHaveLength(2);
    expect(games[0]).toEqual({
      provider: "lichess",
      url: "https://lichess.org/aBc12345",
      white: "Alice",
      black: "Bob",
      rated: true,
      variant: "standard",
      pgn: PGN,
    });
    expect(games[1].black).toBeNull();
    const chess = new Chess();
    chess.loadPgn(games[0].pgn!);
    expect(chess.isCheckmate()).toBe(true);
    expect(body.locked).toBe(false);
  });

  it("delivers the first game without waiting for EOF and cancels on break", async () => {
    const cancel = jest.fn();
    const body = new ReadableStream({
      start(controller) {
        controller.enqueue(
          new TextEncoder().encode(JSON.stringify(lichessGame("g1")) + "\n"),
        );
      },
      cancel,
    });
    const fetch = responses(new Response(body));
    for await (const game of streamGames({ ...LICHESS, fetch, limit: 5 })) {
      expect(game.url).toBe("https://lichess.org/g1");
      break;
    }
    expect(fetch.mock.calls[0][0]).toContain("max=5");
    expect(cancel).toHaveBeenCalledTimes(1);
    expect(body.locked).toBe(false);
  });

  it.each(["{", "{}", JSON.stringify({ ...lichessGame("a"), pgn: undefined })])(
    "rejects broken or truncated exports after a valid game (case %#)",
    async (badLine) => {
      const fetch = responses(
        new Response(JSON.stringify(lichessGame("a")) + "\n" + badLine),
      );
      await expect(downloadGames({ ...LICHESS, fetch })).rejects.toThrow();
    },
  );

  it("propagates a stream failure and releases the reader", async () => {
    const failure = new Error("Connection reset");
    const body = new ReadableStream({
      pull(controller) {
        controller.error(failure);
      },
    });
    const fetch = responses(new Response(body));
    await expect(downloadGames({ ...LICHESS, fetch })).rejects.toBe(failure);
    expect(body.locked).toBe(false);
  });

  it("distinguishes an empty export from a missing user", async () => {
    const fetch = responses(
      new Response(""),
      new Response(null, { status: 404 }),
    );
    await expect(downloadGames({ ...LICHESS, fetch })).resolves.toEqual([]);
    await expect(downloadGames({ ...LICHESS, fetch })).rejects.toBeInstanceOf(
      GameHistoryHttpError,
    );
  });
});

it.each([
  { username: " " },
  { username: ".." },
  { username: "bob/games" },
  { limit: 0 },
  { limit: 1.5 },
  { limit: Infinity },
])("rejects invalid input %j before fetching", async (input) => {
  const fetch = responses();
  await expect(
    downloadGames({ ...LICHESS, ...input, fetch }),
  ).rejects.toThrow();
  expect(fetch).not.toHaveBeenCalled();
});

it("does not fetch when already aborted", async () => {
  const signal = AbortSignal.abort();
  const fetch = responses();
  await expect(downloadGames({ ...CHESS_COM, signal, fetch })).rejects.toBe(
    signal.reason,
  );
  expect(fetch).not.toHaveBeenCalled();
});
