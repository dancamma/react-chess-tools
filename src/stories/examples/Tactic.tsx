import React from "react";

import {
  ChessPuzzle,
  useChessPuzzleContext,
} from "@react-chess-tools/react-chess-puzzle";

const puzzle = {
  fen: "4kb1r/p2r1ppp/4qn2/1B2p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 0 1",
  moves: ["Bxd7+", "Nxd7", "Qb8+", "Nxb8", "Rd8#"],
};

function Feedback() {
  const { status, hint, isPlayerTurn } = useChessPuzzleContext();
  return (
    <>
      <p role="status">
        {status === "solved"
          ? "Checkmate!"
          : status === "failed"
            ? "Try again"
            : isPlayerTurn
              ? "White to move"
              : "Waiting for Black"}
      </p>
      <ChessPuzzle.Hint disabled={!isPlayerTurn || hint === "move"}>
        {hint === "none"
          ? "Hint"
          : hint === "piece"
            ? "Show move"
            : "Move shown"}
      </ChessPuzzle.Hint>
      <ChessPuzzle.Reset>Retry</ChessPuzzle.Reset>
    </>
  );
}

export default function Tactic(): React.JSX.Element {
  return (
    <ChessPuzzle.Root puzzle={puzzle}>
      <ChessPuzzle.Board style={{ maxWidth: 400 }} />
      <Feedback />
    </ChessPuzzle.Root>
  );
}
