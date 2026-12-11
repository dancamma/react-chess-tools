import React from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChessStockfish } from "./index";
import {
  AnalysisRoot,
  EngineStatus,
  FairyAnalysisRoot,
  VerticalEvalBar,
  HorizontalEvalBar,
  StyledEngineLines,
  EVAL_BAR_CLASS,
  HORIZONTAL_BAR_CLASS,
} from "@story-helpers/stockfish";
import {
  Button,
  StoryHeader,
  StoryContainer,
  STOCKFISH_WORKER_PATH,
  FEN_POSITIONS,
} from "@story-helpers";

const meta = {
  title: "Packages/react-chess-stockfish/ChessStockfish",
  component: ChessStockfish.Root,
  tags: ["components", "stockfish", "analysis"],
  args: {
    fen: FEN_POSITIONS.starting,
    workerOptions: { workerPath: STOCKFISH_WORKER_PATH },
    children: null,
  },
} satisfies Meta<typeof ChessStockfish.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const FullLayout: Story = {
  args: { config: { multiPV: 3, depth: 16 } },
  argTypes: { fen: { control: "text" }, config: { control: "object" } },
  parameters: { controls: { disable: false, include: ["fen", "config"] } },
  render: ({ fen, config }) => (
    <AnalysisRoot fen={fen} config={config}>
      <StoryContainer>
        <StoryHeader
          title="Read a position"
          subtitle="Change fen or config in Controls. Compare the score on the bar with the first line."
          fen={fen}
        />
        <div className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 items-start w-full">
          <VerticalEvalBar showEvaluation className={EVAL_BAR_CLASS} />
          <StyledEngineLines />
        </div>
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const EvalBarOnly: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.italian}>
      <StoryContainer className="w-board-preview max-w-full">
        <StoryHeader
          title="Read the bar without lines"
          subtitle="This Italian Game position has Black to move. The score still uses White’s perspective."
          fen={FEN_POSITIONS.italian}
        />
        <VerticalEvalBar showEvaluation className={EVAL_BAR_CLASS} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const EngineLinesOnly: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.italian} config={{ multiPV: 3 }}>
      <StoryContainer>
        <StoryHeader
          title="Compare candidate moves"
          subtitle="Read the first move of each row. Each continuation assumes a different first choice for Black."
          fen={FEN_POSITIONS.italian}
        />
        <StyledEngineLines maxLines={3} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const HorizontalLayout: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.whiteWinning} config={{ multiPV: 2 }}>
      <StoryContainer className="w-story max-w-full">
        <StoryHeader
          title="Fit analysis below a board"
          subtitle="Compare the horizontal bar with the top line. Both subscribe to one worker."
          fen={FEN_POSITIONS.whiteWinning}
        />
        <HorizontalEvalBar showEvaluation className={HORIZONTAL_BAR_CLASS} />
        <StyledEngineLines maxLines={2} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const StatusIndicator: Story = {
  render: () => {
    const [invalid, setInvalid] = React.useState(false);
    const fen = invalid ? "invalid" : FEN_POSITIONS.starting;
    return (
      <AnalysisRoot fen={fen} config={{ depth: 22 }}>
        <StoryContainer className="w-board-preview max-w-full">
          <StoryHeader
            title="Follow the search lifecycle"
            subtitle="Start and stop the search. Try an invalid position, then restore it to recover."
            fen={fen}
          />
          <EngineStatus />
          <Button variant="outline" onClick={() => setInvalid(!invalid)}>
            {invalid ? "Restore position" : "Try invalid FEN"}
          </Button>
        </StoryContainer>
      </AnalysisRoot>
    );
  },
};

export const StockfishClassicEngine: Story = {
  render: () => (
    <AnalysisRoot
      fen={FEN_POSITIONS.italian}
      config={{ multiPV: 3, depth: 14 }}
    >
      <StoryContainer>
        <StoryHeader
          title="Analyze with Stockfish"
          subtitle="Compare the three lines at depth 14. The engine returns coordinates and the view shows standard algebraic notation."
          fen={FEN_POSITIONS.italian}
        />
        <div className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 items-start w-full">
          <VerticalEvalBar showEvaluation className={EVAL_BAR_CLASS} />
          <StyledEngineLines maxLines={3} />
        </div>
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const FairyStockfishClassicChess: Story = {
  render: () => (
    <FairyAnalysisRoot
      fen={FEN_POSITIONS.italian}
      config={{ multiPV: 3, depth: 14, skillLevel: -8, threads: 2 }}
    >
      <StoryContainer>
        <StoryHeader
          title="Use Fairy-Stockfish for standard chess"
          subtitle="The same Italian Game position runs with two threads and a negative skill level."
          fen={FEN_POSITIONS.italian}
        />
        <div className="grid grid-cols-[30px_minmax(0,1fr)] gap-3 items-start w-full">
          <VerticalEvalBar showEvaluation className={EVAL_BAR_CLASS} />
          <StyledEngineLines maxLines={3} />
        </div>
        <EngineStatus />
        <p className="text-size-xs text-text-muted m-0 leading-relaxed">
          This example uses a negative skill level, which Fairy-Stockfish
          accepts but classic Stockfish clamps to 0.
        </p>
      </StoryContainer>
    </FairyAnalysisRoot>
  ),
};
