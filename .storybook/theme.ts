import { create } from "storybook/theming/create";

export const theme = create({
  base: "light",
  brandTitle: "React Chess Tools",
  brandImage: "./chess-tools.svg",
  brandUrl: "./?path=/docs/getting-started-introduction--docs",
  brandTarget: "_self",
  fontBase: 'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
  fontCode: 'ui-monospace, "SFMono-Regular", Consolas, monospace',
  colorPrimary: "#b8512c",
  colorSecondary: "#17624f",
  appBg: "#f6f7f2",
  appContentBg: "#fffefa",
  appPreviewBg: "#fffefa",
  appBorderColor: "#dce3db",
  appBorderRadius: 8,
  textColor: "#172e29",
  textMutedColor: "#536863",
  barSelectedColor: "#17624f",
  barTextColor: "#52665e",
  barBg: "#fffefa",
});
