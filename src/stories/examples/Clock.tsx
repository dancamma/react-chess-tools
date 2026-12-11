import React from "react";

import { ChessClock } from "@react-chess-tools/react-chess-clock";

export default function Clock(): React.JSX.Element {
  return (
    <ChessClock.Root timeControl={{ time: "5+3", clockStart: "manual" }}>
      <ChessClock.Display
        color="white"
        formatTime={(ms) => `White · ${Math.ceil(ms / 1000)}s`}
      />
      <ChessClock.Display
        color="black"
        formatTime={(ms) => `Black · ${Math.ceil(ms / 1000)}s`}
      />
      <ChessClock.PlayPause />
      <ChessClock.Switch>Switch</ChessClock.Switch>
      <ChessClock.Reset>Reset</ChessClock.Reset>
    </ChessClock.Root>
  );
}
