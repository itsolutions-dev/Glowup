import React from "react";
import { StyleSheet } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { Pagination, ThemeProvider } from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

describe("Pagination", () => {
  it("steps back to the last page when activePage is past the end", async () => {
    const onChange = jest.fn();
    const { getByRole } = await draw(
      <Pagination activePage={9} totalPages={3} onChange={onChange} />,
    );
    await fireEvent.press(getByRole("button", { name: "Previous page" }));
    expect(onChange).toHaveBeenCalledWith(3);
  });

  it("fades a disabled pager once, not twice on the arrows", async () => {
    const { getByRole, getByTestId } = await draw(
      <Pagination
        testID="pager"
        activePage={1}
        totalPages={3}
        onChange={() => {}}
        disabled
      />,
    );
    const opacity = (style: unknown) =>
      StyleSheet.flatten(style as never as object as { opacity?: number })
        .opacity;
    expect(opacity(getByTestId("pager").props.style)).toBe(0.38);
    expect(
      opacity(getByRole("button", { name: "Next page" }).props.style),
    ).toBeUndefined();
  });

  it("takes a style and a testID on its row", async () => {
    const { getByTestId } = await draw(
      <Pagination
        testID="pager"
        style={{ marginTop: 7 }}
        activePage={1}
        totalPages={3}
        onChange={() => {}}
      />,
    );
    expect(StyleSheet.flatten(getByTestId("pager").props.style)).toMatchObject({
      marginTop: 7,
      flexDirection: "row",
    });
  });

  it("takes the page select's two hints from labels", async () => {
    const { getByRole, getByText, getByLabelText } = await draw(
      <Pagination
        activePage={1}
        totalPages={80}
        onChange={() => {}}
        pageSelect
        labels={{
          noPageFound: "Nessuna pagina",
          narrowPages: "Scrivi per filtrare {{pages}} pagine",
        }}
      />,
    );
    await fireEvent.press(getByRole("button", { name: "Select page" }));
    expect(getByText("Scrivi per filtrare 80 pagine")).toBeTruthy();
    await fireEvent.changeText(getByLabelText("Search page"), "99");
    expect(getByText("Nessuna pagina")).toBeTruthy();
  });
});
