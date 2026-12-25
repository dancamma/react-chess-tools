import type { GameHistoryOptions } from "./types";

export class GameHistoryHttpError extends Error {
  readonly status: number;
  readonly retryAfter: string | null;

  constructor(
    readonly url: string,
    response: Response,
  ) {
    super(`Game history request failed (HTTP ${response.status}): ${url}`);
    this.name = "GameHistoryHttpError";
    this.status = response.status;
    this.retryAfter = response.headers.get("Retry-After");
  }
}

export async function request(
  url: string,
  { fetch: fetchGames = globalThis.fetch, signal }: GameHistoryOptions,
  accept = "application/json",
) {
  signal?.throwIfAborted();
  const headers = new Headers({ Accept: accept });
  // Both APIs can reject generic Node clients. Browsers manage their own user agent.
  if (typeof process !== "undefined" && process.versions?.node) {
    headers.set(
      "User-Agent",
      "react-chess-tools (+https://github.com/dancamma/react-chess-tools)",
    );
  }

  const response = await fetchGames(url, { headers, signal });
  if (!response.ok) {
    await response.body?.cancel();
    throw new GameHistoryHttpError(url, response);
  }
  return response;
}
