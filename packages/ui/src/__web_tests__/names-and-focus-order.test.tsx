import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  Avatar,
  Breadcrumbs,
  Button,
  ButtonGroup,
  Chip,
  Collapse,
  FAB,
  IconButton,
  ListItem,
  NavBar,
  NavigationRail,
  Stat,
  ThemeProvider,
  Typography,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(<ThemeProvider>{ui}</ThemeProvider>);

const nav = {
  items: [
    {
      id: "inbox",
      label: "Inbox",
      icon: "inbox-outline" as const,
      href: "/inbox",
      badgeCount: 3,
    },
  ],
  activeId: "inbox",
};

// A name replaces what is drawn inside the control, the count included.
describe("a count is part of the name", () => {
  it.each<[string, string, React.ReactElement]>([
    ["NavBar", "link", <NavBar key="k" {...nav} />],
    ["NavigationRail", "link", <NavigationRail key="k" {...nav} />],
    [
      "Button",
      "button",
      <Button key="k" badge={3}>
        Inbox
      </Button>,
    ],
    [
      "IconButton",
      "button",
      <IconButton key="k" icon="inbox" accessibilityLabel="Inbox" badge={3} />,
    ],
  ])("of a %s", (_name, role, ui) => {
    draw(ui);
    expect(screen.getByRole(role, { name: "Inbox, 3" })).toBeTruthy();
  });

  it("a Button drawn with a node keeps the node as its name", () => {
    draw(
      <Button badge={3}>
        <Typography>Inbox</Typography>
      </Button>,
    );
    expect(screen.getByRole("button").getAttribute("aria-label")).toBeNull();
  });
});

describe("a decoration in a pressable row", () => {
  it.each<[string, React.ReactElement, () => HTMLElement]>([
    [
      "an Avatar",
      <ListItem
        key="k"
        primaryText="Row"
        icon={<Avatar name="Ada Lovelace" />}
        onClick={() => {}}
      />,
      () => screen.getByText("AL"),
    ],
    [
      "a Chip in the action",
      <ListItem
        key="k"
        primaryText="Row"
        action={<Chip label="Live" />}
        onClick={() => {}}
      />,
      () => screen.getByText("Live"),
    ],
  ])("%s presses the row and is no tab stop", (_name, row, target) => {
    const onClick = jest.fn();
    const { container } = draw(
      React.cloneElement(row as React.ReactElement<{ onClick: () => void }>, {
        onClick,
      }),
    );
    fireEvent.click(target());
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(
      container.querySelectorAll("button, [role=button]").length,
    );
  });
});

describe("a Chip's state", () => {
  it("only a chip that can be selected is a toggle", () => {
    draw(
      <>
        <Chip label="Action" onClick={() => {}} />
        <Chip label="Off" selected={false} onClick={() => {}} />
      </>,
    );
    const pressed = (name: string) =>
      screen.getByRole("button", { name }).getAttribute("aria-pressed");
    expect(pressed("Action")).toBeNull();
    expect(pressed("Off")).toBe("false");
  });
});

it("the current breadcrumb is not a disabled control", () => {
  draw(
    <Breadcrumbs
      items={[
        { id: "h", label: "Home", onPress: () => {} },
        { id: "r", label: "Rossi" },
      ]}
    />,
  );
  const current = screen.getByText("Rossi").closest("[aria-current]");
  expect(current?.getAttribute("aria-current")).toBe("page");
  expect(current?.getAttribute("aria-disabled")).toBeNull();
});

it("an animated FAB says its label once", () => {
  draw(<FAB variant="animated" icon="plus" label="New" onClick={() => {}} />);
  const outside = screen
    .getAllByText("New")
    .filter((el) => !el.closest("button, [role=button]"));
  expect(outside).toHaveLength(1);
  expect(outside[0].closest('[aria-hidden="true"]')).not.toBeNull();
});

it("a closed Collapse that keeps its children takes them out of the tab order", () => {
  const at = (open: boolean) => (
    <ThemeProvider>
      <Collapse open={open} keepMounted duration={0}>
        <Button>Inside</Button>
      </Collapse>
    </ThemeProvider>
  );
  const visibility = () =>
    getComputedStyle(screen.getByText("Inside")).visibility;
  const view = render(at(false));
  expect(visibility()).toBe("hidden");
  view.rerender(at(true));
  expect(visibility()).toBe("visible");
  view.rerender(at(false));
  expect(visibility()).toBe("hidden");
});

it("a Stat's arrow says which way it went", () => {
  draw(<Stat label="Revenue" value="10" delta="12%" trend="down" />);
  expect(screen.getByRole("img", { name: "down" })).toBeTruthy();
});

describe("a pressable Typography", () => {
  it("is a real button, which the browser presses with the keys", () => {
    const onClick = jest.fn();
    draw(<Typography onClick={onClick}>More</Typography>);
    const el = screen.getByRole("button", { name: "More" });
    expect(el.tagName).toBe("BUTTON");
    act(() => el.focus());
    expect(document.activeElement).toBe(el);
    // The key's own click comes from the browser: handled here too, it would
    // press twice.
    fireEvent.keyDown(el, { key: "Enter" });
    expect(onClick).not.toHaveBeenCalled();
    fireEvent.click(el);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("answers Enter with another role", () => {
    const onClick = jest.fn();
    draw(
      <Typography accessibilityRole="link" onClick={onClick}>
        Terms
      </Typography>,
    );
    const el = screen.getByRole("link", { name: "Terms" });
    fireEvent.keyDown(el, { key: "Enter" });
    fireEvent.keyDown(el, { key: " " });
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("keeps a role of its own, and plain text has none", () => {
    draw(
      <>
        <Typography accessibilityRole="link" onClick={() => {}}>
          Terms
        </Typography>
        <Typography>Plain</Typography>
      </>,
    );
    expect(screen.getByRole("link", { name: "Terms" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});

// jsdom's selector engine knows no :focus-visible.
const focusWith = (visible: boolean, el: HTMLElement) => {
  const matches = Element.prototype.matches;
  jest.spyOn(Element.prototype, "matches").mockImplementation(function (
    this: Element,
    selector: string,
  ) {
    return selector === ":focus-visible"
      ? visible
      : matches.call(this, selector);
  });
  act(() => el.focus());
};

describe("the focus tint is for the keyboard only", () => {
  afterEach(() => jest.restoreAllMocks());

  it.each<[string, React.ReactElement, () => HTMLElement]>([
    [
      "FAB",
      <FAB key="k" icon="plus" label="New" onClick={() => {}} />,
      () => screen.getByRole("button"),
    ],
    [
      "ButtonGroup",
      <ButtonGroup
        key="k"
        options={[{ value: "a", label: "A" }]}
        value="b"
        onValueChange={() => {}}
      />,
      () => screen.getByRole("radio"),
    ],
  ])("%s", (_name, ui, find) => {
    draw(ui);
    const el = find();
    const fill = () => getComputedStyle(el).backgroundColor;
    const idle = fill();
    focusWith(false, el);
    expect(fill()).toBe(idle);
    jest.restoreAllMocks();
    act(() => el.blur());
    focusWith(true, el);
    expect(fill()).not.toBe(idle);
  });
});
