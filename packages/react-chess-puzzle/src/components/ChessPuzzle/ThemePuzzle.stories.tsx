import React, { useState } from "react";

import type { Meta } from "@storybook/react-vite";

import { useChessPuzzleContext } from "../../hooks/useChessPuzzleContext";
import { ChessPuzzle } from "./index";
import { defaultPuzzleTheme } from "../../theme/defaults";
import type { ChessPuzzleTheme } from "../../theme/types";
import {
  PUZZLES,
  puzzleThemeCode,
  ColorInput,
  copyToClipboard,
} from "@story-helpers";

const meta: Meta<typeof ChessPuzzle.Root> = {
  title: "Packages/react-chess-puzzle/Theming/Playground",
  component: ChessPuzzle.Root,
  tags: ["theme", "puzzle"],
  decorators: [
    (Story) => (
      <div className="max-w-story-xl mx-auto">
        <Story />
      </div>
    ),
  ],
};

export default meta;

const samplePuzzle = PUZZLES.sacrifice;

function FeedbackControls({ gold = false }: { gold?: boolean }) {
  const { status, hint, isPlayerTurn } = useChessPuzzleContext();
  const buttonClass =
    "py-1.5 px-3 text-size-sm border border-border rounded-sm bg-surface disabled:opacity-60";
  return (
    <>
      <div className="mt-2 flex gap-2">
        <ChessPuzzle.Hint
          className={buttonClass}
          disabled={hint === "move" || !isPlayerTurn}
        >
          {gold ? "Show Gold Hint" : "Hint"}
        </ChessPuzzle.Hint>
        <ChessPuzzle.Reset
          showOn={["not-started", "in-progress", "solved", "failed"]}
          className={buttonClass}
        >
          Reset
        </ChessPuzzle.Reset>
      </div>
      <p className="text-sm mt-2" role="status">
        {status === "failed"
          ? "Incorrect move"
          : status === "solved"
            ? "Solved"
            : hint === "piece"
              ? "Piece highlighted"
              : hint === "move"
                ? "Move highlighted"
                : status === "in-progress"
                  ? "Correct move"
                  : "Find White’s move"}
      </p>
    </>
  );
}

export const PuzzlePlayground = () => {
  const [theme, setTheme] = useState<ChessPuzzleTheme>(defaultPuzzleTheme);
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  const updatePuzzleColor = (
    key: keyof ChessPuzzleTheme["puzzle"],
    value: string,
  ) => {
    setTheme((prev) => ({
      ...prev,
      puzzle: {
        ...prev.puzzle,
        [key]: value,
      },
    }));
  };

  const themeCode = puzzleThemeCode(theme.puzzle);

  const handleCopy = async () => {
    const success = await copyToClipboard(themeCode);
    if (success) {
      setCopied(true);
      setCopyError(false);
      setTimeout(() => setCopied(false), 2000);
    } else {
      setCopyError(true);
      setTimeout(() => setCopyError(false), 3000);
    }
  };

  return (
    <div className="flex flex-col gap-6 font-sans">
      {/* Top row: Preview + Controls */}
      <div className="theme-editor">
        {/* Preview */}
        <div className="flex flex-col gap-2">
          <h3 className="text-size-sm font-semibold text-text">Preview</h3>
          <div className="max-w-story-lg">
            <ChessPuzzle.Root puzzle={samplePuzzle} theme={theme}>
              <ChessPuzzle.Board />
              <FeedbackControls />
            </ChessPuzzle.Root>
          </div>
          <p className="text-size-xs text-text-muted">
            White to move. Play Bxd7+, Qb8+ and Rd8# after the automatic
            replies.
          </p>
        </div>

        {/* Controls */}
        <div className="flex flex-col gap-3 flex-1">
          <h3 className="text-size-sm font-semibold text-text">
            Puzzle Colors
          </h3>

          <div className="p-3 bg-surface-alt rounded border border-border">
            <div className="space-y-2">
              <ColorInput
                label="Success"
                value={theme.puzzle.success}
                onChange={(v) => updatePuzzleColor("success", v)}
              />
              <ColorInput
                label="Failure"
                value={theme.puzzle.failure}
                onChange={(v) => updatePuzzleColor("failure", v)}
              />
              <ColorInput
                label="Hint"
                value={theme.puzzle.hint}
                onChange={(v) => updatePuzzleColor("hint", v)}
              />
            </div>
          </div>

          <div className="p-3 bg-surface-alt rounded border border-border text-size-xs text-text-muted">
            <p className="font-semibold text-text mb-2">Try each state</p>
            <ul className="pl-4 space-y-1">
              <li>Press Hint twice to reveal both squares.</li>
              <li>Play Bxd7+ to see success.</li>
              <li>Reset and play a3 to see failure.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom: Generated Code */}
      <div className="flex flex-col gap-2">
        <h3 className="text-size-sm font-semibold text-text">Generated Code</h3>
        <div className="relative">
          <pre className="text-size-xs font-mono bg-surface-alt p-4 rounded border border-border overflow-auto text-text">
            {themeCode}
          </pre>
          <button
            onClick={handleCopy}
            className={`absolute top-3 right-3 px-2 py-1 text-size-xs rounded ${
              copyError
                ? "bg-danger text-white"
                : copied
                  ? "bg-success text-white"
                  : "bg-accent text-white hover:opacity-90"
            }`}
            aria-label="Copy theme code"
          >
            {copyError ? "Failed" : copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>
    </div>
  );
};

export const PuzzleThemeExamples = () => {
  const customThemes = {
    default: defaultPuzzleTheme,
    neon: {
      ...defaultPuzzleTheme,
      puzzle: {
        success: "rgba(0, 255, 127, 0.6)",
        failure: "rgba(255, 0, 127, 0.6)",
        hint: "rgba(0, 191, 255, 0.6)",
      },
    },
    pastel: {
      ...defaultPuzzleTheme,
      puzzle: {
        success: "rgba(152, 251, 152, 0.6)",
        failure: "rgba(255, 182, 193, 0.6)",
        hint: "rgba(173, 216, 230, 0.6)",
      },
    },
  };

  return (
    <div className="font-sans">
      <h2>Compare feedback colors</h2>
      <p className="mb-6 text-sm">
        Ask for a hint on each board. Compare Bxd7+ with a3, then reset to
        repeat.
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-6">
        {Object.entries(customThemes).map(([name, theme]) => (
          <div key={name}>
            <h4 className="mb-2 capitalize">{name}</h4>
            <ChessPuzzle.Root puzzle={samplePuzzle} theme={theme}>
              <ChessPuzzle.Board />
              <FeedbackControls />
            </ChessPuzzle.Root>
          </div>
        ))}
      </div>
    </div>
  );
};

export const PartialPuzzleTheme = () => {
  // Only override puzzle colors, inherit game colors from default
  const partialTheme = {
    puzzle: {
      hint: "rgba(255, 215, 0, 0.6)", // Gold
    },
  };

  return (
    <div className="max-w-story-lg font-sans">
      <h3>Partial Puzzle Theme</h3>
      <p className="text-size-sm text-text-muted mb-4 m-0">
        Press Show Gold Hint twice. Only the hint color changes. Correct and
        incorrect moves keep their default highlights.
      </p>
      <ChessPuzzle.Root puzzle={samplePuzzle} theme={partialTheme}>
        <ChessPuzzle.Board />
        <FeedbackControls gold />
      </ChessPuzzle.Root>
    </div>
  );
};
