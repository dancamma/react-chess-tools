import React, { useState } from "react";

import type { Decorator } from "@storybook/react-vite";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  RotateCcw,
  Search,
} from "lucide-react";

import { findRecipe, recipes } from "./recipes";

const finder = "./?path=/docs/getting-started-examples--docs";

function Starter({ id }: { id: string }) {
  const item = findRecipe(id);
  const [message, setMessage] = useState("");
  if (!item) return null;
  const next = recipes[recipes.indexOf(item) + 1];
  async function copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Copied");
    } catch {
      setMessage("Select the code to copy it manually.");
    }
  }
  return (
    <div className="recipe">
      <details>
        <summary>Starter code</summary>
        <div className="recipe-tools">
          <span>App.tsx</span>
          <a
            target="_top"
            href="./?path=/docs/getting-started-installation--docs"
          >
            {id.includes("stockfish") || item.name === "Bot"
              ? "Worker setup"
              : "Installation"}
          </a>
          <button onClick={() => copy(item.code)}>Copy code</button>
          <span role="status">{message}</span>
        </div>
        {item.name === "Themes" && !id.includes("puzzle-theme") && (
          <p>
            This starter uses a fixed palette. For custom colors, copy the
            component from the theme editor or a preset card.
          </p>
        )}
        {id.endsWith("--bot-arena") && (
          <p>
            This starter runs one pairing. The demo schedules multiple games and
            collects results.
          </p>
        )}
        <pre tabIndex={0}>
          <code>{item.code}</code>
        </pre>
      </details>
      {next && (
        <a target="_top" href={`./?path=/story/${next.id}`}>
          Next · {next.title}
          <ArrowRight size={16} />
        </a>
      )}
    </div>
  );
}

function Frame({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: React.ReactNode;
}) {
  const [revision, setRevision] = useState(0);
  const [, pkg, section] = title.split("/");
  const wide = title.includes("Theming") || pkg === "react-chess-bot";
  const guide = title.startsWith("Theming/")
    ? "theming-overview"
    : `packages-${pkg}-${section === "Theming" ? "theming" : "overview"}`;

  return (
    <div className="story-frame">
      <nav className="guide-nav" aria-label="Documentation">
        <a
          target="_top"
          href="./?path=/docs/getting-started-introduction--docs"
        >
          <ArrowLeft size={15} />
          Home
        </a>
        <a target="_top" href={finder}>
          <Search size={15} />
          Examples
        </a>
        <a target="_top" href={`./?path=/docs/${guide}--docs`}>
          <BookOpen size={15} />
          {title.startsWith("Theming/") ? "Theming" : pkg} guide
        </a>
        <button onClick={() => setRevision((value) => value + 1)}>
          <RotateCcw size={14} />
          Restart
        </button>
      </nav>
      <div
        className={wide ? "story-stage story-wide" : "story-stage"}
        key={revision}
      >
        {children}
      </div>
      <Starter id={id} />
    </div>
  );
}

export const StoryFrame: Decorator = (Story, { id, title, viewMode }) =>
  viewMode === "docs" ? (
    <Story />
  ) : (
    <Frame id={id} key={id} title={title}>
      <Story />
    </Frame>
  );
