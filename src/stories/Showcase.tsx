import React, { useState } from "react";

import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  ChartNoAxesCombined,
  ChessKnight,
  Download,
  ChevronLeft,
  ChevronRight,
  Palette,
  Puzzle,
  RotateCcw,
  Timer,
  ArrowUpDown,
} from "lucide-react";
import {
  ChessGame,
  useChessGameContext,
} from "@react-chess-tools/react-chess-game";
import {
  ChessPuzzle,
  useChessPuzzleContext,
} from "@react-chess-tools/react-chess-puzzle";

const FEATURES = [
  [
    "Game",
    ChessKnight,
    "Play legal moves, review the position and promote a pawn.",
    "chessgame--with-keyboard-controls",
  ],
  [
    "Puzzle",
    Puzzle,
    "Teach tactics with hints and automatic replies.",
    "chesspuzzle--example",
  ],
  [
    "Clock",
    Timer,
    "Compare Fischer, delay and Bronstein timing.",
    "chessclock--timing-methods",
  ],
  [
    "Stockfish",
    ChartNoAxesCombined,
    "Explore evaluations and candidate moves in a worker.",
    "chessstockfish--full-layout",
  ],
  [
    "Bot",
    Bot,
    "Face the engine or watch two bots play.",
    "chessbot--human-vs-bot",
  ],
  [
    "History",
    Download,
    "Download player games from Chess.com or Lichess.",
    "history--download",
  ],
  [
    "Theming",
    Palette,
    "Mix board colors, compare presets and export a theme.",
    "theming-theme-builder--builder",
  ],
] as const;

const THEME = {
  board: {
    lightSquare: { backgroundColor: "#f4edd7" },
    darkSquare: { backgroundColor: "#689486" },
  },
  state: {
    lastMove: "rgba(255,195,63,0.64)",
    activeSquare: "rgba(255,195,63,0.7)",
  },
};

const MATE = { fen: "6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1", moves: ["Re8#"] };
const BLITZ = { time: "3+2" } as const;

function Tactic() {
  const { status, resetPuzzle, onHint, hint } = useChessPuzzleContext();
  const finished = status === "solved" || status === "failed";
  return (
    <>
      <ChessPuzzle.Board />
      <div className="demo-controls">
        <span role="status">
          {status === "solved"
            ? "Checkmate!"
            : status === "failed"
              ? "Try again"
              : "White to mate in one"}
        </span>
        {!finished && hint !== "move" && (
          <button onClick={onHint}>
            {hint === "none" ? "Hint" : "Show move"}
          </button>
        )}
        <button onClick={resetPuzzle} aria-label="Reset puzzle">
          <RotateCcw size={16} />
        </button>
      </div>
    </>
  );
}

function Match({ reset }: { reset: () => void }) {
  const { clock, info, methods, currentMoveIndex, isLatestMove } =
    useChessGameContext();
  const turn = info.turn === "w" ? "White" : "Black";
  const label = clock?.timeout
    ? "Time out"
    : info.isCheckmate
      ? "Checkmate"
      : info.isDraw
        ? "Draw"
        : `${turn} to move`;
  return (
    <>
      <ChessGame.Board />
      <ChessGame.KeyboardControls />
      <div className="demo-controls">
        {clock && !clock.timeout && !info.isGameOver ? (
          <div className="demo-times">
            <ChessGame.Clock.Display color="white" aria-label="White" />
            <ChessGame.Clock.Display color="black" aria-label="Black" />
          </div>
        ) : (
          <span role="status">
            {isLatestMove ? label : `Review · ${currentMoveIndex + 1}`}
          </span>
        )}
        {!clock && (
          <>
            <button
              disabled={currentMoveIndex < 0}
              onClick={methods.goToPreviousMove}
              aria-label="Previous move"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              disabled={isLatestMove}
              onClick={methods.goToNextMove}
              aria-label="Next move"
            >
              <ChevronRight size={18} />
            </button>
          </>
        )}
        <button onClick={methods.flipBoard} aria-label="Flip board">
          <ArrowUpDown size={16} />
        </button>
        <button onClick={reset} aria-label="Reset game">
          <RotateCcw size={16} />
        </button>
      </div>
    </>
  );
}

function Demo() {
  const [mode, setMode] = useState("Play");
  const [round, setRound] = useState(0);
  return (
    <section className="demo" aria-label="Try the components">
      <div className="demo-switch" role="group" aria-label="Choose a demo">
        {["Play", "Puzzle", "Blitz 3+2"].map((name) => (
          <button
            key={name}
            aria-pressed={name === mode}
            onClick={() => setMode(name)}
          >
            {name}
          </button>
        ))}
      </div>
      {mode === "Puzzle" ? (
        <ChessPuzzle.Root theme={THEME} puzzle={MATE}>
          <Tactic />
        </ChessPuzzle.Root>
      ) : (
        <ChessGame.Root
          theme={THEME}
          key={mode + round}
          timeControl={mode === "Play" ? undefined : BLITZ}
        >
          <Match reset={() => setRound((r) => r + 1)} />
        </ChessGame.Root>
      )}
    </section>
  );
}

export function Showcase() {
  return (
    <div className="sb-unstyled showcase">
      <div className="hero">
        <div>
          <div className="eyebrow">
            <span />
            Component library · React + TypeScript
          </div>
          <h1>
            React <br />
            Chess <em>Tools</em>
          </h1>
          <p>
            Build a chess app, one component at a time. Start with a playable
            board, then add a clock, tactics or an engine opponent.
          </p>
          <div className="hero-links">
            <a
              target="_top"
              href="./?path=/docs/getting-started-quick-start--docs"
            >
              Quick start <ArrowRight size={17} />
            </a>
            <a
              target="_top"
              href="./?path=/docs/getting-started-examples--docs"
            >
              Examples
            </a>
            <a
              href="https://github.com/dancamma/react-chess-tools"
              target="_blank"
              rel="noreferrer"
            >
              GitHub <ArrowUpRight size={16} />
            </a>
          </div>
        </div>
        <Demo />
      </div>
      <h2>Explore the toolkit</h2>
      <div className="catalog">
        {FEATURES.map(([name, Icon, description, story]) => {
          const prefix =
            name === "Theming"
              ? "theming"
              : "packages-react-chess-" + name.toLowerCase();
          return (
            <article key={name}>
              <Icon size={24} strokeWidth={1.7} />
              <h3>{name}</h3>
              <p>{description}</p>
              <div>
                <a
                  target="_top"
                  href={`./?path=/docs/${prefix}-overview--docs`}
                >
                  Guide <ArrowRight size={14} />
                </a>
                <a
                  target="_top"
                  href={`./?path=/story/${name === "Theming" ? story : prefix + "-" + story}`}
                >
                  Demo <ArrowUpRight size={14} />
                </a>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
