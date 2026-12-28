import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { readableColor } from "polished";
import { act, fireEvent, render, screen } from "@testing-library/react-native";
import {
  ActivityFeed,
  KanbanBoard,
  PortalHost,
  RecordCompare,
  RepeatableRows,
  StateMatrix,
  ThemeProvider,
  TreeGrid,
  useTheme,
} from "..";

const draw = (ui: React.ReactElement) =>
  render(
    <ThemeProvider>
      <PortalHost>{ui}</PortalHost>
    </ThemeProvider>,
  );

describe("KanbanBoard", () => {
  // The test renderer cannot measure: each view's window rect comes from its testID.
  const RECTS: Record<string, [number, number, number, number]> = {
    "k-column-open-cards": [0, 0, 300, 100],
    "k-column-open-card-x1": [0, 0, 300, 40],
    "k-column-open-card-x2": [0, 48, 300, 40],
    "k-column-won-cards": [400, 0, 300, 100],
    "k-column-won-card-y1": [400, 0, 300, 40],
  };
  beforeEach(() => {
    jest.useFakeTimers();
    for (const component of [View, ScrollView]) {
      jest
        .spyOn(component.prototype as any, "measureInWindow")
        .mockImplementation(function (this: any, cb: any) {
          cb(...(RECTS[this.props?.testID] ?? [0, 0, 0, 0]));
        });
    }
  });
  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  const at = (x: number, y: number) => ({
    nativeEvent: { pageX: x, pageY: y },
  });

  it("files the cards under their column, counts them in the head, and reports where a dropped card lands", async () => {
    const items = [
      { id: "x1", stage: "open" },
      { id: "x2", stage: "open" },
      { id: "y1", stage: "won" },
    ];
    const onMove = jest.fn();
    await draw(
      <KanbanBoard
        testID="k"
        columns={[
          { key: "open", title: "Open", caption: "20%" },
          { key: "won", title: "Won" },
        ]}
        items={items}
        columnOf={(item) => item.stage}
        itemKey={(item) => item.id}
        renderCard={(item) => <Text>{`card ${item.id}`}</Text>}
        onMove={onMove}
      />,
    );
    expect(screen.getByTestId("k-column-open-count")).toHaveTextContent("2");
    expect(screen.getByTestId("k-column-won-count")).toHaveTextContent("1");
    expect(screen.getByText("20%")).toBeTruthy();

    const card = screen.getByTestId("k-column-open-card-x1");
    card.props.onStartShouldSetResponderCapture(at(20, 20));
    await fireEvent(card, "responderGrant", at(20, 20));
    await act(async () => {
      jest.advanceTimersByTime(250);
    });
    await fireEvent(card, "responderMove", at(450, 60));
    await fireEvent(card, "responderRelease", at(450, 60));
    expect(onMove).toHaveBeenCalledTimes(1);
    expect(onMove).toHaveBeenCalledWith(items[0], "won", 1);
  });

  it("fills a solid head with the column colour, its text readable on it and the count in the colour", async () => {
    await draw(
      <KanbanBoard
        testID="s"
        headVariant="solid"
        columns={[
          { key: "light", title: "Light", color: "#FFD6A5" },
          { key: "dark", title: "Dark", color: "#1E3A8A" },
        ]}
        items={[{ id: "a", stage: "light" }]}
        columnOf={(item) => item.stage}
        itemKey={(item) => item.id}
        renderCard={(item) => <Text>{`card ${item.id}`}</Text>}
        onMove={jest.fn()}
      />,
    );
    const fill = (id: string) =>
      StyleSheet.flatten(screen.getByTestId(id).props.style).backgroundColor;
    const ink = (name: string) =>
      StyleSheet.flatten(screen.getByText(name).props.style).color;
    expect(fill("s-column-light-head")).toBe("#FFD6A5");
    expect(fill("s-column-dark-head")).toBe("#1E3A8A");
    expect(ink("Light")).toBe(readableColor("#FFD6A5"));
    expect(ink("Dark")).toBe(readableColor("#1E3A8A"));
    expect(ink("1")).toBe("#FFD6A5");
    expect(ink("0")).toBe("#1E3A8A");
  });

  it("sets the head in an inset frame, as a pill of its own", async () => {
    let shape = { extraLarge: 0 };
    let spacing = { xs: 0 };
    const Probe = () => {
      const { theme } = useTheme();
      shape = theme.shape;
      spacing = theme.spacing;
      return null;
    };
    await draw(
      <>
        <Probe />
        <KanbanBoard
          testID="f"
          columns={[{ key: "open", title: "Open", color: "#3B82F6" }]}
          items={[]}
          columnOf={() => "open"}
          renderCard={() => null}
          onMove={jest.fn()}
        />
      </>,
    );
    const head = screen.getByTestId("f-column-open-head");
    expect(StyleSheet.flatten(head.props.style).borderRadius).toBe(
      shape.extraLarge,
    );
    // The frame around it carries the margin and no fill: the column's own edge is not the head's.
    const frame = StyleSheet.flatten(head.parent!.props.style);
    expect(frame.padding).toBe(spacing.xs);
    expect(frame.backgroundColor).toBeUndefined();
  });

  it("draws a figure's emphasis in the primary colour, the others quieter", async () => {
    let primary = "";
    const Probe = () => {
      primary = useTheme().theme.colors.primary;
      return null;
    };
    await draw(
      <>
        <Probe />
        <KanbanBoard
          testID="t"
          columns={[
            {
              key: "open",
              title: "Open",
              figures: [
                { label: "Value", value: "10", emphasis: true },
                { label: "Weighted", value: "4" },
              ],
            },
          ]}
          items={[]}
          columnOf={() => "open"}
          renderCard={() => null}
          onMove={jest.fn()}
        />
      </>,
    );
    const ink = (name: string) =>
      StyleSheet.flatten(screen.getByText(name).props.style).color;
    expect(ink("10")).toBe(primary);
    expect(ink("4")).not.toBe(primary);
  });

  it("draws a column's `empty` while it has no cards", async () => {
    await draw(
      <KanbanBoard
        testID="e"
        headVariant="solid"
        columns={[
          {
            key: "open",
            title: "Open",
            color: "#3B82F6",
            empty: <Text>nothing here</Text>,
          },
          { key: "won", title: "Won", empty: <Text>won nothing</Text> },
        ]}
        items={[{ id: "x1", stage: "open" }]}
        columnOf={(item) => item.stage}
        itemKey={(item) => item.id}
        renderCard={(item) => <Text>{`card ${item.id}`}</Text>}
        onMove={jest.fn()}
      />,
    );
    expect(screen.queryByText("nothing here")).toBeNull();
    expect(screen.getByText("won nothing")).toBeTruthy();
    expect(screen.getByText("card x1")).toBeTruthy();
  });
});

describe("TreeGrid", () => {
  type Node = { id: string; name: string; total: string; kids?: Node[] };
  const tree: Node[] = [
    {
      id: "co",
      name: "Company",
      total: "100",
      kids: [{ id: "br", name: "Branch", total: "60" }],
    },
  ];
  const columns = [
    { id: "name", label: "Scope", flex: 2 },
    { id: "total", label: "Total", align: "right" as const },
  ];
  const grid = (expanded: string[], extra = {}) => (
    <TreeGrid
      testID="t"
      rows={tree}
      columns={columns}
      getChildren={(row: Node) => row.kids}
      expanded={expanded}
      onExpandedChange={onExpandedChange}
      {...extra}
    />
  );
  const onExpandedChange = jest.fn();

  it("draws the children of the unfolded rows only, and the chevron reports the keys it toggles", async () => {
    const folded = await draw(grid([]));
    expect(screen.getByText("Company")).toBeTruthy();
    expect(screen.queryByText("Branch")).toBeNull();
    await fireEvent.press(screen.getByTestId("t-toggle-co"));
    expect(onExpandedChange).toHaveBeenLastCalledWith(["co"]);
    await folded.unmount();

    const onSelectCell = jest.fn();
    await draw(grid(["co"], { onSelectCell }));
    expect(screen.getByText("Branch")).toBeTruthy();
    expect(screen.queryByTestId("t-toggle-br")).toBeNull();
    await fireEvent.press(screen.getByTestId("t-cell-br-total"));
    expect(onSelectCell).toHaveBeenCalledWith({ row: "br", column: "total" });
    await fireEvent.press(screen.getByTestId("t-toggle-co"));
    expect(onExpandedChange).toHaveBeenLastCalledWith([]);
  });
});

describe("ActivityFeed", () => {
  const BODY = "A long note that the feed cuts after two lines.";
  const items = [
    {
      icon: "phone" as const,
      color: "primary",
      title: "Call",
      when: "11/08",
      who: "Neri",
      body: BODY,
      because: "Follows the quote",
      move: { from: "Qualified", to: "Analysis" },
    },
    {
      icon: "email" as const,
      color: "primary",
      title: "Email",
      when: "04/08",
      who: "Neri",
      depth: 1,
    },
  ];

  it("cuts the body to two lines, and shows the chain (elbows, why) only as a tree", async () => {
    const flat = await draw(<ActivityFeed testID="f" items={items} />);
    expect(screen.getByText(BODY).props.numberOfLines).toBe(2);
    expect(screen.getByText("Qualified → Analysis")).toBeTruthy();
    expect(screen.queryByText("Follows the quote")).toBeNull();
    const flatDepth = screen.getByTestId("f-item-1").children.length;
    await flat.unmount();

    await draw(<ActivityFeed testID="f" items={items} tree />);
    expect(screen.getByText("Follows the quote")).toBeTruthy();
    // The nested item gains a rail before its disc.
    expect(screen.getByTestId("f-item-1").children.length).toBe(flatDepth + 1);
  });
});

describe("ActivityFeed chips", () => {
  // The fill of the chip around a label: the nearest ancestor that has one.
  const fill = (label: string) => {
    let node: any = screen.getByText(label);
    while (node) {
      const color = StyleSheet.flatten(node.props.style)?.backgroundColor;
      if (color && color !== "transparent") return color;
      node = node.parent;
    }
    return undefined;
  };

  it("tints a meta or outcome chip given as {label, tone}, and keeps a plain string neutral", async () => {
    const base = {
      icon: "phone" as const,
      color: "primary",
      when: "w",
      who: "x",
    };
    await draw(
      <ActivityFeed
        items={[
          {
            ...base,
            title: "One",
            meta: "plain meta",
            outcome: "plain outcome",
          },
          {
            ...base,
            title: "Two",
            meta: { label: "toned meta", tone: "primary" },
            outcome: { label: "toned outcome", tone: "warning" },
          },
        ]}
      />,
    );
    expect(fill("plain meta")).toBeTruthy();
    expect(fill("toned meta")).not.toBe(fill("plain meta"));
    expect(fill("toned outcome")).not.toBe(fill("plain outcome"));
    expect(fill("toned outcome")).not.toBe(fill("toned meta"));
  });
});

describe("ActivityFeed opt-ins", () => {
  const item = {
    icon: "phone" as const,
    color: "primary",
    title: "Call",
    subject: "About the quote",
    body: "A note",
    meta: "7m",
    outcome: "Done",
    when: "w",
    who: "x",
    because: "Follows the quote",
  };
  const fontSize = (text: string) =>
    StyleSheet.flatten(screen.getByText(text).props.style).fontSize;
  const fillOf = (label: string) => {
    let node: any = screen.getByText(label);
    while (node) {
      const color = StyleSheet.flatten(node.props.style)?.backgroundColor;
      if (color && color !== "transparent") return color;
      node = node.parent;
    }
    return undefined;
  };

  it("draws the subject and the text one step smaller when compact, and as before otherwise", async () => {
    const regular = await draw(<ActivityFeed items={[item]} />);
    const body = fontSize("A note");
    expect(fontSize("About the quote")).toBe(body);
    await regular.unmount();
    await draw(<ActivityFeed items={[item]} density="compact" />);
    expect(fontSize("A note")).toBeLessThan(body);
    expect(fontSize("About the quote")).toBeLessThan(body);
  });

  it("makes the outcome chip a 16 px tag when compact, 24 px otherwise", async () => {
    const height = (label: string) => {
      let node: any = screen.getByText(label);
      while (node) {
        const h = StyleSheet.flatten(node.props.style)?.height;
        if (h && h !== "100%") return h;
        node = node.parent;
      }
      return undefined;
    };
    const regular = await draw(<ActivityFeed items={[item]} />);
    expect(height("Done")).toBe(24);
    await regular.unmount();
    await draw(<ActivityFeed items={[item]} density="compact" />);
    expect(height("Done")).toBe(16);
  });

  it("tones the text chips and the «because» chip with chipTone, leaving {label, tone} chips alone", async () => {
    const toned = {
      ...item,
      title: "Two",
      because: undefined,
      meta: "9m",
      outcome: { label: "Waiting", tone: "warning" as const },
    };
    const plain = await draw(<ActivityFeed tree items={[item, toned]} />);
    const before = [
      fillOf("Done"),
      fillOf("Waiting"),
      fillOf("Follows the quote"),
    ];
    await plain.unmount();
    await draw(<ActivityFeed tree items={[item, toned]} chipTone="neutral" />);
    expect(fillOf("Done")).not.toBe(before[0]);
    expect(fillOf("Follows the quote")).not.toBe(before[2]);
    expect(fillOf("Waiting")).toBe(before[1]);
    expect(fillOf("Done")).toBe(fillOf("7m"));
  });

  it("cancels the chips' vertical margin and draws their labels regular when compact", async () => {
    const chip = (label: string) => {
      let node: any = screen.getByText(label);
      while (node) {
        const style = StyleSheet.flatten(node.props.style);
        if (style?.height === 16 || style?.height === 24) return style;
        node = node.parent;
      }
      return undefined;
    };
    const regular = await draw(<ActivityFeed items={[item]} />);
    expect(chip("Done")?.marginTop).toBe(4);
    await regular.unmount();
    await draw(<ActivityFeed items={[item]} density="compact" />);
    expect(chip("Done")).toMatchObject({ marginTop: 0, marginBottom: 0 });
    expect(chip("Done")?.marginLeft).toBe(4);
    expect(
      StyleSheet.flatten(screen.getByText("Done").props.style),
    ).toMatchObject({ fontSize: 12, fontWeight: "400" });
  });

  it("pads each row by gutter, not the feed, so the dividers run edge to edge", async () => {
    await draw(<ActivityFeed testID="f" items={[item]} gutter={16} />);
    expect(
      StyleSheet.flatten(screen.getByTestId("f-item-0").props.style),
    ).toMatchObject({ paddingHorizontal: 16, borderBottomWidth: 1 });
    expect(
      StyleSheet.flatten(screen.getByTestId("f").props.style)
        ?.paddingHorizontal,
    ).toBeUndefined();
  });
});

describe("StateMatrix", () => {
  const states = [
    { key: "yes", color: "success", icon: "check" as const, label: "Allowed" },
    { key: "no", color: "error", icon: "minus" as const, label: "Denied" },
  ];
  const rows = [
    {
      key: "g1",
      label: "Activities",
      children: [{ key: "r1", label: "activities.view" }],
    },
  ];
  const columns = [
    { key: "op", label: "Operator" },
    { key: "ad", label: "Admin" },
  ];

  it("names each cell by its state, presses only the unlocked ones, and folds a group", async () => {
    const onCell = jest.fn();
    await draw(
      <StateMatrix
        testID="m"
        rows={rows}
        columns={columns}
        states={states}
        value={(_row, column) => (column === "op" ? "yes" : "no")}
        locked={(_row, column) => column === "ad"}
        lockedLabel="Always"
        onCell={onCell}
        legend="bottom"
      />,
    );
    const open = screen.getByLabelText("activities.view, Operator: Allowed");
    await fireEvent.press(open);
    expect(onCell).toHaveBeenCalledWith("r1", "op");

    // A locked cell is not a control and says so instead of its state.
    const locked = screen.getByLabelText("activities.view, Admin: Always");
    await fireEvent.press(locked);
    expect(onCell).toHaveBeenCalledTimes(1);
    expect(screen.getByText("Denied")).toBeTruthy();

    await fireEvent.press(screen.getByTestId("m-group-g1"));
    expect(screen.queryByText("activities.view")).toBeNull();
  });
});

describe("RecordCompare", () => {
  const a = { name: "Cantina Bianchi", phone: "", city: "Reggio" };
  const b = { name: "Cantina Bianchi", phone: "0522 65 41 12", city: "Parma" };
  const fields = [
    { key: "name", label: "Name" },
    { key: "phone", label: "Phone" },
    { key: "city", label: "City" },
  ];

  it("lists the fields that differ with «empty» for a missing value, picks a side, and folds the identical ones", async () => {
    const onPick = jest.fn();
    const onShow = jest.fn();
    const view = await draw(
      <RecordCompare
        testID="c"
        a={a}
        b={b}
        fields={fields}
        side={() => "a"}
        onPick={onPick}
        showIdentical={false}
        onShowIdenticalChange={onShow}
        identicalLabel="1 identical"
        emptyLabel="empty"
      />,
    );
    expect(screen.getByText("empty")).toBeTruthy();
    expect(screen.queryByText("Name")).toBeNull();
    await fireEvent.press(screen.getByTestId("c-phone-b"));
    expect(onPick).toHaveBeenCalledWith("phone", "b");
    await fireEvent.press(screen.getByTestId("c-fold"));
    expect(onShow).toHaveBeenCalledWith(true);
    await view.unmount();

    await draw(
      <RecordCompare
        testID="c"
        a={a}
        b={b}
        fields={fields}
        side={() => "a"}
        onPick={onPick}
        showIdentical
        emptyLabel="empty"
      />,
    );
    expect(screen.getByTestId("c-identical-name")).toBeTruthy();
    expect(screen.queryByTestId("c-fold")).toBeNull();
  });
});

describe("RepeatableRows", () => {
  it("draws a row per entry, adds with the button and removes by index", async () => {
    const onAdd = jest.fn();
    const onRemove = jest.fn();
    await draw(
      <RepeatableRows
        testID="r"
        rows={["lo", "hi"]}
        renderRow={(row) => <Text>{row}</Text>}
        onAdd={onAdd}
        onRemove={onRemove}
        addLabel="Add band"
        removeLabel="Remove band"
      />,
    );
    expect(screen.getByText("lo")).toBeTruthy();
    await fireEvent.press(screen.getByText("Add band"));
    expect(onAdd).toHaveBeenCalledTimes(1);
    await fireEvent.press(screen.getByTestId("r-remove-1"));
    expect(onRemove).toHaveBeenCalledWith(1);
  });
});

describe("TreeGrid look", () => {
  type Node = { id: string; name: string; kids?: Node[] };
  const rows: Node[] = [
    { id: "co", name: "Company", kids: [{ id: "br", name: "Branch" }] },
  ];
  const flat = (style: unknown) =>
    Object.assign(
      {},
      ...([] as object[]).concat((style ?? {}) as object).flat(3),
    );

  it("styles a row from the row and its depth, and leaves the grid unstyled without a rowStyle", async () => {
    await draw(
      <TreeGrid
        testID="t"
        rows={rows}
        columns={[{ id: "name", label: "Scope" }]}
        getChildren={(row: Node) => row.kids}
        expanded={["co"]}
        onExpandedChange={() => {}}
        rowStyle={(_row: Node, depth: number) =>
          depth === 0 ? { backgroundColor: "#123456" } : undefined
        }
        variant="plain"
        compactHeader
      />,
    );
    const root = screen.getByText("Company");
    const tinted = (node: ReturnType<typeof screen.getByText>) => {
      let at: typeof node | null = node;
      while (at) {
        if (flat(at.props.style).backgroundColor === "#123456") return true;
        at = at.parent as typeof node | null;
      }
      return false;
    };
    expect(tinted(root)).toBe(true);
    expect(tinted(screen.getByText("Branch"))).toBe(false);
  });

  it("draws a chevron on a leaf only when asked, and keeps it out of the toggles", async () => {
    const wide = (id: string) =>
      draw(
        <TreeGrid
          testID="t"
          rows={rows}
          columns={[{ id: "name", label: "Scope" }]}
          getChildren={(row: Node) => row.kids}
          expanded={["co"]}
          onExpandedChange={() => {}}
          {...(id ? { chevronOnLeaves: id === "on" } : {})}
        />,
      );
    const off = await wide("off");
    expect(screen.queryByTestId("t-leaf-br")).toBeNull();
    await off.unmount();
    await wide("on");
    expect(screen.getByTestId("t-leaf-br").children.length).toBe(1);
    // a leaf is not a button: only the root has a toggle
    expect(screen.queryByTestId("t-toggle-br")).toBeNull();
    expect(screen.getByTestId("t-toggle-co")).toBeTruthy();
  });

  it("leaves the cells of a column with selectable false as plain content: no button, no press", async () => {
    const onSelectCell = jest.fn();
    await draw(
      <TreeGrid
        testID="t"
        rows={rows}
        columns={[
          { id: "name", label: "Scope" },
          { id: "id", label: "Id" },
          {
            id: "name2",
            label: "Sum",
            selectable: false,
            renderCell: () => "Sum cell",
          },
        ]}
        getChildren={(row: Node) => row.kids}
        expanded={[]}
        onExpandedChange={() => {}}
        onSelectCell={onSelectCell}
      />,
    );
    // the other column still selects
    expect(screen.getByTestId("t-cell-co-id")).toBeTruthy();
    expect(screen.queryByTestId("t-cell-co-name2")).toBeNull();
    // one button for the cell that selects, one for the chevron of the root: none for the opted-out one
    expect(screen.getAllByRole("button")).toHaveLength(2);
    await fireEvent.press(screen.getByTestId("t-cell-co-id"));
    expect(onSelectCell).toHaveBeenCalledTimes(1);
    expect(onSelectCell).toHaveBeenCalledWith({ row: "co", column: "id" });
    // pressing the opted-out cell's content selects nothing, and nothing around it is a button or a tab stop
    await fireEvent.press(screen.getByText("Sum cell"));
    expect(onSelectCell).toHaveBeenCalledTimes(1);
    const chain = (node: ReturnType<typeof screen.getByText>) => {
      const out: (typeof node)[] = [];
      for (let at: typeof node | null = node; at; at = at.parent) out.push(at);
      return out;
    };
    const stops = (node: ReturnType<typeof screen.getByText>) =>
      chain(node).filter(
        (n) =>
          n.props.accessibilityRole === "button" ||
          n.props.role === "button" ||
          n.props.focusable === true ||
          n.props.onPress,
      );
    expect(stops(screen.getByText("Sum cell"))).toHaveLength(0);
    // the same check finds the button around a figure that does select
    expect(stops(screen.getByTestId("t-cell-co-id")).length).toBeGreaterThan(0);
  });

  it("pads a selectable cell as told, taking back the column's own padding, and leaves it alone without", async () => {
    const cell = async (extra = {}) => {
      const view = await draw(
        <TreeGrid
          testID="t"
          rows={rows}
          columns={[
            { id: "name", label: "Scope", flex: 2 },
            { id: "id", label: "Id", flex: 1 },
          ]}
          getChildren={(row: Node) => row.kids}
          expanded={[]}
          onExpandedChange={() => {}}
          onSelectCell={() => {}}
          {...extra}
        />,
      );
      const style = flat(screen.getByTestId("t-cell-co-id").props.style);
      await view.unmount();
      return style;
    };
    const standard = await cell();
    expect(standard.marginHorizontal).toBeUndefined();
    const tight = await cell({ cellPadding: 4 });
    expect(tight.paddingHorizontal).toBe(4);
    // 4 px short of the column's edge: the column's 12 px of padding, less the 4 px margin
    expect(tight.marginHorizontal).toBe(-8);
    expect(tight.alignSelf).toBe("stretch");
    expect(standard.alignSelf).toBeUndefined();
  });
});
