import React from "react";
import { Platform, Share } from "react-native";
import {
  act,
  fireEvent,
  render,
  renderHook,
} from "@testing-library/react-native";
import {
  Editable,
  ThemeProvider,
  Upload,
  useDownload,
  type PickedFile,
  type UploadHandlers,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

afterEach(() => {
  jest.restoreAllMocks();
});

describe("Upload", () => {
  const photo: PickedFile = { name: "a.png", size: 10, type: "image/png" };

  it("ignores a progress that is not a number", async () => {
    let handlers!: UploadHandlers;
    const onChange = jest.fn();
    const view = await draw(
      <Upload
        testID="up"
        onPick={async () => [photo]}
        onChange={onChange}
        onUpload={(_file, given) => {
          handlers = given;
          return new Promise(() => {});
        }}
      />,
    );
    await fireEvent.press(view.getByTestId("up-trigger"));
    await act(async () => handlers.onProgress(0.4));
    // 0 of 0 bytes.
    await act(async () => handlers.onProgress(0 / 0));
    expect(view.getByText(/Uploading 40%/)).toBeTruthy();
    expect(onChange.mock.lastCall[0][0].progress).toBe(0.4);
  });

  it("a pick that ends after the field is gone uploads nothing", async () => {
    let choose!: (files: PickedFile[]) => void;
    const onUpload = jest.fn(async () => {});
    const onChange = jest.fn();
    const view = await draw(
      <Upload
        testID="up"
        onPick={() =>
          new Promise<PickedFile[]>((resolve) => (choose = resolve))
        }
        onChange={onChange}
        onUpload={onUpload}
      />,
    );
    await fireEvent.press(view.getByTestId("up-trigger"));
    await view.unmount();
    await act(async () => choose([photo]));
    expect(onUpload).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("Download", () => {
  const share = (action: string) =>
    jest.spyOn(Share, "share").mockResolvedValue({ action } as never);

  it("a share sheet closed without a choice saved nothing", async () => {
    share(Share.dismissedAction);
    const onDownload = jest.fn();
    const onError = jest.fn();
    const { result } = await renderHook(() =>
      useDownload({ onDownload, onError }),
    );
    let saved: boolean | undefined;
    await act(async () => {
      saved = await result.current.download({ data: "x" });
    });
    expect(saved).toBe(false);
    expect(onDownload).not.toHaveBeenCalled();
    expect(onError).not.toHaveBeenCalled();
    expect(result.current.error).toBeUndefined();
    expect(result.current.downloading).toBe(false);
  });

  it.each([
    ["https://x.it/report%20may.pdf?v=1", "report may.pdf"],
    ["https://x.it/100%.pdf", "100%.pdf"],
    ["https://x.it/..%2F..%2Fsecret.txt", ".._.._secret.txt"],
    ["https://x.it/", "download"],
  ])("names %s %s", async (url, name) => {
    const save = jest.fn();
    const { result } = await renderHook(() => useDownload({ save }));
    await act(async () => {
      await result.current.download({ url });
    });
    expect(save.mock.calls[0]?.[0].name).toBe(name);
  });
});

// The app keeps the field open (it is saving) and closes it later: the blur
// that follows Enter submitted the same value a second time.
describe("an Editable whose `editing` the app holds", () => {
  const setup = async () => {
    const onSubmit = jest.fn();
    const onChange = jest.fn();
    const view = await draw(
      <Editable
        label="Name"
        testID="name"
        defaultValue="Ada"
        editing
        onChange={onChange}
        onSubmit={onSubmit}
      />,
    );
    return { view, onSubmit, input: view.getByTestId("name-input") };
  };

  it("submits once for Enter and the blur after it", async () => {
    const { input, onSubmit } = await setup();
    await fireEvent.changeText(input, "Ada L.");
    await fireEvent(input, "submitEditing");
    await fireEvent(input, "blur");
    expect(onSubmit.mock.calls).toEqual([["Ada L."]]);
    // Changed again: a new edit.
    await fireEvent.changeText(input, "Ada B.");
    await fireEvent(input, "blur");
    expect(onSubmit.mock.calls).toEqual([["Ada L."], ["Ada B."]]);
  });

  it("does not submit on the blur after Escape", async () => {
    jest.replaceProperty(Platform, "OS", "web");
    const { input, onSubmit } = await setup();
    await fireEvent.changeText(input, "Eve");
    await fireEvent(input, "keyPress", { nativeEvent: { key: "Escape" } });
    await fireEvent(input, "blur");
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
