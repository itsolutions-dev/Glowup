import React from "react";
import { render, screen } from "@testing-library/react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeProvider } from "@its/glowup-ui";

import type { BuilderHost } from "../BuilderHost";
import type { LayoutDocument, LayoutNode } from "../core/document";
import { LayoutView } from "../render/LayoutView";

const cell = { x: 0, y: 0, w: 6, h: 2 };

/** A widget: a Paper holding its own text and a Library node for `other`. */
const widget = (name: string, other: string): LayoutNode => ({
  id: `paper-${name}`,
  type: "Paper",
  props: {},
  columns: 6,
  children: [
    {
      id: `text-${name}`,
      type: "Typography",
      props: {},
      text: `Widget ${name}`,
      layout: cell,
    },
    {
      id: `lib-${name}`,
      type: "Library",
      props: { ref: other },
      layout: { ...cell, y: 2 },
    },
  ],
});

const host: BuilderHost = {
  resolveBinding: () => undefined,
  actionAvailable: () => true,
  runAction: () => {},
  resolveLibrary: (ref) => widget(String(ref), ref === "A" ? "B" : "A"),
};

const doc: LayoutDocument = {
  format: "glowup-layout",
  version: 2,
  name: "t",
  grid: { columns: 12, rowHeight: 48, gap: 16 },
  items: [{ id: "root", type: "Library", props: { ref: "A" }, layout: cell }],
};

it("draws a library cycle once, without overflowing", async () => {
  await render(
    <SafeAreaProvider
      initialMetrics={{
        frame: { x: 0, y: 0, width: 1280, height: 900 },
        insets: { top: 0, left: 0, right: 0, bottom: 0 },
      }}
    >
      <ThemeProvider>
        <LayoutView document={doc} host={host} />
      </ThemeProvider>
    </SafeAreaProvider>,
  );
  expect(screen.getAllByText("Widget A")).toHaveLength(1);
  expect(screen.getAllByText("Widget B")).toHaveLength(1);
});
