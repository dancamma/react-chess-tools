import React from "react";

import {
  ChessGame,
  useChessGameContext,
} from "@react-chess-tools/react-chess-game";
import {
  ChessStockfish,
  useStockfish,
  formatEvaluation,
} from "@react-chess-tools/react-chess-stockfish";

const workerOptions = { workerPath: "/stockfish/stockfish.js" };
const config = { depth: 12, multiPV: 2 };

function Results() {
  const { info } = useStockfish();
  if (info.error) return <p role="alert">{info.error.message}</p>;
  return (
    <>
      <p>
        {info.status} · Depth {info.depth} · {formatEvaluation(info.evaluation)}
      </p>
      {info.principalVariations.map((line) => (
        <p key={line.rank}>
          {line.rank}. {line.moves.map((move) => move.san).join(" ")}
        </p>
      ))}
    </>
  );
}

function Analysis() {
  const { currentFen } = useChessGameContext();
  return (
    <ChessStockfish.Root
      fen={currentFen}
      workerOptions={workerOptions}
      config={config}
    >
      <Results />
    </ChessStockfish.Root>
  );
}

export default function Study(): React.JSX.Element {
  return (
    <ChessGame.Root>
      <ChessGame.Board style={{ maxWidth: 400 }} />
      <ChessGame.KeyboardControls />
      <Analysis />
    </ChessGame.Root>
  );
}
