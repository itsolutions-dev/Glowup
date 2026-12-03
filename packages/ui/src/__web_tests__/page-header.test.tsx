import React from "react";
import { render, screen } from "@testing-library/react";
import { Text } from "react-native";
import { PageHeader, ThemeProvider } from "..";

// What only the browser shows: a long unbroken title is cut with an ellipsis
// instead of running past the edge, and the row wraps the actions below it.
it("ellipsizes a long title and lets the actions wrap below it", () => {
  render(
    <ThemeProvider>
      <PageHeader
        title="mario.rossi.fornitore.principale@example.com"
        actions={<Text>Modifica</Text>}
      />
    </ThemeProvider>,
  );
  const title = screen.getByRole("heading");
  const cs = getComputedStyle(title);
  expect(cs.whiteSpace).toBe("nowrap");
  expect(cs.overflowX).toBe("hidden");
  expect(cs.textOverflow).toBe("ellipsis");
  expect(cs.flexShrink).toBe("1");
  expect(cs.minWidth).toBe("0px");

  let row = title.parentElement;
  while (row && !row.contains(screen.getByText("Modifica"))) {
    row = row.parentElement;
  }
  expect(getComputedStyle(row!).flexWrap).toBe("wrap");
});
