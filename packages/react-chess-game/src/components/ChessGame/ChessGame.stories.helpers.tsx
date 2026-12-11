import React from "react";

import type { ClockColor } from "@react-chess-tools/react-chess-clock";

import { useChessGameContext } from "../../hooks/useChessGameContext";
import { Button } from "@story-helpers";

export function MoveStatus() {
  const {
    game,
    info,
    gameEvent,
    currentMoveIndex,
    isLatestMove,
    isPlayable,
    methods,
  } = useChessGameContext();
  const turn = info.turn === "w" ? "White" : "Black";
  return (
    <div className="text-center text-sm">
      <p role="status">
        {!isLatestMove
          ? "Reviewing history"
          : info.isGameOver
            ? "Game over"
            : !isPlayable
              ? "Input disabled"
              : turn + " to move"}
        {gameEvent?.type === "move-made" &&
          " · Last move " + gameEvent.move.san}
        {gameEvent?.type === "illegal-move" && " · Illegal move"}
      </p>
      <div className="flex flex-wrap gap-2 mt-2 justify-center">
        <Button
          variant="outline"
          disabled={currentMoveIndex < 0}
          onClick={methods.goToPreviousMove}
        >
          Back
        </Button>
        <Button
          variant="outline"
          disabled={isLatestMove}
          onClick={methods.goToEnd}
        >
          Latest
        </Button>
        <Button variant="outline" onClick={methods.flipBoard}>
          Flip
        </Button>
      </div>
      <p className="mt-2 break-words max-w-story">
        {game
          .history()
          .slice(0, currentMoveIndex + 1)
          .join(" ")}
      </p>
    </div>
  );
}

export function PeriodProgress() {
  const { clock } = useChessGameContext();
  if (!clock) return null;
  return (
    <div className="text-sm flex flex-wrap gap-4">
      {(["white", "black"] as const).map((color) => (
        <span className="capitalize" key={color}>
          {color} ·{" "}
          {clock.currentPeriodIndex[color] === 0
            ? clock.periodMoves[color] + "/5"
            : "Final period"}
        </span>
      ))}
    </div>
  );
}

export function ServerCorrection() {
  const { clock, info } = useChessGameContext();
  const [lag, setLag] = React.useState(1000);
  const [pending, setPending] = React.useState<{
    player: ClockColor;
    amount: number;
    delay: number;
  } | null>(null);
  const [message, setMessage] = React.useState("No corrections yet");
  const latest = React.useRef(clock);
  latest.current = clock;
  React.useEffect(() => {
    if (!pending) return;
    const timer = setTimeout(() => {
      const current = latest.current;
      if (current && !current.timeout && !info.isGameOver) {
        // Rebase both balances together. setTime restarts interpolation for the active side.
        const corrected = { ...current.times };
        corrected[pending.player] = Math.max(
          0,
          corrected[pending.player] + pending.amount,
        );
        current.methods.setTime("white", corrected.white);
        current.methods.setTime("black", corrected.black);
        setMessage(
          "Applied · " +
            pending.player +
            (pending.amount > 0 ? " +15 s" : " −15 s"),
        );
      } else setMessage("Game finished before delivery");
      setPending(null);
    }, pending.delay);
    return () => clearTimeout(timer);
  }, [pending, info.isGameOver]);

  return (
    <div className="grid gap-3 text-sm text-center">
      <label className="flex gap-2 items-center justify-center">
        Simulated lag
        <input
          type="range"
          min={0}
          max={3000}
          step={100}
          value={lag}
          disabled={!!pending}
          onChange={(event) => setLag(Number(event.target.value))}
        />
        {lag} ms
      </label>
      <div className="flex flex-wrap gap-3 justify-center">
        {(["white", "black"] as const).map((player) => (
          <div key={player} className="flex gap-1 items-center capitalize">
            {player}
            {[15000, -15000].map((amount) => (
              <Button
                variant="outline"
                key={amount}
                aria-label={
                  (amount > 0
                    ? "Add 15 seconds to "
                    : "Remove 15 seconds from ") + player
                }
                disabled={!!pending || !!clock?.timeout || info.isGameOver}
                onClick={() => setPending({ player, amount, delay: lag })}
              >
                {amount > 0 ? "+15 s" : "−15 s"}
              </Button>
            ))}
          </div>
        ))}
      </div>
      <span role="status">
        {pending ? "Waiting for a simulated update…" : message}
      </span>
    </div>
  );
}

export function GameStatus({ className }: { className?: string }) {
  const { info, clock } = useChessGameContext();

  const timeout = clock?.timeout;
  const status = clock?.status;

  let message: string | null = null;

  if (timeout) {
    const winner = timeout === "white" ? "Black" : "White";
    message = `${winner} wins on time`;
  } else if (info.isCheckmate) {
    const winner = info.turn === "w" ? "Black" : "White";
    message = `Checkmate! ${winner} wins`;
  } else if (info.isStalemate) {
    message = "Stalemate - Draw";
  } else if (info.isThreefoldRepetition) {
    message = "Draw by repetition";
  } else if (info.isInsufficientMaterial) {
    message = "Draw by insufficient material";
  } else if (info.isDraw) {
    message = "Draw";
  }

  if (!message && status !== "finished") return null;

  return (
    <div
      className={className}
      style={{
        padding: "8px 16px",
        background: message ? "#1a1a2e" : "#f5f5f5",
        borderRadius: "8px",
        fontWeight: 600,
        fontSize: "14px",
        color: message ? "#fff" : "#666",
        textAlign: "center",
      }}
    >
      {message || "Game in progress"}
    </div>
  );
}
