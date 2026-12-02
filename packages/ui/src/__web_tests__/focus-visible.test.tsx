import React from "react";
import { act, render, screen } from "@testing-library/react";
import {
  Drawer,
  DrawerItem,
  DrawerSection,
  IconButton,
  ThemeProvider,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

// jsdom has no input modality, so the browser's verdict is stubbed: a click
// focuses without `:focus-visible`, Tab with it.
const focusWith = (visible: boolean, el: HTMLElement) => {
  const matches = Element.prototype.matches;
  jest.spyOn(Element.prototype, "matches").mockImplementation(function (
    this: Element,
    selector: string,
  ) {
    return selector === ":focus-visible"
      ? visible
      : matches.call(this, selector);
  });
  act(() => el.focus());
};

afterEach(() => jest.restoreAllMocks());

// A clicked drawer item kept a blue ring, cut at the sides by its section's
// Collapse, until the next click elsewhere (1/12, on the CRM).
describe("the focus ring shows for the keyboard only", () => {
  const cases: [string, () => HTMLElement][] = [
    [
      "DrawerItem",
      () => {
        draw(
          <Drawer>
            <DrawerSection title="Campaigns">
              <DrawerItem label="Massive sending" href="/massive" />
            </DrawerSection>
          </Drawer>,
        );
        return screen.getByRole("link", { name: "Massive sending" });
      },
    ],
    [
      "IconButton",
      () => {
        draw(<IconButton icon="pencil" accessibilityLabel="Edit" />);
        return screen.getByRole("button", { name: "Edit" });
      },
    ],
  ];

  it.each(cases)("%s: none after a click", (_name, mount) => {
    const el = mount();
    focusWith(false, el);
    expect(getComputedStyle(el).boxShadow).toBe("");
  });

  it.each(cases)("%s: a ring after Tab", (_name, mount) => {
    const el = mount();
    focusWith(true, el);
    expect(getComputedStyle(el).boxShadow).not.toBe("");
  });

  it("DrawerItem draws it inside the pill, where a Collapse cannot clip it", () => {
    const el = cases[0][1]();
    focusWith(true, el);
    expect(getComputedStyle(el).boxShadow).toMatch(/^inset /);
  });
});
