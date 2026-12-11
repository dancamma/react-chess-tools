import { PUZZLES } from "./positions";

export function app(imports: string, body: string, setup = "") {
  return `${imports}

${setup && setup + "\n\n"}export default function App() {
  return (
${body
  .split("\n")
  .map((line) => "    " + line)
  .join("\n")}
  );
}`;
}

const gameImport =
  'import { ChessGame } from "@react-chess-tools/react-chess-game";';
const board = "<ChessGame.Board style={{ maxWidth: 480 }} />";
const keyboard = `<ChessGame.KeyboardControls controls={{
    a: ({ methods }) => methods.goToPreviousMove(),
    d: ({ methods }) => methods.goToNextMove(),
    w: ({ methods }) => methods.goToStart(),
    s: ({ methods }) => methods.goToEnd(),
  }} />`;

function game(part: string) {
  return app(
    gameImport,
    `<ChessGame.Root>
  ${part}
  ${board}
</ChessGame.Root>`,
  );
}

function timed(
  time: string,
  extra = "",
  setup = "",
  start = "immediate",
  manualSwitch = false,
) {
  return app(
    setup
      ? gameImport.replace("ChessGame", "ChessGame, useChessGameContext")
      : gameImport,
    `<ChessGame.Root${manualSwitch ? " autoSwitchOnMove={false}" : ""} timeControl={{
  time: ${time},
  clockStart: "${start}",
}}>
  <ChessGame.Clock.Display color="black" />
  ${board}
  <ChessGame.Clock.Display color="white" />${extra ? "\n  " + extra : ""}
</ChessGame.Root>`,
    setup,
  );
}

export const games = {
  default: app(
    gameImport.replace("ChessGame", "ChessGame, useChessGameContext"),
    `<ChessGame.Root>
  ${board}
  <ChessGame.KeyboardControls />
  <History />
</ChessGame.Root>`,
    `function History() {
  const { methods, gameEvent } = useChessGameContext();
  return (
    <div>
      <button onClick={methods.goToPreviousMove}>Back</button>
      <button onClick={methods.goToEnd}>Latest</button>
      <button onClick={methods.flipBoard}>Flip</button>
      <output>{gameEvent?.type}</output>
    </div>
  );
}`,
  ),
  "with-sounds": game("<ChessGame.Sounds />"),
  "with-custom-sounds":
    game(`{/* Serve these files from your app’s public/audio folder. */}
  <ChessGame.Sounds sounds={{
    move: "/audio/move.ogg",
    capture: "/audio/capture.ogg",
  }} />`),
  "with-keyboard-controls": game(keyboard),
  "with-clock-blitz": timed('"3+2"', "", "", "delayed"),
  "with-clock-bullet": timed('"1+0"'),
  "with-clock-controls": timed(
    '"3+2"',
    `<ChessGame.Clock.PlayPause />
  <ChessGame.Clock.Switch>Switch</ChessGame.Clock.Switch>
  <ChessGame.Clock.Reset>Reset</ChessGame.Clock.Reset>`,
    "",
    "immediate",
    true,
  ),
  "with-server-controlled-clock": timed(
    '"2+2"',
    "<Correction />",
    `function Correction() {
  const { clock } = useChessGameContext();
  if (!clock) return null;
  function applySnapshot(whiteMs: number, blackMs: number) {
    clock?.methods.setTime("white", whiteMs);
    clock?.methods.setTime("black", blackMs);
  }
  return (
    <button onClick={() => applySnapshot(115000, 120000)}>
      Apply server times
    </button>
  );
}`,
  ),
  "with-clock-multi-period": timed(`[
    { baseTime: 120, moves: 5 },
    { baseTime: 60 },
  ]`),
  promotion: app(
    gameImport,
    `<ChessGame.Root fen="8/P5k1/8/8/8/8/8/4K3 w - - 0 1">
  <ChessGame.Board
    promotionDialogLabel="Choose a piece for White"
    promotionLabels={{ n: "Knight (underpromotion)" }}
  />
</ChessGame.Root>`,
  ),
};

function puzzle(key: keyof typeof PUZZLES, part = "", props = "", theme = "") {
  return app(
    'import { ChessPuzzle } from "@react-chess-tools/react-chess-puzzle";' +
      (part ? "\n" + gameImport : ""),
    `<ChessPuzzle.Root puzzle={puzzle}${props}>${part ? "\n  " + part : ""}
  <ChessPuzzle.Board />
  <ChessPuzzle.Hint>Hint</ChessPuzzle.Hint>
  <ChessPuzzle.Reset>Retry</ChessPuzzle.Reset>
</ChessPuzzle.Root>`,
    `const puzzle = ${JSON.stringify(PUZZLES[key], null, 2)};${theme}`,
  );
}

export const puzzles = {
  example: puzzle("sacrifice"),
  "with-orientation": puzzle("black"),
  underpromotion: puzzle("promotion"),
  "with-sounds": puzzle("sacrifice", "<ChessGame.Sounds />"),
  "with-keyboard-controls": puzzle("sacrifice", keyboard),
  "multi-mate-puzzle": puzzle("mates", "", " solveOnCheckmate"),
  "multi-mate-puzzle-strict": puzzle("mates", "", " solveOnCheckmate={false}"),
};

export function gameThemeCode(preset: string, overrides?: object) {
  return app(
    gameImport.replace(
      "ChessGame",
      overrides ? "ChessGame, mergeThemeWith, themes" : "ChessGame, themes",
    ),
    `<ChessGame.Root theme={${overrides ? "theme" : "themes." + preset}}>
  ${board}
</ChessGame.Root>`,
    overrides
      ? `const theme = mergeThemeWith(themes.${preset}, ${JSON.stringify(overrides, null, 2)});`
      : "",
  );
}

export function puzzleThemeCode(colors: object) {
  return puzzle(
    "sacrifice",
    "",
    " theme={theme}",
    `\n\nconst theme = ${JSON.stringify({ puzzle: colors }, null, 2)};`,
  );
}
