/** Platform hosting a player's public game archive. */
export type GameProvider = "chess.com" | "lichess";

/** Options shared by streamGames and downloadGames. One call reads one account. */
export interface GameHistoryOptions {
  provider: GameProvider;
  /** Public handle without a URL or @ prefix. Surrounding whitespace and case are ignored. */
  username: string;
  /** Maximum number of records, including games without PGN. Omit for all games. */
  limit?: number;
  /** Abort pending requests and stop delivering buffered games. */
  signal?: AbortSignal;
  /** Defaults to globalThis.fetch. Forward the supplied headers and signal in wrappers. */
  fetch?: typeof fetch;
}

/** One finished game. A missing player name or PGN does not remove a record. */
export interface PlayerGame {
  provider: GameProvider;
  /** Game link, suitable as a storage key across repeated imports. */
  url: string;
  /** Headers and moves in Portable Game Notation. Null when Chess.com omits notation. */
  pgn: string | null;
  /** "standard" for regular chess, otherwise the provider's variant key. */
  variant: string;
  /** Whether the game was rated. */
  rated: boolean;
  /** White's username, or null for an unnamed opponent. */
  white: string | null;
  /** Black's username, or null for an unnamed opponent. */
  black: string | null;
}
