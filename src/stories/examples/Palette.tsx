import React, { useState } from "react";

import { ChessGame, themes } from "@react-chess-tools/react-chess-game";

export default function Palette(): React.JSX.Element {
  const [preset, setPreset] = useState<keyof typeof themes>("default");
  return (
    <ChessGame.Root theme={themes[preset]}>
      <ChessGame.Board style={{ maxWidth: 400 }} />
      {(["default", "lichess", "chessCom"] as const).map((name) => (
        <button
          key={name}
          aria-pressed={preset === name}
          onClick={() => setPreset(name)}
        >
          {name}
        </button>
      ))}
    </ChessGame.Root>
  );
}
