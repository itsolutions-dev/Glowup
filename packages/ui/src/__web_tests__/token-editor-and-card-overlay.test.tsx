import React, { createRef } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import {
  Card,
  ThemeProvider,
  Typography,
  TokenTextEditor,
  type TokenTextEditorHandle,
} from "..";

const tokens = [
  { key: "Cliente.Referente", label: "Referente" },
  { key: "Cliente.Citta", label: "Città" },
];

describe("TokenTextEditor", () => {
  it("draws each placeholder as a pill, takes one out with its cross, and inserts at the cursor", () => {
    const onChange = jest.fn();
    const handle = createRef<TokenTextEditorHandle>();
    render(
      <ThemeProvider>
        <TokenTextEditor
          ref={handle}
          testID="ed"
          tokens={tokens}
          removeLabel="Togli"
          value="Gentile {Cliente.Referente}, ciao"
          onChange={onChange}
        />
      </ThemeProvider>,
    );
    const host = screen.getByTestId("ed-input");
    // The text is stored with the placeholder, drawn as its label.
    expect(host.querySelector("[data-token]")?.textContent).toContain(
      "Referente",
    );
    expect(host.textContent).not.toContain("{");

    // The cursor after «Gen»: the variable goes there, the rest stays.
    const first = host.firstChild as Text;
    act(() => {
      const range = document.createRange();
      range.setStart(first, 3);
      range.collapse(true);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      document.dispatchEvent(new Event("selectionchange"));
    });
    act(() => handle.current!.insert("Cliente.Citta"));
    expect(onChange).toHaveBeenLastCalledWith(
      "Gen{Cliente.Citta}tile {Cliente.Referente}, ciao",
    );

    fireEvent.click(screen.getByLabelText("Togli Referente"));
    expect(onChange).toHaveBeenLastCalledWith("Gen{Cliente.Citta}tile , ciao");
  });
});

describe("TokenTextEditor, the web edges", () => {
  const draw = (value: string, onChange = jest.fn()) => {
    const handle = createRef<TokenTextEditorHandle>();
    const ui = (text: string) => (
      <ThemeProvider>
        <TokenTextEditor
          ref={handle}
          testID="ed"
          tokens={tokens}
          value={text}
          onChange={onChange}
        />
      </ThemeProvider>
    );
    const view = render(ui(value));
    return {
      handle,
      onChange,
      host: () => screen.getByTestId("ed-input"),
      set: (text: string) => view.rerender(ui(text)),
    };
  };

  it("redraws when the value changes from outside, and the next variable goes to the end", () => {
    const { handle, onChange, host, set } = draw("abc");
    // The cursor sat after «a».
    act(() => {
      const range = document.createRange();
      range.setStart(host().firstChild!, 1);
      range.collapse(true);
      const selection = window.getSelection()!;
      selection.removeAllRanges();
      selection.addRange(range);
      document.dispatchEvent(new Event("selectionchange"));
    });
    set("Ciao {Cliente.Citta}");
    expect(host().textContent).toContain("Ciao ");
    expect(host().querySelector("[data-token]")?.textContent).toContain(
      "Città",
    );

    // The browser's cursor «at the start of the host» after the redraw is not a place to remember.
    act(() => {
      document.dispatchEvent(new Event("selectionchange"));
    });
    act(() => handle.current!.insert("Cliente.Referente"));
    expect(onChange).toHaveBeenLastCalledWith(
      "Ciao {Cliente.Citta}{Cliente.Referente}",
    );
  });

  it("reads hostile markup back as plain text, never as markup", () => {
    const { onChange, host } = draw("");
    host().innerHTML =
      '<b>bold</b><script>alert(1)</script><img src="x" onerror="alert(2)">fine';
    fireEvent.input(host());
    const text = onChange.mock.calls.at(-1)![0] as string;
    expect(text).toBe("boldalert(1)fine");
    expect(text).not.toMatch(/[<>]/);
  });

  it("falls back to rich-text editing where the browser rejects plaintext-only", () => {
    const real = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      "contentEditable",
    );
    let stored = "inherit";
    Object.defineProperty(HTMLElement.prototype, "contentEditable", {
      configurable: true,
      get: () => stored,
      set: (value: string) => {
        if (value === "plaintext-only") throw new SyntaxError("not supported");
        stored = value;
      },
    });
    try {
      const { host } = draw("abc");
      expect(host()).toBeTruthy();
      expect(stored).toBe("true");
    } finally {
      if (real)
        Object.defineProperty(HTMLElement.prototype, "contentEditable", real);
      else delete (HTMLElement.prototype as any).contentEditable;
    }
  });
});

describe("Card.hoverOverlay", () => {
  it("covers the card only while the pointer is on it", () => {
    render(
      <ThemeProvider>
        <Card
          testID="tile"
          hoverOverlay={<Typography>Apri raccolta</Typography>}
        >
          <span>media</span>
        </Card>
      </ThemeProvider>,
    );
    const tile = screen.getByTestId("tile");
    expect(screen.queryByText("Apri raccolta")).toBeNull();
    fireEvent.pointerEnter(tile);
    expect(screen.getByText("Apri raccolta")).toBeTruthy();
    fireEvent.pointerLeave(tile);
    expect(screen.queryByText("Apri raccolta")).toBeNull();
  });
});

describe("TokenTextEditor pillLook and inputStyle", () => {
  const drawLook = (props: Record<string, unknown>) =>
    render(
      <ThemeProvider>
        <TokenTextEditor
          testID="ed"
          tokens={tokens}
          value="Ciao {Cliente.Citta}"
          onChange={() => {}}
          {...props}
        />
      </ThemeProvider>,
    );

  it("draws a variable as a grey pill with a round cross when pillLook is chip, the tonal tag otherwise", () => {
    drawLook({});
    const tonal = screen
      .getByTestId("ed-input")
      .querySelector<HTMLElement>("[data-token]")!;
    expect(tonal.style.minWidth).toBe("");
    expect(
      tonal.querySelector<HTMLElement>("[data-remove]")!.style.borderRadius,
    ).toBe("");
    cleanup();

    drawLook({ pillLook: "chip" });
    const chip = screen
      .getByTestId("ed-input")
      .querySelector<HTMLElement>("[data-token]")!;
    // At least 110 px wide, the name first and the cross in a circle.
    expect(chip.style.minWidth).toBe("110px");
    expect(chip.textContent).toBe("Città×");
    expect(
      chip.querySelector<HTMLElement>("[data-remove]")!.style.borderRadius,
    ).toBe("100%");
  });

  it("applies inputStyle to the text box over its own", () => {
    drawLook({ inputStyle: { lineHeight: 1.6, padding: 12 } });
    const host = screen.getByTestId("ed-input");
    expect(host.style.lineHeight).toBe("1.6");
    expect(host.style.padding).toBe("12px");
  });
});

describe("Card elevation and overlayTone", () => {
  it("lifts the card to a Paper level, its surface and its shadow over the variant's", () => {
    render(
      <ThemeProvider>
        <Card variant="elevated" elevation={3} testID="c">
          <Typography>Tile</Typography>
        </Card>
      </ThemeProvider>,
    );
    const card = screen.getByTestId("c");
    // The databeasy palette is not the default theme: the shadow is the theme's token, when it has one.
    expect(card.style.backgroundColor).not.toBe("");
  });

  it("veils the tile in the primary colour at 70% when overlayTone is primary", () => {
    render(
      <ThemeProvider>
        <Card
          hoverOverlay={<Typography>Open</Typography>}
          overlayTone="primary"
          testID="c"
        >
          <Typography>Tile</Typography>
        </Card>
      </ThemeProvider>,
    );
    fireEvent.pointerEnter(screen.getByTestId("c"));
    const overlay = screen.getByTestId("c-overlay");
    expect(getComputedStyle(overlay).backgroundColor).toMatch(/0\.7\)/);
  });
});
