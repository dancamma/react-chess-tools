import React, { useState } from "react";

import {
  ChessGame,
  useChessGameContext,
} from "@react-chess-tools/react-chess-game";
import {
  ChessBot,
  type BotStateSnapshot,
} from "@react-chess-tools/react-chess-bot";

const workerOptions = { workerPath: "/stockfish/stockfish.js" };

function Match() {
  const { info } = useChessGameContext();
  const [bot, setBot] = useState<BotStateSnapshot | null>(null);
  return (
    <>
      <ChessGame.Board
        style={{
          maxWidth: 400,
          pointerEvents: info.turn === "b" ? "none" : "auto",
        }}
      />
      <ChessBot.Player
        color="b"
        workerOptions={workerOptions}
        strength={{ level: 4 }}
        moveDelay={350}
        onStateChange={setBot}
      />
      <p role="status">
        {bot?.error?.message ??
          (info.isGameOver
            ? "Game over"
            : info.turn === "w"
              ? bot?.lastMove
                ? "Black played " + bot.lastMove.san + " · Your move"
                : "Your move"
              : `Black · ${bot?.status ?? "loading"}`)}
      </p>
    </>
  );
}

export default function Bot(): React.JSX.Element {
  return (
    <ChessGame.Root>
      <Match />
    </ChessGame.Root>
  );
}
