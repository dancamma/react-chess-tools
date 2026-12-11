import React from "react";

import type { Meta } from "@storybook/react-vite";
import {
  ChessGame,
  useChessGameContext,
} from "@react-chess-tools/react-chess-game";

import { ChessPuzzle } from ".";
import type { RootProps } from "./parts/Root";
import { useChessPuzzleContext } from "../../hooks/useChessPuzzleContext";
import {
  StoryHeader,
  StoryContainer,
  BoardWrapper,
  Button,
  PUZZLES,
} from "@story-helpers";

const meta = {
  title: "Packages/react-chess-puzzle/ChessPuzzle",
  component: ChessPuzzle.Root,
  tags: ["components", "puzzle"],
  args: { disabled: false },
  parameters: { controls: { disable: false, include: ["disabled"] } },
  argTypes: {
    disabled: { control: "boolean" },
    solveOnCheckmate: { control: "boolean" },
    onSolve: { action: "onSolve" },
    onFail: { action: "onFail" },
    onHint: { action: "onHint" },
  },
} satisfies Meta<typeof ChessPuzzle.Root>;

export default meta;

function PuzzleActions({ next }: { next?: () => void }) {
  const {
    status,
    hint,
    disabled,
    movesPlayed,
    totalMoves,
    puzzle,
    isPlayerTurn,
  } = useChessPuzzleContext();
  const { isLatestMove, methods } = useChessGameContext();
  const finished = status === "solved" || status === "failed";
  const progress = {
    solved: "Solved! You completed the exercise.",
    failed: "That move missed the solution. Retry or reveal the line.",
    "not-started": "Find the first move.",
    "in-progress": isPlayerTurn ? "Your move." : "Opponent to move.",
  };
  return (
    <>
      <p role="status" className="text-sm text-center">
        {!isLatestMove
          ? "Reviewing history"
          : disabled
            ? "Puzzle paused"
            : progress[status]}
        {!finished &&
          isLatestMove &&
          !disabled &&
          " · " + movesPlayed + " of " + totalMoves + " half-moves"}
      </p>
      <div className="flex flex-wrap gap-2 justify-center">
        {!isLatestMove ? (
          <Button onClick={methods.goToEnd}>Return to puzzle</Button>
        ) : (
          <ChessPuzzle.Hint asChild disabled={!isPlayerTurn || hint === "move"}>
            <Button variant="outline">
              {hint === "none"
                ? "Hint"
                : hint === "piece"
                  ? "Show move"
                  : "Move shown"}
            </Button>
          </ChessPuzzle.Hint>
        )}
        <ChessPuzzle.Reset asChild showOn={["in-progress", "solved", "failed"]}>
          <Button variant="outline">Retry</Button>
        </ChessPuzzle.Reset>
        {next && <Button onClick={next}>Next puzzle</Button>}
      </div>
      <details key={puzzle.fen} className="text-sm text-center">
        <summary className="cursor-pointer">Reveal solution</summary>
        <p className="mt-2 font-mono">{puzzle.moves.join("  ")}</p>
        {puzzle.makeFirstMove && <p>The computer plays the first move.</p>}
      </details>
    </>
  );
}

interface ExerciseProps extends RootProps {
  title: string;
  instruction: string;
  next?: () => void;
  children?: React.ReactNode;
}

function Exercise({
  title,
  instruction,
  next,
  children,
  ...props
}: ExerciseProps) {
  return (
    <ChessPuzzle.Root {...props}>
      {children}
      <StoryContainer>
        <StoryHeader title={title} subtitle={instruction} />
        <BoardWrapper>
          <ChessPuzzle.Board />
        </BoardWrapper>
        <PuzzleActions next={next} />
      </StoryContainer>
    </ChessPuzzle.Root>
  );
}

export const Example = (args: RootProps) => {
  const [index, setIndex] = React.useState(0);
  const puzzles = [PUZZLES.sacrifice, PUZZLES.reply];
  return (
    <Exercise
      {...args}
      puzzle={puzzles[index]}
      title={`Tactics · ${index + 1} of 2`}
      instruction={
        index === 0
          ? "White to mate in three. Ask for a hint twice to reveal both squares."
          : "Black opens with a check. Find three White moves to finish the line."
      }
      next={() => setIndex((index + 1) % puzzles.length)}
    />
  );
};
Example.parameters = {
  controls: { include: ["disabled", "solveOnCheckmate"] },
};

export const WithOrientation = (args: RootProps) => (
  <Exercise
    {...args}
    puzzle={PUZZLES.black}
    title="Black to move"
    instruction="Find mate in one. The side to solve sits at the bottom of the board."
  />
);

export const Underpromotion = (args: RootProps) => (
  <Exercise
    {...args}
    puzzle={PUZZLES.promotion}
    title="Underpromote with check"
    instruction="After White captures on d4, push the d-pawn twice. Choose the piece that checks the king on c3."
  />
);

export const WithSounds = (args: RootProps) => (
  <Exercise
    {...args}
    puzzle={PUZZLES.sacrifice}
    title="Listen to a forcing line"
    instruction="Start with Bxd7+. Listen for the reply, then compare the final mate sound."
  >
    <ChessGame.Sounds />
  </Exercise>
);

export const WithKeyboardControls = (args: RootProps) => (
  <Exercise
    {...args}
    puzzle={PUZZLES.sacrifice}
    title="Review a puzzle"
    instruction="Play Bxd7+. With the board focused, step back and forward with A and D, jump with W and S, or flip with F."
  >
    <ChessGame.KeyboardControls
      controls={{
        w: ({ methods }) => methods.goToStart(),
        s: ({ methods }) => methods.goToEnd(),
        a: ({ methods }) => methods.goToPreviousMove(),
        d: ({ methods }) => methods.goToNextMove(),
      }}
    />
  </Exercise>
);

export const MultiMatePuzzle = (args: RootProps) => (
  <Exercise
    {...args}
    puzzle={PUZZLES.mates}
    title="Accept any checkmate"
    instruction="Try Qc8# from c5, then retry with Rb8# from b6. Both mates solve the puzzle."
  />
);

export const MultiMatePuzzleStrict = (args: RootProps) => (
  <Exercise
    {...args}
    puzzle={PUZZLES.mates}
    solveOnCheckmate={false}
    title="Require the exact move"
    instruction="Try Qc8# from c5. It mates, but this exercise requires Rb8# from b6. Retry to compare."
  />
);
