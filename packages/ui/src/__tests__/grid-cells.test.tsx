import React from "react";
import { StyleSheet } from "react-native";
import { render } from "@testing-library/react-native";
import { ThemeProvider } from "..";
import { GridCells } from "../components/internal/GridCells";

describe("GridCells", () => {
  it("draws its cells and its landing in place, out of the flow", async () => {
    const { getByTestId } = await render(
      <ThemeProvider>
        <GridCells
          columns={4}
          rows={2}
          gap={16}
          rowHeight={48}
          taken={[]}
          landing={{ x: 1, y: 0, w: 2, h: 1 }}
        />
      </ThemeProvider>,
    );
    const style = (id: string) =>
      StyleSheet.flatten(getByTestId(id).props.style);
    expect(style("grid-cell-0-0").position).toBe("absolute");
    expect(style("grid-landing").position).toBe("absolute");
    expect(style("grid-cell-3-1").top).toBe(64);
  });
});
