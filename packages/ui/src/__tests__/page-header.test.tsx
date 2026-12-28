import React, { useEffect } from "react";
import { StyleSheet, Text } from "react-native";
import { fireEvent, render, within } from "@testing-library/react-native";
import { Page, PageHeader, ThemeProvider, useTheme, type Theme } from "..";

let theme: Theme;
const Probe = () => {
  const current = useTheme().theme;
  useEffect(() => {
    theme = current;
  }, [current]);
  return null;
};

const draw = (ui: React.ReactElement) =>
  render(
    <ThemeProvider>
      <Probe />
      {ui}
    </ThemeProvider>,
  );

const style = (element: { props: { style?: unknown } }) =>
  StyleSheet.flatten(element.props.style as never) as Record<string, unknown>;

/** `node` and its ancestors, nearest first. */
const lineage = (node: any) => {
  const chain = [];
  for (let n = node; n; n = n.parent) chain.push(n);
  return chain;
};

/**
 * The nearest view holding both nodes, and the index among its children of the
 * branch each one is in.
 */
const commonParent = (a: any, b: any) => {
  const ofB = lineage(b);
  const ofA = lineage(a);
  const at = ofA.findIndex((n) => ofB.includes(n));
  const parent = ofA[at];
  const branch = (chain: any[]) =>
    parent.children.indexOf(chain[chain.indexOf(parent) - 1]);
  return { parent, a: branch(ofA), b: branch(ofB) };
};

describe("PageHeader", () => {
  it("draws no heading without a title", async () => {
    const { queryByTestId, queryByRole, getByText } = await draw(
      <PageHeader overline="Cliente" actions={<Text>Azione</Text>} />,
    );
    expect(queryByTestId("page-title")).toBeNull();
    expect(queryByRole("header")).toBeNull();
    expect(getByText("Cliente")).toBeTruthy();
    expect(getByText("Azione")).toBeTruthy();
  });

  it("draws the title as headlineSmall in primary", async () => {
    const { getByTestId } = await draw(<PageHeader title="Clienti" />);
    const title = getByTestId("page-title");
    expect(title).toHaveTextContent("Clienti");
    expect(style(title)).toMatchObject({
      fontSize: theme.typography.headlineSmall.fontSize,
      color: theme.colors.primary,
    });
  });

  it("draws an onSurface title at 20/28 and a chevron back control when asked, and the default otherwise", async () => {
    const plain = await draw(<PageHeader title="Clienti" onBack={() => {}} />);
    expect(style(plain.getByTestId("page-title"))).toMatchObject({
      fontSize: theme.typography.headlineSmall.fontSize,
      color: theme.colors.primary,
    });
    const arrow = JSON.stringify(plain.toJSON());
    await plain.unmount();
    const asked = await draw(
      <PageHeader
        title="Clienti"
        titleColor="onSurface"
        titleSize="compact"
        backIcon="chevron-left"
        onBack={() => {}}
      />,
    );
    expect(style(asked.getByTestId("page-title"))).toMatchObject({
      fontSize: 20,
      lineHeight: 28,
      color: theme.colors.onSurface,
    });
    expect(JSON.stringify(asked.toJSON())).not.toBe(arrow);
  });

  it("draws the overline as labelMedium in onSurfaceVariant", async () => {
    const { getByText } = await draw(
      <PageHeader title="Mario Rossi" overline="Cliente" />,
    );
    expect(style(getByText("Cliente"))).toMatchObject({
      fontSize: theme.typography.labelMedium.fontSize,
      color: theme.colors.onSurfaceVariant,
    });
  });

  it("calls onBack once per press, under the back label", async () => {
    const onBack = jest.fn();
    const { getByLabelText } = await draw(
      <PageHeader title="Pratica" onBack={onBack} backLabel="Indietro" />,
    );
    fireEvent.press(getByLabelText("Indietro"));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it("names the back button Back by default", async () => {
    const { getByLabelText } = await draw(
      <PageHeader title="Pratica" onBack={() => {}} />,
    );
    expect(getByLabelText("Back")).toBeTruthy();
  });

  it("draws no back button without onBack", async () => {
    const { queryByLabelText, queryByRole } = await draw(
      <PageHeader title="Pratica" />,
    );
    expect(queryByLabelText("Back")).toBeNull();
    expect(queryByRole("button")).toBeNull();
  });

  it("puts the back button before the title", async () => {
    const { getByLabelText, getByTestId } = await draw(
      <PageHeader title="Pratica" onBack={() => {}} />,
    );
    const { parent, a, b } = commonParent(
      getByLabelText("Back"),
      getByTestId("page-title"),
    );
    expect(style(parent).flexDirection).toBe("row");
    expect(a).toBeLessThan(b);
  });

  it("draws the status beside the title and the actions after it", async () => {
    const { getByTestId, getByText } = await draw(
      <PageHeader
        title="Pratica"
        status={<Text>Aperta</Text>}
        actions={<Text>Modifica</Text>}
      />,
    );
    const title = getByTestId("page-title");
    const status = commonParent(title, getByText("Aperta"));
    expect(style(status.parent).flexDirection).toBe("row");
    expect(status.a).toBeLessThan(status.b);
    const actions = commonParent(title, getByText("Modifica"));
    expect(style(actions.parent).flexDirection).toBe("row");
    expect(actions.a).toBeLessThan(actions.b);
  });

  it("marks the title as the page's header", async () => {
    const { getByTestId } = await draw(<PageHeader title="Clienti" />);
    expect(getByTestId("page-title").props.accessibilityRole).toBe("header");
  });

  it("lets the actions wrap below the title on a narrow width", async () => {
    const { getByTestId, getByText } = await draw(
      <PageHeader
        title="Pratica"
        onBack={() => {}}
        actions={
          <>
            <Text>Chiama</Text>
            <Text>Modifica</Text>
            <Text>Elimina</Text>
          </>
        }
      />,
    );
    const title = getByTestId("page-title");
    const row = commonParent(title, getByText("Chiama"));
    expect(style(row.parent)).toMatchObject({
      flexDirection: "row",
      flexWrap: "wrap",
    });
    // The title's side keeps its natural width until it no longer fits, then
    // gives way on its own line instead of being crushed by the actions.
    const lead = row.parent.children[row.a];
    expect(style(lead)).toMatchObject({
      flexGrow: 1,
      flexShrink: 1,
      flexBasis: "auto",
      minWidth: 0,
    });
    // The actions wrap among themselves and stay at the end of their line.
    const actions = commonParent(getByText("Chiama"), getByText("Elimina"));
    expect(style(actions.parent)).toMatchObject({
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "flex-end",
      flexGrow: 1,
    });
  });

  it("keeps a long title on one line, ellipsized, giving way to its row", async () => {
    const { getByTestId } = await draw(
      <PageHeader title="mario.rossi.fornitore.principale@example.com" />,
    );
    const title = getByTestId("page-title");
    expect(title.props.numberOfLines).toBe(1);
    expect(style(title)).toMatchObject({ flexShrink: 1, minWidth: 0 });
  });

  it("draws the toolbar on a row below the title", async () => {
    const { getByTestId, getByText } = await draw(
      <PageHeader title="Clienti" toolbar={<Text>Filtri</Text>} />,
    );
    const { parent, a, b } = commonParent(
      getByTestId("page-title"),
      getByText("Filtri"),
    );
    expect(style(parent)).toMatchObject({
      flexDirection: "column",
      gap: theme.spacing.s,
    });
    expect(a).toBeLessThan(b);
  });

  it("leaves the inset to the Page: no outer padding but m below", async () => {
    const { getByTestId } = await draw(
      <PageHeader title="Clienti" testID="header" />,
    );
    const header = style(getByTestId("header"));
    expect(header).toMatchObject({ paddingBottom: theme.spacing.m });
    expect(header.padding).toBeUndefined();
    expect(header.paddingHorizontal).toBeUndefined();
    expect(header.paddingVertical).toBeUndefined();
    expect(header.paddingTop).toBeUndefined();
  });

  it("is a plain band unless hero", async () => {
    const { getByTestId } = await draw(
      <PageHeader title="Clienti" testID="header" />,
    );
    expect(style(getByTestId("header")).backgroundColor).toBeUndefined();
  });

  it("as hero, draws everything in an elevation-2 Paper with the avatar first", async () => {
    const { getByTestId } = await draw(
      <PageHeader
        hero
        testID="header"
        title="Mario Rossi"
        avatar={<Text testID="avatar">MR</Text>}
      />,
    );
    const header = getByTestId("header");
    expect(style(header)).toMatchObject({
      backgroundColor: theme.colors.surfaceContainer,
      paddingHorizontal: theme.spacing.l,
      paddingVertical: theme.spacing.m,
    });
    const avatar = within(header).getByTestId("avatar");
    const { parent, a, b } = commonParent(
      avatar,
      within(header).getByTestId("page-title"),
    );
    expect(style(parent).flexDirection).toBe("row");
    expect(a).toBeLessThan(b);
  });
});

describe("Page", () => {
  it("centres its content up to maxWidth, full width below it", async () => {
    const { getByTestId } = await draw(
      <Page testID="page" maxWidth={960}>
        <Text testID="content">Contenuto</Text>
      </Page>,
    );
    const column = getByTestId("content").parent!;
    expect(style(column)).toMatchObject({
      width: "100%",
      maxWidth: 960,
      alignSelf: "center",
    });
  });

  it("centres a scrolling page's content up to maxWidth too", async () => {
    const { getByTestId } = await draw(
      <Page testID="page" scroll maxWidth={720}>
        <Text testID="content">Contenuto</Text>
      </Page>,
    );
    expect(style(getByTestId("content").parent!)).toMatchObject({
      width: "100%",
      maxWidth: 720,
      alignSelf: "center",
    });
  });

  it("adds no wrapper without maxWidth", async () => {
    const { getByTestId } = await draw(
      <Page testID="page">
        <Text testID="content">Contenuto</Text>
      </Page>,
    );
    expect(getByTestId("content").parent).toBe(getByTestId("page"));
  });

  it("fills its parent on the background, padded m by default", async () => {
    const { getByTestId } = await draw(
      <Page testID="page">
        <Text>Contenuto</Text>
      </Page>,
    );
    expect(style(getByTestId("page"))).toMatchObject({
      flex: 1,
      backgroundColor: theme.colors.background,
      padding: theme.spacing.m,
    });
  });

  it("takes the padding as a spacing token or a number", async () => {
    const { getByTestId } = await draw(
      <>
        <Page testID="token" padding="l">
          <Text>A</Text>
        </Page>
        <Page testID="number" padding={0}>
          <Text>B</Text>
        </Page>
      </>,
    );
    expect(style(getByTestId("token")).padding).toBe(theme.spacing.l);
    expect(style(getByTestId("number")).padding).toBe(0);
  });

  it("scrolls with the padding inside the content", async () => {
    const { getByTestId, getByText } = await draw(
      <Page testID="page" scroll>
        <Text>Contenuto</Text>
      </Page>,
    );
    const page = getByTestId("page");
    expect(page.type).toBe("RCTScrollView");
    expect(style(page)).toMatchObject({
      flex: 1,
      backgroundColor: theme.colors.background,
    });
    expect(style(page).padding).toBeUndefined();
    expect(StyleSheet.flatten(page.props.contentContainerStyle).padding).toBe(
      theme.spacing.m,
    );
    expect(getByText("Contenuto")).toBeTruthy();
  });
});
