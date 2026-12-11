import type { Meta } from "@storybook/react-vite";
import React from "react";
import { presets } from "../../utils/presets";
import { ChessClock } from "./index";
import { useChessClockContext } from "../../hooks/useChessClockContext";
import {
  StoryHeader,
  StoryContainer,
  InfoBox,
  ClockDisplayWrapper,
  ClockPairContainer,
  ClockDisplay,
  Button,
} from "@story-helpers";

const meta = {
  title: "Packages/react-chess-clock/ChessClock",
  component: ChessClock.Root,
  tags: ["components", "clock", "timer"],
} satisfies Meta<typeof ChessClock.Root>;

export default meta;

const ClockPair = ({
  format,
}: {
  format?: "auto" | "mm:ss" | "ss.d" | "hh:mm:ss";
}) => {
  const { activePlayer, status } = useChessClockContext();
  return (
    <>
      <ClockPairContainer>
        <ClockDisplayWrapper label="White">
          <ClockDisplay variant="white">
            <ChessClock.Display color="white" format={format} />
          </ClockDisplay>
        </ClockDisplayWrapper>
        <ClockDisplayWrapper label="Black">
          <ClockDisplay variant="black">
            <ChessClock.Display color="black" format={format} />
          </ClockDisplay>
        </ClockDisplayWrapper>
      </ClockPairContainer>
      <span role="status" className="text-sm capitalize">
        {status}
        {activePlayer && " · " + activePlayer}
      </span>
    </>
  );
};

const PlayPauseBtn = () => {
  return (
    <ChessClock.PlayPause
      asChild
      delayedContent="Waiting"
      startContent="Start"
      pauseContent="Pause"
      resumeContent="Resume"
      finishedContent="Game Over"
    >
      <Button variant="default" />
    </ChessClock.PlayPause>
  );
};

const SwitchBtn = () => (
  <ChessClock.Switch asChild>
    <Button variant="outline">Switch</Button>
  </ChessClock.Switch>
);

const ResetBtn = () => (
  <ChessClock.Reset asChild>
    <Button variant="outline">Reset</Button>
  </ChessClock.Reset>
);

const Controls = ({ children }: { children?: React.ReactNode }) => (
  <div className="flex gap-2 justify-center flex-wrap">
    <PlayPauseBtn />
    <SwitchBtn />
    {children}
  </div>
);

export const Default = ({
  timeControl,
}: React.ComponentProps<typeof ChessClock.Root>) => (
  <ChessClock.Root timeControl={timeControl}>
    <StoryContainer>
      <StoryHeader
        title="Run a two-player clock"
        subtitle="Try the default 5+3, then edit timeControl in Controls. Changing the time resets both balances."
      />
      <ClockPair />
      {(timeControl.clockStart ?? "delayed") === "delayed" && (
        <InfoBox>Press Switch twice to start counting down</InfoBox>
      )}
      <Controls>
        <ResetBtn />
      </Controls>
    </StoryContainer>
  </ChessClock.Root>
);

Default.args = { timeControl: { time: "5+3", clockStart: "delayed" } };
Default.parameters = { controls: { disable: false, include: ["timeControl"] } };

export const TimingMethods = () => {
  const [method, setMethod] = React.useState<"fischer" | "delay" | "bronstein">(
    "fischer",
  );

  const descriptions: Record<string, string> = {
    fischer:
      "Fischer adds all three seconds at the switch, even on a one-second turn.",
    delay:
      "Simple delay holds the display for three seconds before it counts down.",
    bronstein:
      "Bronstein counts down immediately. Switch to refund up to three seconds spent on that turn.",
  };

  return (
    <ChessClock.Root
      key={method}
      timeControl={{
        time: {
          baseTime: 300,
          increment: method === "fischer" ? 3 : 0,
          delay: method !== "fischer" ? 3 : 0,
        },
        timingMethod: method,
        clockStart: "manual",
      }}
    >
      <StoryContainer>
        <StoryHeader
          title="Compare three-second bonuses"
          subtitle="Select a method, press Start and switch after one second. Repeat with a five-second turn."
        />
        <div className="flex gap-2 flex-wrap justify-center">
          {(["fischer", "delay", "bronstein"] as const).map((m) => (
            <label
              key={m}
              className="flex items-center gap-1 text-size-sm font-medium text-text"
            >
              <input
                type="radio"
                name="timing"
                checked={method === m}
                onChange={() => setMethod(m)}
              />
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </label>
          ))}
        </div>
        <ClockPair />
        <InfoBox>{descriptions[method]}</InfoBox>
        <Controls>
          <ResetBtn />
        </Controls>
      </StoryContainer>
    </ChessClock.Root>
  );
};

export const ClockStartModes = () => {
  const [mode, setMode] = React.useState<"delayed" | "immediate" | "manual">(
    "delayed",
  );

  const descriptions: Record<string, string> = {
    delayed:
      "Press Switch twice. The first turn for each side is free, then White starts counting down.",
    immediate:
      "White starts counting down on mount. Switch hands the clock to Black.",
    manual: "Start begins White’s turn. Switch is disabled until then.",
  };

  return (
    <ChessClock.Root key={mode} timeControl={{ time: "5+3", clockStart: mode }}>
      <StoryContainer>
        <StoryHeader
          title="Choose when play begins"
          subtitle="Change modes to reset both clocks. Watch which button becomes available first."
        />
        <div className="flex gap-2 flex-wrap justify-center">
          {(["delayed", "immediate", "manual"] as const).map((m) => (
            <label
              key={m}
              className="flex items-center gap-1 text-size-sm font-medium text-text"
            >
              <input
                type="radio"
                name="clockStart"
                checked={mode === m}
                onChange={() => setMode(m)}
              />
              {m.charAt(0).toUpperCase() + m.slice(1)}
            </label>
          ))}
        </div>
        <ClockPair />
        <InfoBox>{descriptions[mode]}</InfoBox>
        <Controls>
          <ResetBtn />
        </Controls>
      </StoryContainer>
    </ChessClock.Root>
  );
};

export const TimeOdds = () => (
  <ChessClock.Root
    timeControl={{
      time: "5",
      whiteTime: 300,
      blackTime: 180,
      clockStart: "manual",
    }}
  >
    <StoryContainer>
      <StoryHeader
        title="Give Black three minutes"
        subtitle="Press Start, then Switch. Only Black’s balance starts below the five-minute base."
      />
      <ClockPair />
      <Controls>
        <ResetBtn />
      </Controls>
    </StoryContainer>
  </ChessClock.Root>
);

export const DisplayFormats = () => (
  <ChessClock.Root
    timeControl={{
      time: { baseTime: 23, increment: 0 },
      clockStart: "immediate",
    }}
  >
    <StoryContainer>
      <StoryHeader
        title="Format a single countdown"
        subtitle="Watch auto switch to tenths below 20 seconds. Pause to compare the same instant across all five rows."
      />
      <div className="flex flex-col gap-1.5 w-full">
        <div className="flex justify-between items-center p-1.5 px-2.5 bg-bg rounded">
          <span className="text-xs font-medium text-text-secondary font-mono">
            format=&quot;auto&quot;
          </span>
          <ClockDisplay variant="white" size="sm">
            <ChessClock.Display color="white" format="auto" />
          </ClockDisplay>
        </div>
        <div className="flex justify-between items-center p-1.5 px-2.5 bg-bg rounded">
          <span className="text-xs font-medium text-text-secondary font-mono">
            format=&quot;mm:ss&quot;
          </span>
          <ClockDisplay variant="white" size="sm">
            <ChessClock.Display color="white" format="mm:ss" />
          </ClockDisplay>
        </div>
        <div className="flex justify-between items-center p-1.5 px-2.5 bg-bg rounded">
          <span className="text-xs font-medium text-text-secondary font-mono">
            format=&quot;hh:mm:ss&quot;
          </span>
          <ClockDisplay variant="white" size="sm">
            <ChessClock.Display color="white" format="hh:mm:ss" />
          </ClockDisplay>
        </div>
        <div className="flex justify-between items-center p-1.5 px-2.5 bg-bg rounded">
          <span className="text-xs font-medium text-text-secondary font-mono">
            format=&quot;ss.d&quot;
          </span>
          <ClockDisplay variant="white" size="sm">
            <ChessClock.Display color="white" format="ss.d" />
          </ClockDisplay>
        </div>
        <div className="flex justify-between items-center p-1.5 px-2.5 bg-bg rounded">
          <span className="text-xs font-medium text-text-secondary font-mono">
            formatTime
          </span>
          <ClockDisplay variant="white" size="sm">
            <ChessClock.Display
              color="white"
              formatTime={(ms) => `${Math.ceil(ms / 1000)}s`}
            />
          </ClockDisplay>
        </div>
      </div>
      <div className="flex gap-2">
        <PlayPauseBtn />
        <ResetBtn />
      </div>
    </StoryContainer>
  </ChessClock.Root>
);

export const Callbacks = () => {
  const [logs, setLogs] = React.useState<string[]>([]);
  const [sample, setSample] = React.useState("");
  const record = (event: string) =>
    setLogs((prev) => [...prev.slice(-4), event]);
  return (
    <ChessClock.Root
      timeControl={{
        time: { baseTime: 10 },
        clockStart: "manual",
        onTimeout: (color) =>
          record("onTimeout · " + color + " ran out of time"),
        onSwitch: (color) => record("onSwitch · " + color + " is active"),
        onTimeUpdate: ({ white, black }) =>
          setSample("White " + white + " ms · Black " + black + " ms"),
      }}
    >
      <StoryContainer>
        <StoryHeader
          title="Observe clock callbacks"
          subtitle="Start a ten-second clock, switch sides, then let one player run out of time."
        />
        <ClockPair format="ss.d" />
        <Controls>
          <ResetBtn />
        </Controls>
        <div className="w-full rounded-md bg-bg p-3 text-size-sm">
          <p>Latest onTimeUpdate</p>
          <p className="font-mono text-size-xs">
            {sample || "Waiting for a tick"}
          </p>
          <p className="mt-3">Last five changes</p>
          <ol role="log" className="font-mono text-size-xs">
            {logs.length ? (
              logs.map((log, i) => <li key={i}>{log}</li>)
            ) : (
              <li>Waiting for Start</li>
            )}
          </ol>
        </div>
      </StoryContainer>
    </ChessClock.Root>
  );
};

export const DynamicReset = () => (
  <ChessClock.Root timeControl={{ time: "5+3" }}>
    <StoryContainer>
      <StoryHeader
        title="Change the time control"
        subtitle="Choose a preset to reset both clocks. Switch twice to start. Reset restores the original 5+3."
      />
      <ClockPair />
      <Controls />
      <div className="flex gap-2 justify-center flex-wrap">
        <ChessClock.Reset asChild>
          <Button variant="outline">Reset</Button>
        </ChessClock.Reset>
        <ChessClock.Reset timeControl="1" asChild>
          <Button variant="outline">1+0</Button>
        </ChessClock.Reset>
        <ChessClock.Reset timeControl="3+2" asChild>
          <Button variant="outline">3+2</Button>
        </ChessClock.Reset>
        <ChessClock.Reset timeControl="5+3" asChild>
          <Button variant="outline">5+3</Button>
        </ChessClock.Reset>
        <ChessClock.Reset timeControl="10" asChild>
          <Button variant="outline">10+0</Button>
        </ChessClock.Reset>
      </div>
    </StoryContainer>
  </ChessClock.Root>
);

function PeriodInfo() {
  const { currentPeriodIndex, totalPeriods, periodMoves, currentPeriod } =
    useChessClockContext();

  const periodLabel = (playerColor: "white" | "black") => {
    const idx = currentPeriodIndex[playerColor];
    const moves = periodMoves[playerColor];
    const period = currentPeriod[playerColor];
    const required = period.moves;
    return required
      ? `Period ${idx + 1}/${totalPeriods} — ${moves}/${required} moves`
      : `Period ${idx + 1}/${totalPeriods} — Sudden death`;
  };

  return (
    <div className="w-full flex flex-col gap-1">
      {(["white", "black"] as const).map((c) => (
        <div
          key={c}
          className={`flex justify-between p-1.5 px-2.5 rounded text-xs font-mono ${c === "white" ? "bg-bg text-text" : "bg-dark text-dark-text"}`}
        >
          <span className="capitalize">{c}</span>
          <span>{periodLabel(c)}</span>
        </div>
      ))}
    </div>
  );
}

export const MultiPeriod = () => {
  const [full, setFull] = React.useState(false);
  return (
    <ChessClock.Root
      timeControl={{
        time: full
          ? [...presets.fideClassical]
          : [
              { baseTime: 60, moves: 2 },
              { baseTime: 30, moves: 2 },
              { baseTime: 15 },
            ],
        clockStart: "manual",
      }}
    >
      <StoryContainer>
        <StoryHeader
          title="Advance each player independently"
          subtitle={
            full
              ? "40 moves in 90 minutes, then 20 in 30, then 15 more minutes. Each move adds 30 seconds."
              : "Press Start and switch three times. White earns another 30 seconds before Black reaches the same milestone."
          }
        />
        <label className="flex gap-2 text-sm">
          <input
            type="checkbox"
            checked={full}
            onChange={(event) => setFull(event.target.checked)}
          />
          Use the full classical preset
        </label>
        <ClockPair />
        <PeriodInfo />
        <Controls>
          <ResetBtn />
        </Controls>
      </StoryContainer>
    </ChessClock.Root>
  );
};

function ServerSnapshot() {
  const { methods, status } = useChessClockContext();
  const [applied, setApplied] = React.useState(false);
  return (
    <>
      <InfoBox>
        Simulated snapshot · White 245,000 ms · Black 176,000 ms
      </InfoBox>
      <Button
        disabled={status === "finished"}
        onClick={() => {
          methods.setTime("white", 245000);
          methods.setTime("black", 176000);
          setApplied(true);
        }}
      >
        Apply snapshot
      </Button>
      <p className="text-sm" role="status">
        {applied
          ? "Snapshot applied. The active side stays the same."
          : "No snapshot applied yet."}
      </p>
      <Controls>
        <ChessClock.Reset asChild onClick={() => setApplied(false)}>
          <Button variant="outline">Reset</Button>
        </ChessClock.Reset>
      </Controls>
    </>
  );
}

export const ServerSync = () => (
  <ChessClock.Root timeControl={{ time: "5", clockStart: "manual" }}>
    <StoryContainer>
      <StoryHeader
        title="Apply a server correction"
        subtitle="Start, switch to Black and pause. Apply the snapshot, then resume to see which balance changes."
      />
      <ClockPair format="mm:ss" />
      <ServerSnapshot />
    </StoryContainer>
  </ChessClock.Root>
);

function AsChildStatus() {
  const { status } = useChessClockContext();
  return (
    <div className="text-xs font-mono text-text-secondary">
      Status: {status}
    </div>
  );
}

export const AsChild = () => {
  return (
    <ChessClock.Root timeControl={{ time: "5+3", clockStart: "manual" }}>
      <StoryContainer>
        <StoryHeader
          title="Use your own buttons"
          subtitle="Press Start, Pause and Resume. The same custom button receives a new label as the clock changes."
        />
        <ClockPair />
        <div className="flex gap-2 justify-center flex-wrap">
          <ChessClock.PlayPause
            asChild
            startContent="Start"
            pauseContent="Pause"
            resumeContent="Resume"
            finishedContent="Game Over"
          >
            <Button variant="default" />
          </ChessClock.PlayPause>

          <ChessClock.Switch asChild>
            <Button variant="outline">Switch</Button>
          </ChessClock.Switch>

          <ChessClock.Reset asChild>
            <Button variant="outline">Reset</Button>
          </ChessClock.Reset>
        </div>
        <AsChildStatus />
        <InfoBox>
          Inspect the buttons before starting. Switch and Reset inherit the
          disabled state through asChild.
        </InfoBox>
      </StoryContainer>
    </ChessClock.Root>
  );
};
