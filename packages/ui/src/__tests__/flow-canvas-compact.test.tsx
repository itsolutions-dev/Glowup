import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import { render } from "@testing-library/react-native";
import { FlowCanvas, ThemeProvider, useTheme, type Theme } from "..";

let theme: Theme;
const Probe = () => {
  const current = useTheme().theme;
  useEffect(() => {
    theme = current;
  });
  return null;
};

const nodes = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
const edges = [
  { from: "a", to: "b" },
  { from: "b", to: "c", label: "yes" },
  { from: "b", to: "d", label: "no" },
];

const draw = (look?: "default" | "compact", fill?: boolean) =>
  render(
    <ThemeProvider>
      <Probe />
      <FlowCanvas
        testID="f"
        look={look}
        fill={fill}
        nodes={nodes}
        edges={edges}
        renderNode={(node) => <Text>{node.id}</Text>}
        onInsert={() => undefined}
        onSelect={() => undefined}
        insertLabel="Insert"
        endLabel="no exit"
      />
    </ThemeProvider>,
  );

const style = (view: Awaited<ReturnType<typeof draw>>, id: string) =>
  StyleSheet.flatten(view.getByTestId(id).props.style);

describe("FlowCanvas look and fill", () => {
  it("draws a compact flow: a 20 px «+», closer cards on the surface colour, and a «+» that rests on the next card inside a leg", async () => {
    const standard = await draw();
    const compact = await draw("compact");

    // The «+» is the 20 px circle of the look, not the 32 px icon button.
    expect(style(compact, "f-insert-a-b").width).toBe(20);
    expect(style(compact, "f-insert-a-b").height).toBe(20);
    expect(style(standard, "f-insert-a-b").width).not.toBe(20);

    // The card is closer and on the surface colour; the default one keeps its padding.
    expect(style(compact, "f-node-a").padding).toBe(10);
    expect(style(compact, "f-node-a").backgroundColor).toBe(
      theme.colors.surface,
    );
    expect(style(standard, "f-node-a").padding).toBe(theme.spacing.m);

    // The connectors are 10 px in a compact flow.
    const lines = (view: Awaited<ReturnType<typeof draw>>): number => {
      const count = (node: unknown): number => {
        if (!node || typeof node !== "object") return 0;
        if (Array.isArray(node)) return node.reduce((n, c) => n + count(c), 0);
        const { props, children } = node as {
          props?: { style?: unknown };
          children?: unknown;
        };
        const flat = StyleSheet.flatten(props?.style as never) as
          { width?: number; height?: number } | undefined;
        const own = flat?.width === 1 && flat?.height === 10 ? 1 : 0;
        return own + count(children);
      };
      return count(view.toJSON());
    };
    expect(lines(compact)).toBeGreaterThan(0);
    expect(lines(standard)).toBe(0);
  });

  it("takes the width it is given and shares it into equal legs with fill", async () => {
    const equalLegs = (view: Awaited<ReturnType<typeof draw>>): number => {
      const count = (node: unknown): number => {
        if (!node || typeof node !== "object") return 0;
        if (Array.isArray(node)) return node.reduce((n, c) => n + count(c), 0);
        const { props, children } = node as {
          props?: { style?: unknown };
          children?: unknown;
        };
        const flat = StyleSheet.flatten(props?.style as never) as
          { flexGrow?: number; flexBasis?: number } | undefined;
        const own = flat?.flexGrow === 1 && flat?.flexBasis === 0 ? 1 : 0;
        return own + count(children);
      };
      return count(view.toJSON());
    };

    const filled = await draw("compact", true);
    expect(style(filled, "f")).toMatchObject({ alignSelf: "stretch" });
    // The two legs of the fork are equal shares of the width.
    expect(equalLegs(filled)).toBe(2);
    expect(equalLegs(await draw("compact"))).toBe(0);
  });
});
