# @react-chess-tools/react-chess-history

Download a player's finished public games from Chess.com or Lichess. The same code runs in modern browsers and Node.js 22+ with native Fetch, Web Streams and AbortController. No React or runtime dependencies are required.

```sh
npm install @react-chess-tools/react-chess-history
```

## Analyze a player's history

Use `streamGames` for large accounts. Analysis can start as soon as the first game is available. The example uses [chess.js](https://www.npmjs.com/package/chess.js) to get the positions just before the player's moves. Install it separately with `npm install chess.js`.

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
    board.loadPgn(game.pgn);
    for (const move of board.history({ verbose: true })) {
      const player = move.color === "w" ? game.white : game.black;
      if (player?.toLowerCase() === name) {
        yield { url: game.url, fen: move.before, played: move.lan };
      }
    }
  }
}

for await (const position of positions({
  provider: "lichess",
  username: "thibault",
})) {
  // Send each position and the actual move to your engine or analysis queue.
  console.log(position);
}
```

## Collect games in memory

```ts
import { downloadGames } from "@react-chess-tools/react-chess-history";

const games = await downloadGames({ provider: "chess.com", username: "erik" });
```

Both functions take the same options and return the same game records, newest first. `downloadGames` resolves to an array only after the whole request succeeds.

| Option     | Meaning                                                                                                                           |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------- |
| `provider` | `"chess.com"` or `"lichess"`. Use the correct handle for each platform.                                                           |
| `username` | Public username. Surrounding whitespace and case are ignored.                                                                     |
| `limit?`   | Positive integer for the most recent games. Omit for all available games.                                                         |
| `signal?`  | Pass `controller.signal` and call `controller.abort()` to cancel. Breaking out of the loop also closes the stream.                |
| `fetch?`   | Custom Fetch implementation, for example to add server credentials, caching or a proxy. Preserve the supplied headers and signal. |

Each `PlayerGame` contains `provider`, `url`, `white`, `black`, `rated`, `variant` and `pgn`. The two player fields are usernames or `null` for unnamed opponents. Regular chess uses `"standard"`. Other variants keep their provider's key. If Chess.com omits the notation, the record still counts towards the limit and has `pgn: null`.

## Save a PGN on the server

```ts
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

The output file can contain partial data if the pipeline fails. Only publish it once the pipeline completes. For a browser file download, see the [interactive Storybook example](https://github.com/dancamma/react-chess-tools/blob/main/src/stories/examples/History.tsx).

## Provider behavior and failures

- [Chess.com PubAPI](https://support.chess.com/en/articles/9650547-what-is-the-pubapi-and-how-do-i-use-it) exposes monthly archives. The iterator reads one month at a time and sorts it by end time. Recent changes may take time to appear.
- [Lichess](https://lichess.org/api#tag/Games/operation/apiGamesUser) sends one NDJSON stream with PGNs. The iterator decodes records as data arrives. Large histories can take a long time.
- Use one import at a time per provider. HTTP failures throw `GameHistoryHttpError` with `status`, `url` and the raw `retryAfter` header when available. There are no automatic retries. On HTTP 429 respect `Retry-After` and [wait at least a minute for Lichess](https://lichess.org/page/api-tips).
- Cancellation, network failures and malformed data interrupt iteration. Save processed games by URL so another attempt can safely revisit them. A completed empty history yields no games.
- The browser contacts the provider directly. If browser policy or provider filtering blocks the request, use the same functions in a server route. Pass a validated provider and username to your server, and keep secret tokens there.
