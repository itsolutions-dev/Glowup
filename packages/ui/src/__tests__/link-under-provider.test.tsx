import React from "react";
import { Linking } from "react-native";
import { fireEvent, render } from "@testing-library/react-native";
import { Link, LinkProvider, ThemeProvider } from "..";

const press = async (props: { href: string; onPress?: () => void }) => {
  const navigate = jest.fn();
  const openURL = jest.spyOn(Linking, "openURL").mockResolvedValue(true);
  const view = await render(
    <ThemeProvider>
      <LinkProvider navigate={navigate}>
        <Link {...props}>Go</Link>
      </LinkProvider>
    </ThemeProvider>,
  );
  await fireEvent.press(view.getByRole("link"));
  return { navigate, openURL };
};

// react-native mocks openURL already: restoring it would keep its calls.
afterEach(() => jest.clearAllMocks());

// Linking.openURL("/orders") is refused by the system, and the press did
// nothing at all.
it("a relative href goes to the app's router", async () => {
  const { navigate, openURL } = await press({ href: "/orders" });
  expect(navigate).toHaveBeenCalledWith("/orders");
  expect(openURL).not.toHaveBeenCalled();
});

it("a web address still opens outside", async () => {
  const { navigate, openURL } = await press({ href: "https://example.com" });
  expect(navigate).not.toHaveBeenCalled();
  expect(openURL).toHaveBeenCalledWith("https://example.com");
});

it("onPress wins over both", async () => {
  const onPress = jest.fn();
  const { navigate, openURL } = await press({ href: "/orders", onPress });
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(navigate).not.toHaveBeenCalled();
  expect(openURL).not.toHaveBeenCalled();
});
