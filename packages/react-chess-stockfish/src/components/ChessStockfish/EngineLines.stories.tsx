import React from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { EngineLines } from "./parts/EngineLines";
import { StoryHeader, FEN_POSITIONS } from "@story-helpers";
import {
  AnalysisRoot,
  StyledEngineLines,
  EngineStatus,
} from "@story-helpers/stockfish";

const meta = {
  title: "Packages/react-chess-stockfish/EngineLines",
  component: EngineLines,
  tags: ["components", "engine", "lines"],
} satisfies Meta<typeof EngineLines>;

export default meta;
type Story = StoryObj<typeof meta>;

const STORY_CONTAINER_CLASS =
  "flex flex-col gap-4 p-6 w-story max-w-full font-sans";

export const Basic: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.italian} config={{ multiPV: 3 }}>
      <div className={STORY_CONTAINER_CLASS}>
        <StoryHeader
          title="Read a principal variation"
          subtitle="Each row starts with a score. Follow Black’s first move and White’s reply across the row."
          fen={FEN_POSITIONS.italian}
        />
        <StyledEngineLines maxLines={3} />
        <EngineStatus />
      </div>
    </AnalysisRoot>
  ),
};

export const BlackToMove: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.blackWinning} config={{ multiPV: 2 }}>
      <div className={STORY_CONTAINER_CLASS}>
        <StoryHeader
          title="Start a line with Black"
          subtitle="Look for 1... before Black’s first move. The position supplies both the turn and the move number."
          fen={FEN_POSITIONS.blackWinning}
        />
        <StyledEngineLines maxLines={2} />
        <EngineStatus />
      </div>
    </AnalysisRoot>
  ),
};

export const WhiteWinning: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.whiteWinning} config={{ multiPV: 2 }}>
      <div className={STORY_CONTAINER_CLASS}>
        <StoryHeader
          title="Compare winning moves"
          subtitle="A positive score favors White. Look for a capture on d7 and compare the second choice."
          fen={FEN_POSITIONS.whiteWinning}
        />
        <StyledEngineLines maxLines={2} />
        <EngineStatus />
      </div>
    </AnalysisRoot>
  ),
};

export const MateInThree: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.mateIn3} config={{ multiPV: 2 }}>
      <div className={STORY_CONTAINER_CLASS}>
        <StoryHeader
          title="Find mate in three"
          subtitle="Follow the line starting with Bc5+. The M3 score counts Black’s moves, including the mating move."
          fen={FEN_POSITIONS.mateIn3}
        />
        <StyledEngineLines maxLines={2} />
        <EngineStatus />
      </div>
    </AnalysisRoot>
  ),
};

export const Clickable: Story = {
  render: () => {
    const [selected, setSelected] = React.useState(
      "Select a line to capture its first four half-moves.",
    );

    return (
      <AnalysisRoot fen={FEN_POSITIONS.italian} config={{ multiPV: 3 }}>
        <div className={STORY_CONTAINER_CLASS}>
          <StoryHeader
            title="Select a continuation"
            subtitle="Click a row or focus it and press Enter or Space. Compare the move labels with their UCI coordinates."
            fen={FEN_POSITIONS.italian}
          />
          <StyledEngineLines
            maxLines={3}
            onLineClick={(rank, pv) =>
              setSelected(
                "Line " +
                  rank +
                  " · " +
                  pv.moves
                    .slice(0, 4)
                    .map((move) => move.san + " (" + move.uci + ")")
                    .join("  "),
              )
            }
          />
          <p
            role="status"
            className="font-mono text-size-xs text-text-secondary bg-surface border border-border rounded-sm p-2 px-2.5 w-full"
          >
            {selected}
          </p>
          <EngineStatus />
        </div>
      </AnalysisRoot>
    );
  },
};

export const AsChild: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.italian} config={{ multiPV: 2 }}>
      <div className={STORY_CONTAINER_CLASS}>
        <StoryHeader
          title="Render into a custom region"
          subtitle="Inspect the named section. The engine inserts its rows directly into that element."
          fen={FEN_POSITIONS.italian}
        />
        <StyledEngineLines asChild maxLines={2}>
          <section
            aria-label="Candidate moves"
            className="border border-border rounded-sm"
          />
        </StyledEngineLines>
        <EngineStatus />
      </div>
    </AnalysisRoot>
  ),
};

export const MaxLinesOverflow: Story = {
  render: () => {
    const [count, setCount] = React.useState(5);
    return (
      <AnalysisRoot fen={FEN_POSITIONS.starting} config={{ multiPV: 2 }}>
        <div className={STORY_CONTAINER_CLASS}>
          <StoryHeader
            title="Limit the visible lines"
            subtitle="The engine searches two variations. Change the display limit without restarting the search."
            fen={FEN_POSITIONS.starting}
          />
          <label className="text-sm">
            Display limit{" "}
            <select
              className="border rounded p-1"
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
            >
              {[1, 2, 5].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <StyledEngineLines maxLines={count} />
          <EngineStatus />
        </div>
      </AnalysisRoot>
    );
  },
};

export const MultiPV: Story = {
  render: () => {
    const [count, setCount] = React.useState(4);
    return (
      <AnalysisRoot fen={FEN_POSITIONS.italian} config={{ multiPV: count }}>
        <div className={STORY_CONTAINER_CLASS}>
          <StoryHeader
            title="Request several variations"
            subtitle="Change the number of candidates to start a new search. Watch the depth and row count update."
            fen={FEN_POSITIONS.italian}
          />
          <label className="text-sm">
            Candidates{" "}
            <select
              className="border rounded p-1"
              value={count}
              onChange={(event) => setCount(Number(event.target.value))}
            >
              {[1, 2, 3, 4].map((n) => (
                <option key={n}>{n}</option>
              ))}
            </select>
          </label>
          <StyledEngineLines maxLines={count} />
          <EngineStatus />
        </div>
      </AnalysisRoot>
    );
  },
};
