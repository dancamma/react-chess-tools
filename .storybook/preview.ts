import type { Preview } from "@storybook/react-vite";
import { findRecipe } from "./recipes";
import { theme } from "./theme";
import { StoryFrame } from "./StoryFrame";
import "./styles.css";
import "./guide.css";

const preview: Preview = {
  decorators: [StoryFrame],
  parameters: {
    docs: {
      theme,
      codePanel: true,
      source: {
        transform: (source: string, context: { id: string }) =>
          findRecipe(context.id)?.code ?? source,
      },
      toc: {
        title: "On this page",
        headingSelector: "h2",
        ignoreSelector: ".sb-unstyled *",
      },
    },
    layout: "fullscreen",
    controls: {
      disable: true,
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/,
      },
    },
    options: {
      storySort: {
        order: [
          "Getting Started",
          [
            "Introduction",
            "Installation",
            "Quick Start",
            "Core Concepts",
            "Examples",
          ],
          "Packages",
          [
            "react-chess-game",
            ["Overview", "*", "Theming"],
            "react-chess-puzzle",
            ["Overview", "*", "Theming"],
            "react-chess-clock",
            ["Overview", "*", "Theming"],
            "react-chess-stockfish",
            ["Overview", "*", "Theming"],
            "react-chess-bot",
            ["Overview", "*", "Theming"],
            "react-chess-history",
            ["Overview", "Analyze games", "*"],
          ],
          "Theming",
          ["Overview", "Theme Builder"],
        ],
      },
    },
  },
};

export default preview;
