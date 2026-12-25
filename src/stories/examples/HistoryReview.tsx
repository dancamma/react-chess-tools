import React, { useState } from "react";

import { Chess } from "chess.js";
import { ChessGame } from "@react-chess-tools/react-chess-game";
import type { PlayerGame } from "@react-chess-tools/react-chess-history";
import {
  ChessStockfish,
  formatEvaluation,
  useStockfish,
} from "@react-chess-tools/react-chess-stockfish";

const workerOptions = { workerPath: "/stockfish/stockfish.js" };
const config = { depth: 12 };

function Suggestion() {
  const { info } = useStockfish();
  if (info.error) return <p role="alert">{info.error.message}</p>;
  const best = info.bestLine?.moves[0];
  if (!best) return <p>Analyzing…</p>;
  return (
    <p>
      Best move <strong>{best.san}</strong> ·{" "}
      {formatEvaluation(info.evaluation)} · Depth {info.depth}
    </p>
  );
}

function playerMoves(
  game: Pick<PlayerGame, "white" | "black" | "pgn" | "variant">,
  username: string,
) {
  if (!game.pgn || game.variant !== "standard") return [];
  const board = new Chess();
  board.loadPgn(game.pgn);
  return board.history({ verbose: true }).filter((move) => {
    const player = move.color === "w" ? game.white : game.black;
    return player?.toLowerCase() === username.trim().toLowerCase();
  });
}

const sample = {
  white: "Alice",
  black: "Bob",
  variant: "standard",
  pgn: '[White "Alice"]\n[Black "Bob"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1',
};

const move = playerMoves(sample, "Alice")[1];

export default function HistoryReview() {
  const [after, setAfter] = useState(false);
  const fen = after ? move.after : move.before;
  return (
    <>
      <ChessGame.Root fen={fen} disabled>
        <ChessGame.Board />
      </ChessGame.Root>
      <button aria-pressed={!after} onClick={() => setAfter(false)}>
        Before {move.san}
      </button>
      <button aria-pressed={after} onClick={() => setAfter(true)}>
        After {move.san}
      </button>
      <p>{after ? "Black" : "White"} to move</p>
      <ChessStockfish.Root
        fen={fen}
        workerOptions={workerOptions}
        config={config}
      >
        <Suggestion />
      </ChessStockfish.Root>
    </>
  );
}
