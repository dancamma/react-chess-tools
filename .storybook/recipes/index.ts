import history from "../../src/stories/examples/History.tsx?raw";
import historyReview from "../../src/stories/examples/HistoryReview.tsx?raw";
import { games, puzzles, gameThemeCode, puzzleThemeCode } from "./board";
import { clocks } from "./clock";
import { bars, bots, engines, variations } from "./engine";

function group<T extends Record<string, string>>(
  name: string,
  prefix: string,
  examples: T,
  titles: Record<keyof T, string>,
) {
  return Object.entries(examples).map(([key, code]) => ({
    name,
    id: prefix + "--" + key,
    title: titles[key],
    code,
  }));
}

export const recipes = [
  ...group("Game", "packages-react-chess-game-chessgame", games, {
    default: "Play a game and review move history",
    "with-sounds": "Listen to built-in move sounds",
    "with-custom-sounds": "Replace move and capture audio",
    "with-keyboard-controls": "Bind custom keyboard shortcuts",
    "with-clock-blitz": "Play blitz with a delayed 3+2 clock",
    "with-clock-bullet": "Start a one-minute bullet game",
    "with-clock-controls": "Pause and switch during a game",
    "with-server-controlled-clock": "Correct live clock times from a server",
    "with-clock-multi-period": "Add time after five moves",
    promotion: "Customize the pawn promotion menu",
  }),
  ...group("Puzzle", "packages-react-chess-puzzle-chesspuzzle", puzzles, {
    example: "Solve two tactics with hints and replies",
    "with-orientation": "Find mate as Black",
    underpromotion: "Underpromote to a knight",
    "with-sounds": "Add sounds to a puzzle",
    "with-keyboard-controls": "Review a solution with the keyboard",
    "multi-mate-puzzle": "Accept any checkmate",
    "multi-mate-puzzle-strict": "Require the exact mating move",
  }),
  ...group("Clock", "packages-react-chess-clock-chessclock", clocks, {
    default: "Run a standalone chess clock",
    "timing-methods": "Compare Fischer, delay and Bronstein",
    "clock-start-modes": "Compare delayed, immediate and manual starts",
    "time-odds": "Give players different starting times",
    "display-formats": "Format minutes, seconds and tenths",
    callbacks: "Track switches, ticks and timeouts",
    "dynamic-reset": "Reset with a different time control",
    "multi-period": "Test tournament periods in four moves",
    "server-sync": "Apply a server snapshot in milliseconds",
    "as-child": "Use asChild with custom clock buttons",
  }),
  ...group(
    "Analysis",
    "packages-react-chess-stockfish-chessstockfish",
    engines,
    {
      "full-layout": "Analyze a FEN with Stockfish",
      "eval-bar-only": "Display only the evaluation bar",
      "engine-lines-only": "Compare three candidate moves",
      "horizontal-layout": "Place a horizontal bar above the lines",
      "status-indicator": "Stop a search and recover from an invalid FEN",
      "stockfish-classic-engine": "Analyze the Italian Game with Stockfish",
      "fairy-stockfish-classic-chess": "Run Fairy-Stockfish with two threads",
    },
  ),
  ...group(
    "Engine lines",
    "packages-react-chess-stockfish-enginelines",
    variations,
    {
      basic: "Read a principal variation",
      "black-to-move": "Number a line starting with Black",
      "white-winning": "Find a winning capture for White",
      "mate-in-three": "Follow a forced mate in three",
      clickable: "Select a line and compare SAN with UCI",
      "as-child": "Render lines in a section with asChild",
      "max-lines-overflow": "Limit visible rows with maxLines",
      "multi-pv": "Request more candidates with multiPV",
    },
  ),
  ...group("Evaluation", "packages-react-chess-stockfish-evaluationbar", bars, {
    vertical: "Read a vertical evaluation bar",
    horizontal: "Read a horizontal evaluation bar",
    perspective: "Reverse the bar for Black",
    "no-text": "Toggle the numeric score",
    "as-child": "Wrap the bar with asChild",
    "mate-score": "Recognize a mate score",
    "white-winning": "Interpret a positive score",
    "black-winning": "Interpret a negative score",
  }),
  ...group("Bot", "packages-react-chess-bot-chessbot", bots, {
    "human-vs-bot": "Choose a Fairy-Stockfish opponent",
    "bot-vs-bot": "Watch two bots play each other",
    "plain-stockfish": "Play against standard Stockfish",
    "custom-weak-bot": "Set custom skill and move delay",
    "bot-arena": "Run a round-robin bot tournament",
  }),
  ...group(
    "History",
    "packages-react-chess-history-history",
    { download: history, review: historyReview },
    {
      download: "Download games from Chess.com or Lichess",
      review: "Review a player’s move with Stockfish",
    },
  ),
  ...group(
    "Themes",
    "theming-theme-builder",
    {
      builder: gameThemeCode("lichess", { state: { lastMove: "#ffc00066" } }),
      "preset-comparer": gameThemeCode("chessCom"),
      examples: gameThemeCode("default", {
        board: { darkSquare: { backgroundColor: "#5da4c8" } },
      }),
    },
    {
      builder: "Build a theme from a preset",
      "preset-comparer": "Compare built-in board themes",
      examples: "Explore custom color palettes",
    },
  ),
  ...group(
    "Themes",
    "packages-react-chess-game-theming-playground",
    {
      playground: gameThemeCode("default", { state: { check: "#ff332266" } }),
    },
    { playground: "Style move indicators and checks" },
  ),
  ...group(
    "Themes",
    "packages-react-chess-puzzle-theming-playground",
    {
      "puzzle-playground": puzzleThemeCode({
        success: "#64b37388",
        failure: "#cc505088",
        hint: "#28aaaa88",
      }),
      "puzzle-theme-examples": puzzleThemeCode({
        success: "rgba(0, 255, 127, 0.6)",
        failure: "rgba(255, 0, 127, 0.6)",
        hint: "rgba(0, 191, 255, 0.6)",
      }),
      "partial-puzzle-theme": puzzleThemeCode({
        hint: "rgba(255, 215, 0, 0.6)",
      }),
    },
    {
      "puzzle-playground": "Edit puzzle feedback colors",
      "puzzle-theme-examples": "Compare puzzle themes",
      "partial-puzzle-theme": "Override just the hint color",
    },
  ),
];

export const findRecipe = (id: string) =>
  recipes.find((recipe) => recipe.id === id);
