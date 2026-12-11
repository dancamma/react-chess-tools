import React from "react";

import {
  ChessGame,
  type ChessGameTheme,
} from "@react-chess-tools/react-chess-game";
import { HexAlphaColorPicker, HexColorInput } from "react-colorful";

import { FEN_POSITIONS } from "../recipes/positions";
import { cn } from "../lib/utils";
import { Badge } from "../components/ui/badge";

// Re-export Button for direct use in stories
export { Button } from "../components/ui/button";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "../components/ui/card";
import { Alert, AlertDescription } from "../components/ui/alert";

// ============================================================================
// Badge Components
// ============================================================================

export const Kbd = ({ children }: { children: React.ReactNode }) => (
  <Badge
    variant="keyboard"
    className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-[5px] rounded-[3px] text-size-xs leading-none"
  >
    {children}
  </Badge>
);

// ============================================================================
// Alert Components
// ============================================================================

export const InfoBox = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <Alert variant="info" className={`text-center leading-relaxed ${className}`}>
    <AlertDescription className="text-xs">{children}</AlertDescription>
  </Alert>
);

// ============================================================================
// Card Components
// ============================================================================

export const ThemeCard = ({
  title,
  description,
  theme,
  fen = POSITION_WITH_MOVE,
  copyCode,
}: {
  title: string;
  description: string;
  theme: ChessGameTheme;
  fen?: string;
  copyCode?: string;
}) => {
  const [label, setLabel] = React.useState("Copy example");

  const handleCopy = async () => {
    if (!copyCode) return;
    const success = await copyToClipboard(copyCode);
    setLabel(success ? "Copied!" : "Copy failed");
    setTimeout(() => setLabel("Copy example"), 2000);
  };

  return (
    <Card className="flex flex-col items-center">
      <CardHeader className="text-center">
        <CardTitle className="text-size-md mb-1">{title}</CardTitle>
        <CardDescription className="text-size-xs">
          {description}
        </CardDescription>
      </CardHeader>
      <CardContent className="w-full flex flex-col items-center gap-3">
        <BoardWrapper>
          <ChessGame.Root theme={theme} fen={fen}>
            <ChessGame.Board />
          </ChessGame.Root>
        </BoardWrapper>
        {copyCode && (
          <button
            onClick={handleCopy}
            className="px-2 py-1 text-size-xs rounded bg-accent text-white hover:opacity-90"
          >
            <span aria-live="polite">{label}</span>
          </button>
        )}
      </CardContent>
    </Card>
  );
};

// ============================================================================
// Input Components
// ============================================================================

// Presets store highlights as rgba(), while both input controls expect hex.
function toHexColor(value: string) {
  if (value.startsWith("#")) return value;
  const [red, green, blue, alpha = 1] = (value.match(/[\d.]+/g) ?? []).map(
    Number,
  );
  return (
    "#" +
    [red, green, blue, Math.round(alpha * 255)]
      .map((n) => n.toString(16).padStart(2, "0"))
      .join("")
  );
}

export const ColorInput = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) => {
  const inputId = React.useId();
  const color = toHexColor(value);
  const [showPicker, setShowPicker] = React.useState(false);

  return (
    <div
      className="relative flex items-center gap-2"
      onKeyDown={(event) => {
        if (event.key === "Escape") setShowPicker(false);
      }}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget))
          setShowPicker(false);
      }}
    >
      <label
        htmlFor={inputId}
        className="text-size-xs text-text-secondary min-w-[100px]"
      >
        {label}
      </label>
      <button
        type="button"
        aria-label={`Choose ${label}`}
        aria-expanded={showPicker}
        onClick={() => setShowPicker(!showPicker)}
        className="w-8 h-8 rounded border border-border cursor-pointer shrink-0"
        style={{ backgroundColor: value }}
      />
      {showPicker && (
        <div className="absolute top-full right-0 z-50 mt-1">
          <HexAlphaColorPicker color={color} onChange={onChange} />
        </div>
      )}
      <HexColorInput
        color={color}
        onChange={onChange}
        prefixed
        alpha
        id={inputId}
        className="min-w-0 flex-1 font-mono text-size-xs px-2 py-1.5 border border-border rounded bg-surface text-text"
      />
    </div>
  );
};

// ============================================================================
// Layout Components
// ============================================================================

export const StoryHeader = ({
  title,
  subtitle,
  fen,
}: {
  title: string;
  subtitle: string;
  fen?: string;
}) => (
  <div className="story-heading">
    <h3 className="text-size-md font-semibold text-text mb-1 tracking-tight">
      {title}
    </h3>
    <p className="text-size-sm text-text-secondary m-0 leading-snug">
      {subtitle}
    </p>
    {fen && (
      <div className="font-mono text-size-xs text-text-muted bg-surface-alt p-1.5 px-2 rounded break-all leading-snug">
        {fen}
      </div>
    )}
  </div>
);

export const StoryContainer = ({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div
    className={cn(
      "flex flex-col items-center gap-4 p-6 font-sans max-w-story-lg mx-auto",
      className,
    )}
  >
    {children}
  </div>
);

export const BoardWrapper = ({ children }: { children: React.ReactNode }) => (
  <div className="story-board w-full rounded-md overflow-hidden shadow-board">
    {children}
  </div>
);

// ============================================================================
// Clock Components
// ============================================================================

const clockVariants = {
  white: "bg-surface border-text text-text",
  black: "bg-dark border-dark text-dark-text",
} as const;

const clockSizes = {
  lg: "py-2.5 px-5 text-2xl min-w-[100px]",
  sm: "py-1.5 px-3.5 text-base",
} as const;

export const ClockDisplay = ({
  children,
  variant = "white",
  size = "lg",
  className,
}: {
  children: React.ReactNode;
  variant?: keyof typeof clockVariants;
  size?: keyof typeof clockSizes;
  className?: string;
}) => (
  <div
    className={`font-semibold font-mono text-center border-2 rounded-sm ${clockSizes[size]} ${clockVariants[variant]} ${className || ""}`}
  >
    {children}
  </div>
);

export const ClockDisplayLabel = ({
  children,
}: {
  children: React.ReactNode;
}) => (
  <span className="text-size-xs font-semibold text-text-muted uppercase tracking-wide">
    {children}
  </span>
);

export const ClockDisplayWrapper = ({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) => (
  <div className="flex flex-col items-center gap-1">
    <ClockDisplayLabel>{label}</ClockDisplayLabel>
    {children}
  </div>
);

export const ClockPairContainer = ({
  children,
}: {
  children: React.ReactNode;
}) => <div className="flex gap-3 justify-center items-center">{children}</div>;

// ============================================================================
// FEN Positions
// ============================================================================

export {
  FEN_POSITIONS,
  PUZZLES,
  STOCKFISH_WORKER_PATH,
  FAIRY_STOCKFISH_WORKER_PATH,
} from "../recipes/positions";

// Position with a move played (for showing lastMove highlight)
export const POSITION_WITH_MOVE = FEN_POSITIONS.withMove;

// ============================================================================
// Utility Functions
// ============================================================================

export const copyToClipboard = async (text: string): Promise<boolean> => {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
};
