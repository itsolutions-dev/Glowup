import React from "react";
import { render } from "@testing-library/react-native";
import { Select, ThemeProvider } from "..";

// A required Select is marked like every other required field: its label followed by "*", with the
// label outside the box and inside it.
it.each(["outside", "inside"] as const)(
  "a required Select's label (%s) ends with *",
  async (labelPlacement) => {
    const view = await render(
      <ThemeProvider>
        <Select
          label="Sesso"
          required
          labelPlacement={labelPlacement}
          options={[{ label: "M", value: "M" }]}
        />
      </ThemeProvider>,
    );
    expect(view.getByText("Sesso *")).toBeTruthy();
  },
);

it("a Select is not marked when not required", async () => {
  const view = await render(
    <ThemeProvider>
      <Select label="Sesso" options={[{ label: "M", value: "M" }]} />
    </ThemeProvider>,
  );
  expect(view.queryByText("Sesso *")).toBeNull();
  expect(view.getByText("Sesso")).toBeTruthy();
});
