import React from "react";

import { ChessGame } from "@react-chess-tools/react-chess-game";

export default function Blitz(): React.JSX.Element {
  return (
    <ChessGame.Root timeControl={{ time: "3+2" }}>
      <ChessGame.Clock.Display color="black" />
      <ChessGame.Board style={{ maxWidth: 400 }} />
      <ChessGame.Clock.Display color="white" />
      <ChessGame.KeyboardControls />
    </ChessGame.Root>
  );
}
