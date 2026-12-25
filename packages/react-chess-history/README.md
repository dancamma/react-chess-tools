# @react-chess-tools/react-chess-history

Read a player's finished public games from Chess.com or Lichess, newest first. Process the first game while the rest download, or collect an array for a small history. The package works in modern browsers and Node.js 22+ with native Fetch and Web Streams. It has no runtime dependencies and works without React.

[Try the PGN downloader](https://react-chess-tools.vercel.app/?path=/story/packages-react-chess-history-history--download) · [Review a mistake with Stockfish](https://react-chess-tools.vercel.app/?path=/docs/packages-react-chess-history-analyze-games--docs)

## Quick start

```sh
npm install @react-chess-tools/react-chess-history
```

Save this as `history.mjs` and run `node history.mjs`, or use the same import in a browser project with a bundler. Replace the sample handles with the player's handle on each service. The first run reads up to three games per account. **Remove `limit` to read the entire history.**

```js
import { streamGames } from "@react-chess-tools/react-chess-history";

const accounts = [
  { provider: "chess.com", username: "erik" },
  { provider: "lichess", username: "thibault" },
];

for (const account of accounts) {
  let count = 0;
  for await (const game of streamGames({ ...account, limit: 3 })) {
    count++;
    console.log(game.url, game.white, game.black, game.variant);
  }
  console.log(account.provider, count, "games read");
}
```

Each call reads one account. The loop finishes Chess.com before starting Lichess. It keeps the providers' order separate. For CommonJS, use `const { streamGames } = require("@react-chess-tools/react-chess-history")` and put the loop inside an async function.

## API

### `streamGames(options): AsyncGenerator<PlayerGame>`

Use a `for await...of` loop to store games, feed a queue or report progress. The first iteration validates the input and starts the request. Await work inside the loop to control how fast you consume records. Use `break` to stop early. An empty history completes with zero iterations.

### `downloadGames(options): Promise<PlayerGame[]>`

Collects the same records into memory. The promise resolves to an array, including `[]` for an empty history. It rejects if the import fails. To save a file, use one of the export recipes below.

```ts
import { downloadGames } from "@react-chess-tools/react-chess-history";

const games = await downloadGames({
  provider: "chess.com",
  username: "erik",
  limit: 20,
});
console.log(games.filter((game) => game.rated).length, "rated games");
```

### `GameHistoryOptions`

Both functions accept one options object. Import the types with `import type { GameHistoryOptions, GameProvider, PlayerGame } from "@react-chess-tools/react-chess-history"`.

| Property   | Type           | Behavior                                                                                                                      |
| ---------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| `provider` | `GameProvider` | Required. Either `"chess.com"` or `"lichess"`.                                                                                |
| `username` | `string`       | Required. Use the handle alone. The library trims it, lowercases it and accepts letters A–Z, digits, underscores and hyphens. |
| `limit?`   | `number`       | Positive safe integer. Omit for all available games. Counts records before your filters, including games without PGN.         |
| `signal?`  | `AbortSignal`  | Cancels an active request and stops delivery of buffered games. Use a fresh signal for another import.                        |
| `fetch?`   | `typeof fetch` | Defaults to `globalThis.fetch`. A wrapper must preserve the supplied headers and signal and return a Fetch `Response`.        |

### `PlayerGame`

| Field            | Type             | Meaning                                                                                                      |
| ---------------- | ---------------- | ------------------------------------------------------------------------------------------------------------ |
| `provider`       | `GameProvider`   | Source platform.                                                                                             |
| `url`            | `string`         | Game link. Use it as a stable storage key across repeated imports.                                           |
| `white`, `black` | `string \| null` | Usernames in the provider's casing. An anonymous or computer opponent may have no name.                      |
| `rated`          | `boolean`        | Whether the game was rated.                                                                                  |
| `variant`        | `string`         | `"standard"` for regular chess. Other variants keep their provider's key.                                    |
| `pgn`            | `string \| null` | Portable Game Notation with headers and moves. Chess.com records with missing or blank notation have `null`. |

### What each service downloads

- [Chess.com PubAPI](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it) supplies an archive index. The iterator requests one month at a time, newest month first, sorting that month by end time. A limit can skip older months. Even one game requires downloading its month. Newly finished games may take time to appear.
- [Lichess game export](https://lichess.org/api#tag/Games/operation/apiGamesUser) supplies newline-delimited JSON with embedded PGNs. The iterator reads complete records as they arrive. A limit also sets the provider's `max` parameter. A missing PGN here is an invalid export.

Both services can take time to deliver large histories. Count records as they arrive. The package has no total count, resume token or automatic retries.

## Prepare a player's moves for analysis

Install `chess.js` separately with `npm install chess.js`. This example produces one job per move by the requested player, whether they played White or Black. It skips unsupported variants and logs unparseable games so one bad PGN does not stop the rest.

```ts
import { Chess } from "chess.js";
import {
  streamGames,
  type GameHistoryOptions,
} from "@react-chess-tools/react-chess-history";

async function* positions(options: GameHistoryOptions) {
  const name = options.username.trim().toLowerCase();
  for await (const game of streamGames(options)) {
    if (!game.pgn || game.variant !== "standard") continue;
    const board = new Chess();
    try {
      board.loadPgn(game.pgn);
    } catch (error) {
      console.warn("Could not parse", game.url, error);
      continue;
    }
    const moves = board.history({ verbose: true });
    for (const [index, move] of moves.entries()) {
      const player = move.color === "w" ? game.white : game.black;
      if (player?.toLowerCase() !== name) continue;
      yield {
        url: game.url,
        ply: index + 1,
        color: move.color,
        before: move.before,
        played: move.lan,
        after: move.after,
      };
    }
  }
}

for await (const job of positions({
  provider: "lichess",
  username: "thibault",
  limit: 5,
})) {
  console.log(job);
}
```

Use `before` to find the best move and `after` to evaluate the reply. Both are FEN strings. `played` is the move in coordinate notation, such as `g2g4`. Compare scores from the same player's perspective at the same search settings. A different best move alone does not establish a mistake.

For a durable import, store each game by URL. Use the URL and one-based half-move number (`ply`) as a unique job key. If a download fails, restart it and skip completed jobs. Mark an import complete only when iteration finishes successfully.

## Download a PGN in the browser

Give the user a link once the file is ready. This example assumes a page with `<a id="save" hidden>Save PGN</a>`. It holds the export in memory. For larger accounts use the Node.js recipe.

```js
import { downloadGames } from "@react-chess-tools/react-chess-history";

const link = document.querySelector("#save");
const games = await downloadGames({
  provider: "lichess",
  username: "thibault",
  limit: 50,
});
const parts = games.flatMap(({ pgn }) => (pgn ? [pgn.trim() + "\n\n"] : []));
if (parts.length) {
  const file = new Blob(parts, { type: "application/x-chess-pgn" });
  link.href = URL.createObjectURL(file);
  link.download = "games.pgn";
  link.hidden = false;
  window.addEventListener("pagehide", (event) => {
    if (!event.persisted) URL.revokeObjectURL(link.href);
  });
}
```

If your page replaces the file without navigating away, revoke the old object URL before assigning a new one.

For React, see the [complete download form](https://github.com/dancamma/react-chess-tools/blob/main/src/stories/examples/History.tsx). It starts on submit, reports progress, counts missing PGNs, aborts on unmount and releases old object URLs. Use a client component for browser APIs. If browser policy or provider filtering blocks a request, run the import on your server and serve the resulting file.

## Write a PGN on the server

Save as `export.mjs` and run `node export.mjs` in a writable directory. The pipeline waits for disk writes. The exclusive file flag prevents overwriting an existing export.

```js
import { createWriteStream } from "node:fs";
import { pipeline } from "node:stream/promises";
import { streamGames } from "@react-chess-tools/react-chess-history";

async function* notation() {
  for await (const game of streamGames({
    provider: "chess.com",
    username: "erik",
  })) {
    if (game.pgn) yield game.pgn.trim() + "\n\n";
  }
}

await pipeline(notation(), createWriteStream("games.pgn", { flags: "wx" }));
```

A failed pipeline can leave a partial file. Only publish the file after the promise resolves. For an HTTP download use `Content-Type: application/x-chess-pgn` and `Content-Disposition: attachment; filename="games.pgn"`. For long-running imports, let a background job write the file and return a download link when ready.

## Cancellation and errors

Pass a signal to either function. This example gives the import 30 seconds. To cancel from a button, call `controller.abort()` from its click handler instead.

```ts
import {
  GameHistoryHttpError,
  streamGames,
} from "@react-chess-tools/react-chess-history";

const controller = new AbortController();
const timer = setTimeout(() => controller.abort(), 30_000);
let count = 0;
try {
  for await (const game of streamGames({
    provider: "lichess",
    username: "thibault",
    signal: controller.signal,
  })) {
    console.log(++count, game.url);
  }
} catch (error) {
  if (controller.signal.aborted) {
    console.warn("Cancelled after", count, "games");
  } else {
    if (error instanceof GameHistoryHttpError) {
      console.warn(error.status, error.url, error.retryAfter);
    }
    throw error;
  }
} finally {
  clearTimeout(timer);
}
```

| Symptom                                              | What to do                                                                                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `TypeError` or `RangeError` before the first request | Check the provider, handle and limit. A limit of zero is invalid.                                                                                            |
| HTTP 403 or 404                                      | Verify the handle on that platform. Some providers also reject automated clients. Check the same request from your server.                                   |
| HTTP 429                                             | Honor `Retry-After` when available. [Lichess requests at least a minute](https://lichess.org/page/api-tips) before retrying. Serialize imports per provider. |
| Network error, broken stream or invalid JSON         | Keep committed records, report the interrupted import and retry later. The array helper never resolves to a partial result.                                  |
| Fewer PGNs than games                                | Check `pgn === null` and any local variant or rated filters.                                                                                                 |

Only unsuccessful HTTP responses produce `GameHistoryHttpError`. Its `status` is the numeric HTTP code, `url` is the requested URL and `retryAfter` is the raw header string or `null` if absent or unavailable to the browser. Network, abort and parsing errors propagate separately.

## Customize Fetch

The package sends an identifying User-Agent in Node.js. Browsers manage their own. Wrap Fetch for logging or to integrate an existing transport. This wrapper preserves the request options and leaves the response body available to the iterator.

```ts
import { downloadGames } from "@react-chess-tools/react-chess-history";

const games = await downloadGames({
  provider: "lichess",
  username: "thibault",
  limit: 1,
  fetch: async (input, init) => {
    const response = await fetch(input, init);
    console.log(response.status);
    return response;
  },
});
console.log(games[0]?.url);
```
