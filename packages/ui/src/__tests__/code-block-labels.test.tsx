import React from "react";
import { fireEvent, render } from "@testing-library/react-native";
import { CodeBlock, ThemeProvider } from "..";

describe("CodeBlock copy button", () => {
  it("takes its names from copyLabel and copiedLabel", async () => {
    const { getByRole, findByRole } = await render(
      <ThemeProvider>
        <CodeBlock
          code="const a = 1;"
          copy={async () => {}}
          copyLabel="Copia il codice"
          copiedLabel="Copiato"
        />
      </ThemeProvider>,
    );
    await fireEvent.press(getByRole("button", { name: "Copia il codice" }));
    expect(await findByRole("button", { name: "Copiato" })).toBeTruthy();
  });
});
