import React from "react";

import {
  ChessGame,
  useChessGameContext,
} from "@react-chess-tools/react-chess-game";

function History() {
  const { game, methods, currentMoveIndex, isLatestMove } =
    useChessGameContext();
  return (
    <div>
      <button
        disabled={currentMoveIndex < 0}
        onClick={methods.goToPreviousMove}
      >
        Back
      </button>
      <button disabled={isLatestMove} onClick={methods.goToEnd}>
        Latest
      </button>
      <button onClick={methods.flipBoard}>Flip</button>
      <p>
        {game
          .history()
          .slice(0, currentMoveIndex + 1)
          .join(" ") || "Starting position"}
      </p>
    </div>
  );
}

export default function Game(): React.JSX.Element {
  return (
    <ChessGame.Root>
      <ChessGame.Board style={{ maxWidth: 400 }} />
      <ChessGame.KeyboardControls />
      <History />
    </ChessGame.Root>
  );
}
