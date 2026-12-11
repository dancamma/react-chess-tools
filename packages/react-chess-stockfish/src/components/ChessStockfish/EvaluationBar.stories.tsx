import React from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import { ChessStockfish } from "./index";
import {
  AnalysisRoot,
  EngineStatus,
  VerticalEvalBar,
  HorizontalEvalBar,
  EVAL_BAR_CLASS,
  HORIZONTAL_BAR_CLASS,
} from "@story-helpers/stockfish";
import { StoryHeader, StoryContainer, FEN_POSITIONS } from "@story-helpers";

const meta = {
  title: "Packages/react-chess-stockfish/EvaluationBar",
  component: ChessStockfish.EvaluationBar,
  tags: ["components", "evaluation", "bar"],
} satisfies Meta<typeof ChessStockfish.EvaluationBar>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Vertical: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.starting}>
      <StoryContainer>
        <StoryHeader
          title="Read a vertical score"
          subtitle="White’s share grows from the bottom. A nearly equal starting position fills about half the bar."
          fen={FEN_POSITIONS.starting}
        />
        <VerticalEvalBar showEvaluation className={EVAL_BAR_CLASS} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const Horizontal: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.whiteWinning}>
      <StoryContainer className="w-story max-w-full">
        <StoryHeader
          title="Read a horizontal score"
          subtitle="The light segment grows from the left. Compare its size with the positive score for White."
          fen={FEN_POSITIONS.whiteWinning}
        />
        <HorizontalEvalBar showEvaluation className={HORIZONTAL_BAR_CLASS} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const Perspective: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.whiteWinning}>
      <StoryContainer className="w-story max-w-full">
        <StoryHeader
          title="Flip the perspective"
          subtitle="Compare the two bars. The fill changes direction while the score and its sign stay the same."
          fen={FEN_POSITIONS.whiteWinning}
        />
        <div className="flex gap-7 items-center">
          {(["w", "b"] as const).map((perspective) => (
            <div key={perspective} className="flex flex-col gap-2">
              <span className="font-mono text-size-xs text-text-secondary">
                {perspective === "w" ? "white" : "black"} perspective
              </span>
              <VerticalEvalBar
                perspective={perspective}
                showEvaluation
                className={EVAL_BAR_CLASS}
              />
            </div>
          ))}
        </div>
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const NoText: Story = {
  render: () => {
    const [visible, setVisible] = React.useState(false);
    return (
      <AnalysisRoot fen={FEN_POSITIONS.starting}>
        <StoryContainer className="w-board-preview max-w-full">
          <StoryHeader
            title="Hide the numeric label"
            subtitle="Toggle the score while keeping the same position and search."
            fen={FEN_POSITIONS.starting}
          />
          <VerticalEvalBar
            showEvaluation={visible}
            className={EVAL_BAR_CLASS}
          />
          <label className="text-sm">
            <input
              type="checkbox"
              checked={visible}
              onChange={(e) => setVisible(e.target.checked)}
            />{" "}
            Show score
          </label>
          <EngineStatus />
        </StoryContainer>
      </AnalysisRoot>
    );
  },
};

export const AsChild: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.starting}>
      <StoryContainer className="w-board-preview max-w-full">
        <StoryHeader
          title="Choose a semantic wrapper"
          subtitle="Inspect the named section. It receives the evaluation attributes and contains the fill and label."
          fen={FEN_POSITIONS.starting}
        />
        <VerticalEvalBar asChild showEvaluation>
          <section
            aria-label="Position evaluation"
            className={EVAL_BAR_CLASS}
          />
        </VerticalEvalBar>
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const MateScore: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.mateIn3}>
      <StoryContainer className="w-board-preview max-w-full">
        <StoryHeader
          title="Read a mate score"
          subtitle="Black has mate in three. The bar favors Black while M3 reports the distance to mate."
          fen={FEN_POSITIONS.mateIn3}
        />
        <VerticalEvalBar showEvaluation className={EVAL_BAR_CLASS} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const WhiteWinning: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.whiteWinning}>
      <StoryContainer className="w-story max-w-full">
        <StoryHeader
          title="Recognize a White advantage"
          subtitle="Compare the positive pawn score with the length of the light segment."
          fen={FEN_POSITIONS.whiteWinning}
        />
        <HorizontalEvalBar showEvaluation className={HORIZONTAL_BAR_CLASS} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};

export const BlackWinning: Story = {
  render: () => (
    <AnalysisRoot fen={FEN_POSITIONS.blackWinning}>
      <StoryContainer className="w-story max-w-full">
        <StoryHeader
          title="Recognize a Black advantage"
          subtitle="Black can capture the queen on g6. Look for a negative score and a larger dark segment."
          fen={FEN_POSITIONS.blackWinning}
        />
        <HorizontalEvalBar showEvaluation className={HORIZONTAL_BAR_CLASS} />
        <EngineStatus />
      </StoryContainer>
    </AnalysisRoot>
  ),
};
