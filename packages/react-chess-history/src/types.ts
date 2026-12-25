export type GameProvider = "chess.com" | "lichess";

export interface GameHistoryOptions {
  provider: GameProvider;
  username: string;
  /** Omit to read the entire public history. */
  limit?: number;
  signal?: AbortSignal;
  /** Supply a custom transport for a proxy, caching or authentication. */
  fetch?: typeof fetch;
}

export interface PlayerGame {
  provider: GameProvider;
  /** Canonical game link, also useful as a storage key. */
  url: string;
  /** Chess.com can omit notation for some games, including variants. */
  pgn: string | null;
  /** "standard" for regular chess, otherwise the provider's variant key. */
  variant: string;
  rated: boolean;
  /** An anonymous or computer opponent may have no username. */
  white: string | null;
  black: string | null;
}
