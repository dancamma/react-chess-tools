import React from "react";

import type { Meta, StoryObj } from "@storybook/react-vite";

import History from "../../../src/stories/examples/History";
import HistoryReview from "../../../src/stories/examples/HistoryReview";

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

export const Review: StoryObj<typeof meta> = {
  render: () => (
    <div className="example-live">
      <HistoryReview />
    </div>
  ),
};
