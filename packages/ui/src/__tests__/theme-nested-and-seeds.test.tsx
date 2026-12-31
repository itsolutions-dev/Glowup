import React from "react";
import { Appearance, Platform } from "react-native";
import { act, render } from "@testing-library/react-native";
import {
  ThemeProvider,
  createPalette,
  palettes,
  toneFromColor,
  useTheme,
} from "..";
import { resetDevWarnings } from "../components/internal/devWarning";

// One style tag in a head, as far as the scrollbar rule needs a document.
const fakeDocument = () => {
  const tags: { id: string; textContent: string; remove: () => void }[] = [];
  return {
    tags,
    doc: {
      head: { appendChild: (tag: (typeof tags)[number]) => tags.push(tag) },
      getElementById: (id: string) => tags.find((t) => t.id === id) ?? null,
      createElement: () => {
        const tag = {
          id: "",
          textContent: "",
          remove: () => {
            tags.splice(tags.indexOf(tag), 1);
          },
        };
        return tag;
      },
    },
  };
};

describe("a ThemeProvider inside another, and the browser's scrollbars", () => {
  const original = (globalThis as { document?: unknown }).document;
  afterEach(() => {
    (globalThis as { document?: unknown }).document = original;
    jest.restoreAllMocks();
  });

  it.each([
    ["the same theme", { density: "dense" as const }],
    [
      "another theme",
      { initialMode: "dark" as const, initialPalette: palettes.teal },
    ],
  ])("leaves the outer rule alone with %s", async (_name, props) => {
    jest.replaceProperty(Platform, "OS", "web");
    const { doc, tags } = fakeDocument();
    (globalThis as { document?: unknown }).document = doc;
    const app = (nested: boolean) => (
      <ThemeProvider initialMode="light">
        {nested ? <ThemeProvider {...props}>{null}</ThemeProvider> : null}
      </ThemeProvider>
    );
    const view = await render(app(false));
    const rule = tags[0].textContent;
    await view.rerender(app(true));
    expect(tags.map((t) => t.textContent)).toEqual([rule]);
    await view.rerender(app(false));
    expect(tags.map((t) => t.textContent)).toEqual([rule]);
  });

  it("the inner one draws them when the outer one opted out", async () => {
    jest.replaceProperty(Platform, "OS", "web");
    const { doc, tags } = fakeDocument();
    (globalThis as { document?: unknown }).document = doc;
    await render(
      <ThemeProvider themeScrollbars={false}>
        <ThemeProvider>{null}</ThemeProvider>
      </ThemeProvider>,
    );
    expect(tags).toHaveLength(1);
  });
});

it("toggleTheme goes dark when the OS says neither light nor dark", async () => {
  jest.spyOn(Appearance, "getColorScheme").mockReturnValue("unspecified");
  let api!: ReturnType<typeof useTheme>;
  const Probe = () => {
    api = useTheme();
    return null;
  };
  await render(
    <ThemeProvider>
      <Probe />
    </ThemeProvider>,
  );
  expect(api.theme.isDark).toBe(false);
  await act(async () => api.toggleTheme());
  expect(api.theme.isDark).toBe(true);
  jest.restoreAllMocks();
});

describe("the colour a palette or a tone is made from", () => {
  const primary = (seed: string) => createPalette(seed).light.primary;

  it("reads a short hex, a hex without #, and one with alpha", () => {
    expect(primary("#09C")).toBe(primary("#0099CC"));
    expect(primary("0099CC")).toBe(primary("#0099CC"));
    expect(primary("#0099CCFF")).toBe(primary("#0099CC"));
    expect(toneFromColor("#09C", "light")).toEqual(
      toneFromColor("#0099CC", "light"),
    );
  });

  it("reads any other CSS colour", () => {
    expect(primary("rgb(0, 153, 204)")).toBe(primary("#0099CC"));
    expect(primary("red")).toBe(primary("#FF0000"));
  });

  it("warns about what is not a colour, and still gives real colours", () => {
    resetDevWarnings();
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    expect(primary("not a colour")).toMatch(/^#[0-9A-F]{6}$/);
    expect(warn).toHaveBeenCalledTimes(1);
    warn.mockRestore();
  });
});
