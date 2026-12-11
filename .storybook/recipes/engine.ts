import { app } from "./board";
import {
  FEN_POSITIONS,
  FAIRY_STOCKFISH_WORKER_PATH,
  STOCKFISH_WORKER_PATH,
} from "./positions";

const worker = (fairy: boolean) =>
  fairy
    ? `{ workerPath: "${FAIRY_STOCKFISH_WORKER_PATH}", engineType: "fairy-stockfish" }`
    : `{ workerPath: "${STOCKFISH_WORKER_PATH}" }`;

const bar = "<ChessStockfish.EvaluationBar showEvaluation />";
const horizontal =
  '<ChessStockfish.EvaluationBar orientation="horizontal" showEvaluation />';
const lines = "<ChessStockfish.EngineLines />";
const css = `<style>{\`
    [data-stockfish-orientation] {
      position: relative; overflow: hidden;
      background: #39433e; height: 28px;
    }
    [data-stockfish-orientation="vertical"] { width: 52px; height: 200px; }
    [data-stockfish-fill] { position: absolute; inset: 0; background: white; }
    [data-stockfish-eval-text] { position: relative; color: white; mix-blend-mode: difference; }
  \`}</style>`;

function analysis(
  position: keyof typeof FEN_POSITIONS,
  view: string,
  multiPV = 1,
  depth = 14,
  fairy = false,
) {
  const status = view === "<Status />";
  const styles = [
    view.includes("EvaluationBar") ? css : "",
    view.includes("EngineLines")
      ? '<style>{"[data-eval-text] { margin-right: 1em }"}</style>'
      : "",
  ].filter(Boolean);
  return app(
    `import { ChessStockfish${status ? ", useStockfish" : ""} } from "@react-chess-tools/react-chess-stockfish";`,
    `<ChessStockfish.Root
  fen="${FEN_POSITIONS[position]}"
  workerOptions={${worker(fairy)}}
  config={{ depth: ${depth}, multiPV: ${multiPV}${fairy ? ", skillLevel: -8, threads: 2" : ""} }}
>
  ${[...styles, view].join("\n  ")}
</ChessStockfish.Root>`,
    status
      ? `function Status() {
  const { info, methods } = useStockfish();
  if (info.error) return <p role="alert">{info.error.message}</p>;
  return (
    <button disabled={info.status === "initializing"}
      onClick={info.isEngineThinking ? methods.stopAnalysis : methods.startAnalysis}>
      {info.isEngineThinking ? "Stop" : "Start"} · Depth {info.depth}
    </button>
  );
}`
      : "",
  );
}

const both = bar + "\n  " + lines;
export const engines = {
  "full-layout": analysis("starting", both, 3, 16),
  "eval-bar-only": analysis("italian", bar),
  "engine-lines-only": analysis("italian", lines, 3),
  "horizontal-layout": analysis("whiteWinning", horizontal + "\n  " + lines, 2),
  "status-indicator": analysis("starting", "<Status />", 1, 22),
  "stockfish-classic-engine": analysis("italian", both, 3),
  "fairy-stockfish-classic-chess": analysis("italian", both, 3, 14, true),
};

export const variations = {
  basic: analysis("italian", lines, 3),
  "black-to-move": analysis("blackWinning", lines, 2),
  "white-winning": analysis("whiteWinning", lines, 2),
  "mate-in-three": analysis("mateIn3", lines, 2),
  clickable: analysis(
    "italian",
    `<ChessStockfish.EngineLines
    onLineClick={(rank, pv) => {
      console.log(rank, pv.moves.map(move => move.uci));
    }}
  />`,
    3,
  ),
  "as-child": analysis(
    "italian",
    `<ChessStockfish.EngineLines asChild>
    <section aria-label="Candidate moves" />
  </ChessStockfish.EngineLines>`,
    2,
  ),
  "max-lines-overflow": analysis(
    "starting",
    "<ChessStockfish.EngineLines maxLines={1} />",
    2,
  ),
  "multi-pv": analysis("italian", lines, 4),
};

export const bars = {
  vertical: analysis("starting", bar),
  horizontal: analysis("whiteWinning", horizontal),
  perspective: analysis(
    "whiteWinning",
    bar + '\n  <ChessStockfish.EvaluationBar perspective="b" showEvaluation />',
  ),
  "no-text": analysis(
    "starting",
    "<ChessStockfish.EvaluationBar showEvaluation={false} />",
  ),
  "as-child": analysis(
    "starting",
    `<ChessStockfish.EvaluationBar asChild showEvaluation>
    <section aria-label="Position evaluation" />
  </ChessStockfish.EvaluationBar>`,
  ),
  "mate-score": analysis("mateIn3", bar),
  "white-winning": analysis("whiteWinning", horizontal),
  "black-winning": analysis("blackWinning", horizontal),
};

function match(black: string, white?: number, fairy = true) {
  const board = white
    ? '<ChessGame.Board style={{ maxWidth: 480, pointerEvents: "none" }} />'
    : "<Board />";
  const humanInput = white
    ? ""
    : `

function Board() {
  const { info, isLatestMove } = useChessGameContext();
  const canPlay = isLatestMove && info.turn === "w" && !info.isGameOver;
  return <ChessGame.Board style={{
    maxWidth: 480,
    pointerEvents: canPlay ? "auto" : "none",
  }} />;
}`;
  return app(
    `import { ChessGame${white ? "" : ", useChessGameContext"} } from "@react-chess-tools/react-chess-game";
import { ChessBot } from "@react-chess-tools/react-chess-bot";`,
    `<ChessGame.Root>
  ${board}
  <ChessGame.KeyboardControls />${
    white
      ? `
  <ChessBot.Player color="w" strength={{ level: ${white} }}
    workerOptions={options} />`
      : ""
  }
  <ChessBot.Player color="b"
    ${black}
    workerOptions={options} />
</ChessGame.Root>`,
    `const options = ${worker(fairy)} as const;${humanInput}`,
  );
}

export const bots = {
  "human-vs-bot": match("strength={{ level: 4 }}"),
  "bot-vs-bot": match("strength={{ level: 5 }}", 4),
  "plain-stockfish": match(
    'strength={{ level: 5 }} variability="low"',
    undefined,
    false,
  ),
  "custom-weak-bot":
    match(`strength={{ custom: { skillLevel: -20, moveTimeMs: 1 } }}
    variability="high" moveDelay={{ min: 300, max: 800 }}`),
  "bot-arena": match('strength={{ level: 4 }} variability="none"', 3),
};
