import React from "react";
import { act, render, screen } from "@testing-library/react";
import { Button, ThemeProvider, palettes } from "..";

// Hover and press exist as states only in the browser: a brand button's
// gradient hides a background colour, so the feedback is an overlay.
// react-native-web listens for the native mouseenter and mouseleave.
const mouse = (el: Element, type: "mouseenter" | "mouseleave") =>
  act(() => {
    el.dispatchEvent(new MouseEvent(type, { bubbles: false }));
  });

const draw = () =>
  render(
    <ThemeProvider initialPalette={palettes.databeasy} initialMode="dark">
      <Button brand testID="button" onClick={() => {}}>
        Save
      </Button>
    </ThemeProvider>,
  );

describe("brand Button feedback", () => {
  it("draws no overlay at rest", () => {
    draw();
    expect(screen.queryByTestId("button-state-layer")).toBeNull();
  });

  it("draws the on-colour as an overlay while hovered, over the gradient", () => {
    draw();
    const button = screen.getByRole("button");
    mouse(button, "mouseenter");
    const overlay = screen.getByTestId("button-state-layer");
    const overlayStyle = getComputedStyle(overlay);
    expect(overlayStyle.position).toBe("absolute");
    expect(overlayStyle.backgroundColor).toBe("rgba(10, 37, 64, 0.08)");
    // The fill under it stays the gradient's start colour.
    expect(getComputedStyle(button).backgroundColor).toBe("rgb(88, 147, 212)");
    mouse(button, "mouseleave");
    expect(screen.queryByTestId("button-state-layer")).toBeNull();
  });
});
