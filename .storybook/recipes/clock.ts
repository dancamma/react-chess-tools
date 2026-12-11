import { app } from "./board";

const pair = `<ChessClock.Display color="white" />{" / "}
  <ChessClock.Display color="black" />`;
const controls = `<ChessClock.PlayPause />
  <ChessClock.Switch>Switch</ChessClock.Switch>
  <ChessClock.Reset>Reset</ChessClock.Reset>`;

function timer(
  config: string,
  actions = controls,
  displays = pair,
  setup = "",
) {
  return app(
    `import { ChessClock${setup ? ", useChessClockContext" : ""} } from "@react-chess-tools/react-chess-clock";`,
    `<ChessClock.Root timeControl={{
  ${config},
}}>
  ${displays}
  <div>
    ${actions.replaceAll("\n", "\n  ")}
  </div>
</ChessClock.Root>`,
    setup,
  );
}

export const clocks = {
  default: timer('time: "5+3"'),
  "timing-methods": timer(`time: { baseTime: 300, delay: 3 },
  timingMethod: "bronstein",
  clockStart: "manual"`),
  "clock-start-modes": timer(`time: "5+3",
  clockStart: "manual"`),
  "time-odds": timer(`time: "5",
  blackTime: 180,
  clockStart: "manual"`),
  "display-formats": timer(
    `time: { baseTime: 23 },
  clockStart: "immediate"`,
    "<ChessClock.PlayPause />",
    `<ChessClock.Display color="white" format="auto" />
  <ChessClock.Display color="white" format="ss.d" />
  <ChessClock.Display color="white"
    formatTime={ms => Math.ceil(ms / 1000) + "s"} />`,
  ),
  callbacks: timer(`time: { baseTime: 10 },
  clockStart: "manual",
  onSwitch: player => console.log("Active", player),
  onTimeout: player => console.log("Timeout", player),
  onTimeUpdate: times => console.log("Milliseconds", times)`),
  "dynamic-reset": timer(
    'time: "5+3"',
    `${controls}
  <ChessClock.Reset timeControl="1">1 min</ChessClock.Reset>
  <ChessClock.Reset timeControl="3+2">3+2</ChessClock.Reset>`,
  ),
  "multi-period": timer(`time: [
    { baseTime: 60, moves: 2 },
    { baseTime: 30, moves: 2 },
    { baseTime: 15 },
  ],
  clockStart: "manual"`),
  "server-sync": timer(
    'time: "5", clockStart: "manual"',
    `${controls}
  <Snapshot />`,
    pair,
    `function Snapshot() {
  const { methods } = useChessClockContext();
  function apply() {
    methods.setTime("white", 245000);
    methods.setTime("black", 176000);
  }
  return <button onClick={apply}>Apply snapshot</button>;
}`,
  ),
  "as-child": timer(
    'time: "5+3", clockStart: "manual"',
    `<ChessClock.PlayPause asChild>
    <button type="button" className="primary" />
  </ChessClock.PlayPause>
  <ChessClock.Switch asChild>
    <button type="button">End turn</button>
  </ChessClock.Switch>`,
  ),
};
