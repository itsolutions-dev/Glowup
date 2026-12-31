import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Alert, AlertProvider, ThemeProvider } from "..";
import { resetDevWarnings } from "../components/internal/devWarning";

// `Alert()` in the browser. jsdom never ends react-native-web's fade, so an
// alert just answered stays drawn: what the user sees for its 300 ms.
const draw = () =>
  render(
    <ThemeProvider>
      <AlertProvider>{null}</AlertProvider>
    </ThemeProvider>,
  );
const raise = (...args: Parameters<typeof Alert>) => act(() => Alert(...args));

it("keeps its message and its buttons while it fades out", () => {
  const onPress = jest.fn();
  draw();
  raise("Delete file", "This cannot be undone.", [
    { text: "Cancel", style: "cancel" },
    { text: "Delete", style: "destructive", onPress },
  ]);
  fireEvent.click(screen.getByText("Delete"));
  expect(screen.getByText("Delete file")).toBeTruthy();
  expect(screen.getByText("This cannot be undone.")).toBeTruthy();
  expect(screen.queryByText("OK")).toBeNull();
  // The button is still focused while it fades: Enter must not answer twice.
  fireEvent.click(screen.getByText("Delete"));
  expect(onPress).toHaveBeenCalledTimes(1);
});

describe("a click outside", () => {
  it("does nothing when no button is the cancel one", () => {
    draw();
    raise("Overwrite?", undefined, [{ text: "Yes" }, { text: "No" }]);
    fireEvent.click(screen.getByTestId("dialog-scrim"));
    // Still open: the next alert waits its turn.
    raise("Second");
    expect(screen.getByText("Overwrite?")).toBeTruthy();
    expect(screen.queryByText("Second")).toBeNull();
  });

  it("answers with the cancel button when there is one", () => {
    const onCancel = jest.fn();
    draw();
    raise("Discard?", undefined, [
      { text: "Keep", style: "cancel", onPress: onCancel },
      { text: "Discard" },
    ]);
    fireEvent.click(screen.getByTestId("dialog-scrim"));
    expect(onCancel).toHaveBeenCalledTimes(1);
  });
});

it("is an alertdialog named by its title and described by its message", () => {
  draw();
  raise("Connection lost", "Try again later.");
  const alert = screen.getByRole("alertdialog", { name: "Connection lost" });
  const description = document.getElementById(
    alert.getAttribute("aria-describedby")!,
  );
  expect(description?.textContent).toBe("Try again later.");
});

it("says so when there is no AlertProvider to show it", () => {
  resetDevWarnings();
  const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
  Alert("Lost");
  expect(warn).toHaveBeenCalledWith(expect.stringContaining("AlertProvider"));
  warn.mockRestore();
  // Shown once a provider mounts, as before.
  draw();
  expect(screen.getByText("Lost")).toBeTruthy();
});
