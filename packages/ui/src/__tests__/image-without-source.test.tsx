import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { Avatar, Image, ThemeProvider } from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

const images = (view: Awaited<ReturnType<typeof draw>>) =>
  view.container.queryAll(
    (n) => n.type === "Image" || n.type === "RCTImageView",
  );

describe("Image with nothing to load", () => {
  it.each([
    ["undefined", undefined],
    ["null", null],
    ["no uri", { uri: undefined }],
    ["an empty uri", { uri: "" }],
  ])("%s: the broken state at once, not an endless loader", async (_n, src) => {
    const view = await draw(<Image source={src as never} alt="Cover" />);
    expect(images(view)).toHaveLength(0);
    expect(view.queryByLabelText("Loading")).toBeNull();
    // The picture keeps its name when only the icon is left of it.
    expect(view.getByRole("image", { name: "Cover" })).toBeTruthy();
  });

  it("shows the fallback, and the icon when that fails too", async () => {
    const onError = jest.fn();
    const view = await draw(
      <Image
        source={{ uri: "https://x.test/a.png" }}
        fallbackSource={{ uri: "https://x.test/b.png" }}
        alt="Cover"
        onError={onError}
      />,
    );
    await fireEvent(images(view)[0], "error", { nativeEvent: {} });
    expect(images(view)[0].props.source).toEqual(expect.anything());
    expect(JSON.stringify(images(view)[0].props.source)).toContain("b.png");
    await fireEvent(images(view)[0], "error", { nativeEvent: {} });
    expect(images(view)).toHaveLength(0);
    expect(view.getByRole("image", { name: "Cover" })).toBeTruthy();
  });

  it("starts with the fallback when there is no source", async () => {
    const view = await draw(
      <Image
        source={undefined as never}
        fallbackSource={{ uri: "https://x.test/b.png" }}
        alt="Cover"
      />,
    );
    expect(JSON.stringify(images(view)[0].props.source)).toContain("b.png");
  });
});

describe("Avatar", () => {
  it("falls back to the initials when its picture fails, and tries a new one", async () => {
    const at = (uri: string) => (
      <ThemeProvider>
        <Avatar name="Ada Lovelace" source={{ uri }} />
      </ThemeProvider>
    );
    const view = await render(at("https://x.test/a.png"));
    expect(view.queryByText("AL")).toBeNull();
    await fireEvent(images(view)[0], "error", { nativeEvent: {} });
    expect(view.getByText("AL")).toBeTruthy();
    // The same address again is not a new picture.
    await view.rerender(at("https://x.test/a.png"));
    expect(view.getByText("AL")).toBeTruthy();
    await view.rerender(at("https://x.test/c.png"));
    expect(view.queryByText("AL")).toBeNull();
  });

  it("draws the icon for a name of spaces, and whole characters as initials", async () => {
    const blank = await draw(<Avatar name="   " />);
    expect(blank.getByLabelText("User Avatar")).toBeTruthy();
    expect(blank.container.queryAll((n) => n.type === "Text")).toHaveLength(1);
    const emoji = await draw(<Avatar name="🦊 Fox" />);
    expect(emoji.getByText("🦊F")).toBeTruthy();
  });

  it("says its status, unless the app names it", async () => {
    const view = await draw(<Avatar name="Ada" status="busy" />);
    expect(view.getByLabelText("Ada Avatar, busy")).toBeTruthy();
    const named = await draw(
      <Avatar name="Ada" status="busy" accessibilityLabel="Ada, occupata" />,
    );
    expect(named.getByLabelText("Ada, occupata")).toBeTruthy();
  });
});
