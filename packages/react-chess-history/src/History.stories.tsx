import React from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import History from "../../../src/stories/examples/History";

const meta = {
  title: "Packages/react-chess-history/History",
  component: History,
} satisfies Meta<typeof History>;

export default meta;

export const Download: StoryObj<typeof meta> = {
  render: () => (
    <div className="example-live">
      <History />
    </div>
  ),
};
