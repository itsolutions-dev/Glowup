import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import {
  Banner,
  DataGrid,
  Select,
  ThemeProvider,
  useTheme,
  type Theme,
} from "..";

let theme: Theme;
const Probe = () => {
  const current = useTheme().theme;
  useEffect(() => {
    theme = current;
  });
  return null;
};

type Flat = Record<string, unknown>;

/** Every styled node of a rendered tree, its style flattened. */
const styled = (view: Awaited<ReturnType<typeof render>>): Flat[] => {
  const found: Flat[] = [];
  const walk = (node: unknown) => {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) return node.forEach(walk);
    const { props, children } = node as {
      props?: { style?: unknown };
      children?: unknown;
    };
    const flat = StyleSheet.flatten(props?.style as never) as Flat | undefined;
    if (flat) found.push(flat);
    walk(children);
  };
  walk(view.toJSON());
  return found;
};

const band = (look?: "default" | "compact") =>
  render(
    <ThemeProvider>
      <Probe />
      <Banner
        visible
        type="error"
        layout="band"
        dense
        look={look}
        title="2 problemi"
        message=""
        items={[{ text: "Il primo", onPress: () => undefined }]}
      />
    </ThemeProvider>,
  );

describe("Banner look compact", () => {
  it("draws a band as a tight strip: 10/20 padding, a hairline under it, links in the type's colour", async () => {
    const compact = styled(await band("compact"));
    const container = compact.find((s) => s.borderBottomWidth === 1);
    expect(container).toMatchObject({
      paddingHorizontal: theme.spacing.m + theme.spacing.xs,
    });
    expect(compact.some((s) => s.color === theme.colors.error)).toBe(true);

    const standard = styled(await band());
    expect(standard.some((s) => s.borderBottomWidth === 1)).toBe(false);
    expect(
      standard.some(
        (s) => s.color === theme.colors.primary && s.textDecorationLine,
      ),
    ).toBe(true);
  });
});

describe("Select height", () => {
  const draw = (height?: number) =>
    render(
      <ThemeProvider>
        <Select
          density="dense"
          height={height}
          options={[{ label: "M", value: "M" }]}
          testID="s"
        />
      </ThemeProvider>,
    );

  it("takes the given height in place of the density's", async () => {
    expect(styled(await draw(37)).some((s) => s.minHeight === 37)).toBe(true);
    const standard = styled(await draw());
    expect(standard.some((s) => s.minHeight === 40)).toBe(true);
    expect(standard.some((s) => s.minHeight === 37)).toBe(false);
  });
});

describe("DataGrid cellPadding", () => {
  const draw = (cellPadding?: number) =>
    render(
      <ThemeProvider>
        <DataGrid
          cellPadding={cellPadding}
          data={[{ id: 1, name: "Rossi", city: "Reggio" }]}
          columns={[
            { id: "name", label: "Nome", flex: 1 },
            { id: "city", label: "Città", width: 120 },
          ]}
        />
      </ThemeProvider>,
    );

  it("pads the header labels and the cells, weighted or not, with it", async () => {
    const padded = styled(await draw(20));
    // Header label (left), a weighted cell's content and a fixed cell.
    expect(padded.filter((s) => s.paddingLeft === 20).length).toBe(2);
    expect(padded.filter((s) => s.paddingHorizontal === 20).length).toBe(2);

    const standard = styled(await draw());
    expect(standard.some((s) => s.paddingLeft === 20)).toBe(false);
    expect(standard.some((s) => s.paddingHorizontal === 20)).toBe(false);
  });
});
