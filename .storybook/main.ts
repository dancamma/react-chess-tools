import { createRequire } from "node:module";
import { dirname, join, resolve } from "path";
import { fileURLToPath } from "url";
import type { StorybookConfig } from "@storybook/react-vite";
import { mergeConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

const __dirname = dirname(fileURLToPath(import.meta.url));
const require = createRequire(import.meta.url);

const config: StorybookConfig = {
  stories: [
    // MDX Documentation
    "../docs/**/*.mdx",
    // Theming
    "../src/stories/theming/**/*.stories.@(js|jsx|ts|tsx)",
    // Package Stories
    "../packages/**/*.stories.@(js|jsx|ts|tsx)",
  ],

  staticDirs: ["../.storybook/public"],

  addons: [getAbsolutePath("@storybook/addon-docs")],

  framework: {
    name: getAbsolutePath("@storybook/react-vite"),
    options: {},
  },

  core: {
    crossOriginIsolated: true,
  },

  typescript: {
    reactDocgen: "react-docgen-typescript",
    reactDocgenTypescriptOptions: {
      exclude: ["**/*.stories.tsx", "**/.storybook/**"],
    },
  },

  viteFinal: async (config) => {
    return mergeConfig(config, {
      plugins: [tailwindcss()],
      resolve: {
        alias: {
          "@story-helpers": resolve(__dirname, "helpers"),
          // Resolve packages to source for consistent React Context instances
          "@react-chess-tools/react-chess-stockfish": resolve(
            __dirname,
            "../packages/react-chess-stockfish/src/index.ts",
          ),
          "@react-chess-tools/react-chess-game": resolve(
            __dirname,
            "../packages/react-chess-game/src/index.ts",
          ),
          "@react-chess-tools/react-chess-puzzle": resolve(
            __dirname,
            "../packages/react-chess-puzzle/src/index.ts",
          ),
          "@react-chess-tools/react-chess-clock": resolve(
            __dirname,
            "../packages/react-chess-clock/src/index.ts",
          ),
          "@react-chess-tools/react-chess-bot": resolve(
            __dirname,
            "../packages/react-chess-bot/src/index.ts",
          ),
          "@react-chess-tools/react-chess-history": resolve(
            __dirname,
            "../packages/react-chess-history/src/index.ts",
          ),
        },
      },
    });
  },
};

export default config;

function getAbsolutePath(value: string): string {
  return dirname(require.resolve(join(value, "package.json")));
}
