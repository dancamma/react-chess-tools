import assert from "node:assert/strict";

import { chromium } from "playwright";

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const base = "https://api.chess.com/pub/player/alice/games/";
  const pgn = "1. e4 e5 2. Nf3 *";
  const game = { rated: true, pgn };
  const responses = new Map([
    [base + "archives", { archives: [base + "2025/03"] }],
    [
      base + "2025/03",
      {
        games: [
          {
            ...game,
            url: "https://www.chess.com/game/live/1",
            end_time: 1,
            rules: "chess",
            white: { username: "Alice" },
            black: { username: "Bob" },
          },
        ],
      },
    ],
    [
      "https://lichess.org/api/games/user/alice?pgnInJson=true",
      {
        ...game,
        id: "AbCd1234",
        variant: "standard",
        players: {
          white: { user: { name: "Alice" } },
          black: { user: { name: "Bob" } },
        },
      },
    ],
  ]);

  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (url === "https://app.example/")
      return route.fulfill({
        contentType: "text/html",
        body: "<!doctype html>",
      });
    if (url === "https://app.example/history.js")
      return route.fulfill({
        contentType: "text/javascript",
        path: "packages/react-chess-history/dist/index.js",
      });
    if (!responses.has(url)) return route.abort();
    return route.fulfill({
      headers: { "Access-Control-Allow-Origin": "*" },
      body: JSON.stringify(responses.get(url)) + "\n",
      contentType: url.startsWith(base)
        ? "application/json"
        : "application/x-ndjson",
    });
  });
  await page.goto("https://app.example/");
  const result = await page.evaluate(async () => {
    const { downloadGames } = await import("/history.js");
    const games = [];
    for (const provider of ["chess.com", "lichess"]) {
      games.push(...(await downloadGames({ provider, username: "Alice" })));
    }
    return games.map(({ provider, pgn }) => [provider, pgn]);
  });
  assert.deepEqual(result, [
    ["chess.com", pgn],
    ["lichess", pgn],
  ]);
} finally {
  await browser.close();
}
