import React from "react";

import type { Meta } from "@storybook/react-vite";

import { ChessGame } from "./index";
import type { RootProps } from "./parts/Root";
import { defaultSoundSources } from "../../assets/sounds";
import {
  MoveStatus,
  ServerCorrection,
  PeriodProgress,
  GameStatus,
} from "./ChessGame.stories.helpers";
import {
  StoryHeader,
  StoryContainer,
  BoardWrapper,
  Kbd,
  ClockDisplayWrapper,
  ClockDisplay,
  Button,
} from "@story-helpers";

const meta = {
  title: "Packages/react-chess-game/ChessGame",
  component: ChessGame.Root,
  tags: ["components", "game", "board"],
  argTypes: {
    fen: { control: "text" },
    disabled: { control: "boolean" },
    orientation: { control: "radio", options: ["w", "b"] },
  },
} satisfies Meta<typeof ChessGame.Root>;

export default meta;

export const Default = (args: RootProps) => (
  <StoryContainer>
    <StoryHeader
      title="Play and review a game"
      subtitle="Play e4 and e5, then go Back. Choose Latest to continue playing."
    />
    <ChessGame.Root {...args}>
      <BoardWrapper>
        <ChessGame.KeyboardControls />
        <ChessGame.Board />
      </BoardWrapper>
      <MoveStatus />
    </ChessGame.Root>
    <p className="text-size-xs text-text-muted text-center m-0 leading-relaxed">
      Focus the board to use arrow keys · Press F to flip
    </p>
  </StoryContainer>
);

Default.args = { orientation: "w", disabled: false };
Default.parameters = {
  controls: { disable: false, include: ["orientation", "disabled", "fen"] },
};

export const WithSounds = () => (
  <StoryContainer>
    <StoryHeader
      title="Hear moves and captures"
      subtitle="Play e4, d5 and exd5 to compare a quiet move with a capture."
    />
    <BoardWrapper>
      <ChessGame.Root>
        <ChessGame.Sounds />
        <ChessGame.Board />
      </ChessGame.Root>
    </BoardWrapper>
    <p className="text-size-xs text-text-muted text-center m-0 leading-relaxed">
      The event chooses the clip. Check and a quiet move share the same built-in
      sound.
    </p>
  </StoryContainer>
);

export const WithCustomSounds = () => (
  <StoryContainer>
    <StoryHeader
      title="Replace two sound effects"
      subtitle="Repeat e4, d5 and exd5. This example reuses two bundled clips as overrides."
    />
    <BoardWrapper>
      <ChessGame.Root>
        <ChessGame.Sounds
          sounds={{
            move: defaultSoundSources.checkmate,
            capture: defaultSoundSources.check,
          }}
        />
        <ChessGame.Board />
      </ChessGame.Root>
    </BoardWrapper>
    <p className="text-size-xs text-text-muted text-center m-0 leading-relaxed">
      Moves use the mate sound · Captures use the check sound
    </p>
  </StoryContainer>
);

export const WithKeyboardControls = () => (
  <StoryContainer>
    <StoryHeader
      title="Review with custom shortcuts"
      subtitle="Play two moves. Keep focus on the board, then press A to step back and S to resume."
    />
    <BoardWrapper>
      <ChessGame.Root>
        <ChessGame.KeyboardControls
          controls={{
            f: (ctx) => ctx.methods.flipBoard(),
            w: (ctx) => ctx.methods.goToStart(),
            s: (ctx) => ctx.methods.goToEnd(),
            a: (ctx) => ctx.methods.goToPreviousMove(),
            d: (ctx) => ctx.methods.goToNextMove(),
          }}
        />
        <ChessGame.Board />
      </ChessGame.Root>
    </BoardWrapper>
    <div className="flex gap-1.5 justify-center flex-wrap">
      <span className="flex items-center gap-1 text-size-xs text-text-secondary">
        <Kbd>W</Kbd> Start
      </span>
      <span className="flex items-center gap-1 text-size-xs text-text-secondary">
        <Kbd>A</Kbd> Prev
      </span>
      <span className="flex items-center gap-1 text-size-xs text-text-secondary">
        <Kbd>D</Kbd> Next
      </span>
      <span className="flex items-center gap-1 text-size-xs text-text-secondary">
        <Kbd>S</Kbd> End
      </span>
      <span className="flex items-center gap-1 text-size-xs text-text-secondary">
        <Kbd>F</Kbd> Flip
      </span>
    </div>
  </StoryContainer>
);

type GameClockDisplayProps = {
  label: string;
  color: "white" | "black";
} & Omit<React.ComponentProps<typeof ChessGame.Clock.Display>, "color">;

const GameClockDisplay = ({
  label,
  color: side,
  ...props
}: GameClockDisplayProps) => (
  <ClockDisplayWrapper label={label}>
    <ClockDisplay variant={side}>
      <ChessGame.Clock.Display color={side} {...props} />
    </ClockDisplay>
  </ClockDisplayWrapper>
);

export const WithClockBlitz = () => (
  <ChessGame.Root timeControl={{ time: "3+2", clockStart: "delayed" }}>
    <StoryContainer>
      <StoryHeader
        title="Blitz · 3+2"
        subtitle="Play one move each to start the clock · 2 seconds per move"
      />
      <ChessGame.KeyboardControls />
      <GameStatus />
      <div className="flex gap-3 justify-center items-center">
        <GameClockDisplay label="White" color="white" />
        <GameClockDisplay label="Black" color="black" />
      </div>
      <BoardWrapper>
        <ChessGame.Board />
      </BoardWrapper>
    </StoryContainer>
  </ChessGame.Root>
);

export const WithClockBullet = () => (
  <ChessGame.Root timeControl={{ time: "1+0", clockStart: "immediate" }}>
    <StoryContainer>
      <StoryHeader
        title="Bullet · 1+0"
        subtitle="White is already on the clock. Play a move to switch sides. Neither side earns an increment."
      />
      <GameStatus />
      <div className="flex gap-3 justify-center items-center">
        <GameClockDisplay label="White" color="white" format="ss.d" />
        <GameClockDisplay label="Black" color="black" format="ss.d" />
      </div>
      <BoardWrapper>
        <ChessGame.Board />
      </BoardWrapper>
    </StoryContainer>
  </ChessGame.Root>
);

export const WithClockControls = () => (
  <ChessGame.Root
    timeControl={{ time: "3+2", clockStart: "immediate" }}
    autoSwitchOnMove={false}
  >
    <StoryContainer>
      <StoryHeader
        title="Switch the clock by hand"
        subtitle="Play e4 and watch White’s clock keep running. Press Switch to end the turn. Reset changes only the clock."
      />
      <GameStatus />
      <div className="flex gap-3 justify-center items-center">
        <GameClockDisplay label="White" color="white" />
        <GameClockDisplay label="Black" color="black" />
      </div>
      <div className="flex gap-2 justify-center flex-wrap">
        <ChessGame.Clock.PlayPause asChild>
          <Button variant="default" />
        </ChessGame.Clock.PlayPause>
        <ChessGame.Clock.Switch asChild>
          <Button variant="outline">Switch</Button>
        </ChessGame.Clock.Switch>
        <ChessGame.Clock.Reset asChild>
          <Button variant="outline">Reset</Button>
        </ChessGame.Clock.Reset>
      </div>
      <BoardWrapper>
        <ChessGame.Board />
      </BoardWrapper>
    </StoryContainer>
  </ChessGame.Root>
);

export const WithServerControlledClock = () => (
  <ChessGame.Root timeControl={{ time: "2+2", clockStart: "immediate" }}>
    <StoryContainer>
      <StoryHeader
        title="Correct a live game clock"
        subtitle="Choose a delay, send a change and make a move before it arrives. The adjustment follows the chosen player."
      />
      <ServerCorrection />
      <GameStatus />
      <div className="flex gap-3 justify-center items-center">
        <GameClockDisplay label="White" color="white" />
        <GameClockDisplay label="Black" color="black" />
      </div>
      <BoardWrapper>
        <ChessGame.Board />
      </BoardWrapper>
    </StoryContainer>
  </ChessGame.Root>
);

export const WithClockMultiPeriod = () => (
  <ChessGame.Root
    timeControl={{
      time: [
        { baseTime: 120, increment: 0, moves: 5 },
        { baseTime: 60, increment: 0 },
      ],
      clockStart: "immediate",
    }}
  >
    <StoryContainer>
      <StoryHeader
        title="Earn time on move five"
        subtitle="Start with two minutes each. Play five moves per side to unlock an extra minute on each clock."
      />
      <PeriodProgress />
      <GameStatus />
      <div className="flex gap-3 justify-center items-center">
        <GameClockDisplay label="White" color="white" format="mm:ss" />
        <GameClockDisplay label="Black" color="black" format="mm:ss" />
      </div>
      <BoardWrapper>
        <ChessGame.Board />
      </BoardWrapper>
    </StoryContainer>
  </ChessGame.Root>
);

export const Promotion = () => (
  <ChessGame.Root fen="8/P5k1/8/8/8/8/8/4K3 w - - 0 1">
    <StoryContainer>
      <StoryHeader
        title="Choose a promotion piece"
        subtitle="Move a7 to a8. Press Escape to cancel, then try again. Tab between pieces and press Enter to promote."
      />
      <BoardWrapper>
        <ChessGame.Board
          promotionDialogLabel="Choose a piece for White"
          promotionLabels={{ n: "Knight (underpromotion)" }}
        />
      </BoardWrapper>
      <MoveStatus />
    </StoryContainer>
  </ChessGame.Root>
);
