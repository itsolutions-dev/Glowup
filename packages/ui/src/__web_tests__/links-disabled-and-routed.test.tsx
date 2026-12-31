import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import {
  Link,
  LinkProvider,
  NavBar,
  NavigationRail,
  ThemeProvider,
  type NavBarItem,
} from "..";

const draw = (ui: React.ReactElement, navigate?: (href: string) => void) =>
  render(
    <ThemeProvider>
      {navigate ? <LinkProvider navigate={navigate}>{ui}</LinkProvider> : ui}
    </ThemeProvider>,
  );

// fireEvent returns false when a handler called preventDefault.
const click = (el: HTMLElement, init: MouseEventInit = {}) =>
  !fireEvent.click(el, { button: 0, ...init });

const items: NavBarItem[] = [
  { id: "home", label: "Home", icon: "home-outline", href: "/" },
  {
    id: "customers",
    label: "Customers",
    icon: "account-outline",
    href: "/customers",
    disabled: true,
  },
];

// The click lands on the icon or the label, which react-native-web leaves
// clickable inside a disabled Pressable: an anchor there is followed.
it.each([
  ["NavBar", <NavBar key="k" items={items} activeId="home" />],
  ["NavigationRail", <NavigationRail key="k" items={items} activeId="home" />],
])("%s: a disabled destination has no address to follow", (_name, bar) => {
  const navigate = jest.fn();
  draw(bar, navigate);
  const item = screen.getByRole("link", { name: "Customers" });
  expect(item.getAttribute("href")).toBeNull();
  expect(item.tagName).not.toBe("A");
  expect(item.getAttribute("aria-disabled")).toBe("true");
  fireEvent.click(screen.getByText("Customers"));
  expect(navigate).not.toHaveBeenCalled();
  expect(screen.getByRole("link", { name: "Home" }).getAttribute("href")).toBe(
    "/",
  );
});

describe("Link under a LinkProvider", () => {
  it("routes a plain click on a relative href, and leaves a modified one", () => {
    const navigate = jest.fn();
    draw(<Link href="/orders">Orders</Link>, navigate);
    const link = screen.getByRole("link", { name: "Orders" });
    expect(link.getAttribute("href")).toBe("/orders");
    expect(click(link, { ctrlKey: true })).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
    expect(click(link)).toBe(true);
    expect(navigate).toHaveBeenCalledWith("/orders");
  });

  it("onPress wins over the router", () => {
    const navigate = jest.fn();
    const onPress = jest.fn();
    draw(
      <Link href="/orders" onPress={onPress}>
        Orders
      </Link>,
      navigate,
    );
    expect(click(screen.getByRole("link", { name: "Orders" }))).toBe(true);
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
  });

  it.each([
    "https://example.com",
    "mailto:a@example.com",
    "//example.com/a",
    "/\\example.com/a",
    "#details",
  ])("leaves %s to the browser", (href) => {
    const navigate = jest.fn();
    draw(<Link href={href}>Go</Link>, navigate);
    expect(click(screen.getByRole("link", { name: "Go" }))).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("still refuses a scheme it does not allow", () => {
    const navigate = jest.fn();
    draw(<Link href="javascript:alert(1)">Bad</Link>, navigate);
    const link = screen.getByRole("link", { name: "Bad" });
    expect(link.getAttribute("href")).toBeNull();
    click(link);
    expect(navigate).not.toHaveBeenCalled();
  });

  it("without a provider the browser follows the href", () => {
    draw(<Link href="/orders">Orders</Link>);
    expect(click(screen.getByRole("link", { name: "Orders" }))).toBe(false);
  });
});
