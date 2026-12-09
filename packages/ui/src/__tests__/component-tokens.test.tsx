import React from "react";
import { StyleSheet, Text } from "react-native";
import { act, render } from "@testing-library/react-native";
import {
  Button,
  Chip,
  Dialog,
  Paper,
  Snackbar,
  ThemeProvider,
  ToastProvider,
  palettes,
  useTheme,
  useToast,
  type Theme,
  type ThemePalette,
} from "..";
import themeConfig from "../providers/theme.json";

type Mode = "light" | "dark";
type Node = { props: Record<string, any>; parent: Node | null };
type Container = { queryAll: (p: (n: Node) => boolean) => Node[] };

const flat = (node: { props: { style?: unknown } }) =>
  (StyleSheet.flatten(node.props.style as never) ?? {}) as Record<string, any>;

const draw = (
  ui: React.ReactElement,
  palette: ThemePalette = palettes.baseline,
  mode: Mode = "light",
) =>
  render(
    <ThemeProvider initialPalette={palette} initialMode={mode}>
      {ui}
    </ThemeProvider>,
  );

const themeOf = async (palette: ThemePalette, mode: Mode = "light") => {
  let theme!: Theme;
  const Probe = () => {
    theme = useTheme().theme;
    return null;
  };
  await draw(<Probe />, palette, mode);
  return theme;
};

const MODES: Mode[] = ["light", "dark"];

describe("theme.components", () => {
  it.each(MODES)(
    "the default tokens reproduce the look of before (%s)",
    async (mode) => {
      const theme = await themeOf(palettes.baseline, mode);
      expect(theme.components.button).toEqual({
        typography: "labelMedium",
        paddingVertical: 16,
        densePaddingVertical: 10,
        paddingHorizontal: 16,
        radius: themeConfig.shape.medium,
      });
      expect(theme.components.chip.radius).toBe(themeConfig.shape.medium);
      expect(theme.components.dialog.radius).toBe(themeConfig.shape.extraLarge);
      expect(theme.components.snackbar).toEqual({
        radius: themeConfig.shape.medium,
        paddingVertical: 12,
        paddingHorizontal: 16,
        shadow: "0 4px 12px rgba(0,0,0,0.2)",
      });
      expect(theme.components.paper.shadow).toEqual([
        "none",
        "none",
        "none",
        "none",
        "none",
        "none",
      ]);
    },
  );

  it.each(MODES)("databeasy sets every token (%s)", async (mode) => {
    const theme = await themeOf(palettes.databeasy, mode);
    expect(theme.components.button.radius).toBe(25);
    expect(theme.components.chip.radius).toBe(25);
    expect(theme.components.dialog.radius).toBe(18);
    expect(theme.components.snackbar.radius).toBe(4);
    expect(theme.components.paper.shadow[0]).toBe("none");
    theme.components.paper.shadow
      .slice(1)
      .forEach((shadow) => expect(shadow).not.toBe("none"));
  });

  it("databeasy's card shadow is the mockup's in light", async () => {
    const theme = await themeOf(palettes.databeasy);
    expect(theme.components.paper.shadow[1]).toBe("0 1px 3px rgba(0,0,0,0.12)");
    expect(theme.components.snackbar.shadow).toBe(
      "0 3px 5px -1px rgba(0,0,0,0.2), 0 6px 10px 0 rgba(0,0,0,0.14), 0 1px 18px 0 rgba(0,0,0,0.12)",
    );
  });
});

describe("Paper", () => {
  it.each(MODES)(
    "databeasy draws elevations 1 and 2 on the surface colour (%s)",
    async (mode) => {
      const palette = palettes.databeasy;
      const { getByTestId } = await draw(
        <>
          <Paper testID="one" elevation={1}>
            <Text>a</Text>
          </Paper>
          <Paper testID="two" elevation={2}>
            <Text>b</Text>
          </Paper>
        </>,
        palette,
        mode,
      );
      expect(flat(getByTestId("one")).backgroundColor).toBe(
        palette[mode].surface,
      );
      expect(flat(getByTestId("two")).backgroundColor).toBe(
        palette[mode].surface,
      );
    },
  );

  it.each(MODES)("the baseline keeps its tonal levels (%s)", async (mode) => {
    const palette = palettes.baseline;
    const { getByTestId } = await draw(
      <Paper testID="one" elevation={1}>
        <Text>a</Text>
      </Paper>,
      palette,
      mode,
    );
    expect(flat(getByTestId("one")).backgroundColor).toBe(
      palette[mode].surfaceContainerLow,
    );
  });
});

describe("Button", () => {
  it("databeasy: 14/500 label, 6/16 padding, radius 25", async () => {
    const { getByRole, getByText } = await draw(
      <>
        <Button>Save</Button>
        <Button variant="outlined">Sort</Button>
      </>,
      palettes.databeasy,
    );
    const filled = flat(getByRole("button", { name: "Save" }));
    const outlined = flat(getByRole("button", { name: "Sort" }));
    expect(filled.paddingVertical).toBe(6);
    expect(filled.paddingHorizontal).toBe(16);
    expect(filled.borderRadius).toBe(25);
    expect(outlined.paddingVertical).toBe(5);
    expect(outlined.paddingHorizontal).toBe(15);
    const label = flat(getByText("Save"));
    expect(label.fontSize).toBe(14);
    // A brand font carries the weight in its family (Roboto_500Medium).
    expect(label.fontFamily).toBe(
      palettes.databeasy.typography?.labelLarge?.fontFamily,
    );
    expect(label.fontFamily).toMatch(/500/);
  });

  it("the default palette keeps 12/500, 16/16 and radius 12", async () => {
    const { getByRole, getByText } = await draw(<Button>Save</Button>);
    const filled = flat(getByRole("button", { name: "Save" }));
    expect(filled.paddingVertical).toBe(16);
    expect(filled.paddingHorizontal).toBe(16);
    expect(filled.borderRadius).toBe(12);
    expect(flat(getByText("Save")).fontSize).toBe(12);
  });

  it("dense keeps 10 by default", async () => {
    const { getByRole } = await draw(<Button density="dense">Save</Button>);
    expect(flat(getByRole("button", { name: "Save" })).paddingVertical).toBe(
      10,
    );
  });
});

describe("Chip", () => {
  it.each([
    [palettes.databeasy, 25],
    [palettes.baseline, 12],
  ] as const)("radius from the token (%#)", async (palette, radius) => {
    const { getByTestId } = await draw(
      <Chip label="Open" testID="chip" onClick={() => {}} />,
      palette,
    );
    expect(flat(getByTestId("chip").parent as Node).borderRadius).toBe(radius);
  });
});

describe("Dialog", () => {
  const card = async (
    palette: ThemePalette,
    width?: "xl" | "md",
  ): Promise<Record<string, any>> => {
    const { container } = await draw(
      <Dialog visible title="T" width={width} animationType="none">
        Body
      </Dialog>,
      palette,
    );
    const host = (container as unknown as Container).queryAll(
      (n) => typeof flat(n).maxWidth === "number" && flat(n).maxWidth > 300,
    );
    return flat(host[host.length - 1]);
  };

  it("xl caps the dialog at 1100", async () => {
    expect((await card(palettes.baseline, "xl")).maxWidth).toBe(1100);
  });

  it("radius 18 under databeasy, 28 by default", async () => {
    expect((await card(palettes.databeasy)).borderRadius).toBe(18);
    expect((await card(palettes.baseline)).borderRadius).toBe(28);
  });
});

describe("Snackbar", () => {
  const box = (container: Container) =>
    flat(container.queryAll((n) => flat(n).maxWidth === 600)[0]);

  it.each([
    [palettes.databeasy, 4, 6],
    [palettes.baseline, 12, 12],
  ] as const)(
    "radius and padding from the token (%#)",
    async (palette, radius, padding) => {
      const { container } = await draw(
        <Snackbar visible message="Saved" onDismiss={() => {}} />,
        palette,
      );
      const style = box(container as unknown as Container);
      expect(style.borderRadius).toBe(radius);
      expect(style.paddingVertical).toBe(padding);
      expect(style.paddingHorizontal).toBe(16);
    },
  );
});

describe("ToastProvider insetStart", () => {
  const stackLeft = async (insetStart?: number) => {
    let api!: ReturnType<typeof useToast>;
    const Probe = () => {
      api = useToast();
      return null;
    };
    const { container } = await draw(
      <ToastProvider insetStart={insetStart}>
        <Probe />
      </ToastProvider>,
    );
    await act(async () => {
      api.show({ message: "Saved" });
    });
    let node: Node | null = (container as unknown as Container).queryAll(
      (n) => n.props.accessibilityRole === "alert",
    )[0];
    while (node) {
      const style = flat(node);
      if (style.position === "absolute" && style.zIndex === 1000)
        return style.left as number;
      node = node.parent;
    }
    throw new Error("no stack host");
  };

  it("shifts the stack's left edge by insetStart", async () => {
    const base = await stackLeft();
    expect(await stackLeft(288)).toBe(base + 288);
  });
});
