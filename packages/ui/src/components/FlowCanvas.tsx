import { useMemo, type ReactNode } from "react";
import { rgba } from "polished";
import { Pressable, StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Card from "./Card";
import Icon from "./Icon";
import IconButton from "./IconButton";
import Typography from "./Typography";
import type { PressableState } from "./types";

/** A step of the flow. Anything else a node holds goes along (the type is the caller's). */
export interface FlowNode {
  id: string;
  /** Draws the card with an error border: the step is not complete. */
  invalid?: boolean;
  /** A real end of the flow (an exit): no «no exit» marker under it. */
  terminal?: boolean;
}

/** A link from a step to the next; two or more out of one step make a fork. */
export interface FlowEdge {
  from: string;
  to: string;
  /** Names the branch of a fork («in the segment»). */
  label?: string;
}

/** Where a «+» was pressed: a step goes after `from`, before `to`; `to: null` is the end of a branch. */
export interface FlowInsertPoint {
  from: string;
  to: string | null;
}

export interface FlowCanvasProps<N extends FlowNode> {
  nodes: N[];
  edges: FlowEdge[];
  /** Draws what is inside a step's card. The card itself, its border and its press are the canvas's. */
  renderNode: (node: N, state: { selected: boolean }) => ReactNode;
  /** A «+» between two steps, or at the end of a branch, was pressed. */
  onInsert: (at: FlowInsertPoint) => void;
  /** The `id` of the chosen step, `null` or left out for none. */
  selected?: string | null;
  onSelect: (id: string) => void;
  /** The accessible name of every «+». */
  insertLabel: string;
  /** Under a branch that ends in a step that is not `terminal`: «no exit». */
  endLabel: string;
  /** The width of a step's card, in px. Defaults to 320. */
  nodeWidth?: number;
  /**
   * `compact` draws a closer flow: 10 px connectors with a 20 px «+», smaller cards on the surface colour, a fork whose
   * bracket joins the legs' centres with rounded corners, a short line between a branch's label and its card, and, inside a
   * fork's leg, a «+» that rests on the next card. Defaults to `default`.
   */
  look?: "default" | "compact";
  /**
   * The canvas takes the width it is given instead of the width of its widest fork: a fork shares it into equal legs,
   * `legGap` apart, and a card narrows to its leg. Defaults to false.
   */
  fill?: boolean;
  /** With `fill`: the space between the legs of a fork, in px. Defaults to 24. */
  legGap?: number;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A flow as a tree, drawn top to bottom: a vertical trunk of step cards with a
 * «+» between each pair, and a fork wherever a step has two or more links out,
 * each branch under a label. A branch that stops on a step that is not
 * `terminal` is marked with `endLabel`. Owns no data: pressing a card calls
 * `onSelect`, a «+» calls `onInsert`. It is as wide as its widest fork, so put
 * it in a scroll view.
 */
const FlowCanvas = <N extends FlowNode>({
  nodes,
  edges,
  renderNode,
  onInsert,
  selected = null,
  onSelect,
  insertLabel,
  endLabel,
  nodeWidth = 320,
  look = "default",
  fill = false,
  legGap,
  style,
  testID,
}: FlowCanvasProps<N>) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const byId = useMemo(
    () => new Map(nodes.map((node) => [node.id, node])),
    [nodes],
  );
  const roots = nodes.filter((node) => !edges.some((e) => e.to === node.id));
  // A step is drawn once: a cycle or a second link in would otherwise never end.
  const drawn = new Set<string>();

  const compact = look === "compact";
  // The compact look's lengths: a connector, the «+» and the corner of a bracket.
  const connector = compact
    ? theme.spacing.s + theme.spacing.xs / 2
    : theme.spacing.m;
  const corner = theme.spacing.s + theme.spacing.xs / 2;
  const gap = legGap ?? theme.spacing.l;

  const line = (key?: string, length = connector) => (
    <View key={key} style={[styles.line, { height: length }]} />
  );
  const insert = (at: FlowInsertPoint) => {
    const id = testID && `${testID}-insert-${at.from}-${at.to ?? "end"}`;
    if (!compact)
      return (
        <IconButton
          icon="plus"
          size="small"
          variant="outlined"
          accessibilityLabel={insertLabel}
          onClick={() => onInsert(at)}
          testID={id}
        />
      );
    return (
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={insertLabel}
        onPress={() => onInsert(at)}
        testID={id}
        style={({ hovered, pressed }: PressableState) => [
          styles.add,
          (hovered || pressed) && styles.addOn,
        ]}
      >
        {({ hovered, pressed }: PressableState) => (
          <Icon
            source="plus"
            size={theme.iconSize.small - theme.spacing.xs}
            color={
              hovered || pressed ? theme.colors.onPrimary : theme.colors.primary
            }
          />
        )}
      </Pressable>
    );
  };

  const branch = (id: string, inLeg = false): ReactNode => {
    const node = byId.get(id);
    if (!node || drawn.has(id)) return null;
    drawn.add(id);
    const chosen = selected === id;
    const out = edges.filter((edge) => edge.from === id);

    return (
      <View key={id} style={[styles.branch, fill && styles.branchFill]}>
        <Card
          variant="elevated"
          selected={chosen}
          onClick={() => onSelect(id)}
          testID={testID && `${testID}-node-${id}`}
          style={[
            { width: nodeWidth },
            fill && { maxWidth: "100%" },
            compact && !chosen && styles.cardCompact,
            compact && chosen && styles.cardCompactChosen,
            node.invalid &&
              !chosen && {
                borderWidth: 1,
                borderColor: compact
                  ? rgba(theme.colors.error, 0.5)
                  : theme.colors.error,
                padding: compact
                  ? theme.spacing.s + theme.spacing.xs / 2 - 1
                  : theme.spacing.m - 1,
                paddingHorizontal: compact
                  ? theme.spacing.m - theme.spacing.xs - 1
                  : undefined,
              },
          ]}
        >
          {renderNode(node, { selected: chosen })}
        </Card>
        {out.length === 0 && (
          <>
            {line()}
            {insert({ from: id, to: null })}
            {!node.terminal && (
              <Typography
                variant="labelSmall"
                color="error"
                style={styles.end}
                testID={testID && `${testID}-end-${id}`}
              >
                {endLabel}
              </Typography>
            )}
          </>
        )}
        {out.length === 1 && (
          <>
            {line()}
            {insert({ from: id, to: out[0].to })}
            {!(compact && inLeg) && line()}
            {branch(out[0].to, inLeg)}
          </>
        )}
        {out.length > 1 && (
          <>
            {line(
              undefined,
              compact ? theme.spacing.s + theme.spacing.xs : connector,
            )}
            <View style={[styles.fork, fill && styles.forkFill]}>
              {out.map((edge, index) => {
                const first = index === 0;
                const last = index === out.length - 1;
                return (
                  <View
                    key={edge.to}
                    style={[styles.leg, fill && styles.legFill]}
                  >
                    <View
                      style={[
                        styles.rail,
                        compact && { height: theme.spacing.m },
                      ]}
                    >
                      {compact && (first || last) && !(first && last) ? (
                        <View
                          style={[
                            styles.corner,
                            first
                              ? {
                                  left: "50%",
                                  right: 0,
                                  borderLeftWidth: 1,
                                  borderTopLeftRadius: corner,
                                }
                              : {
                                  left: 0,
                                  right: "50%",
                                  borderRightWidth: 1,
                                  borderTopRightRadius: corner,
                                },
                          ]}
                        />
                      ) : (
                        <>
                          <View
                            style={[
                              styles.bar,
                              {
                                left: first ? "50%" : 0,
                                right: last ? "50%" : 0,
                              },
                            ]}
                          />
                          <View style={styles.stub} />
                        </>
                      )}
                    </View>
                    <View
                      style={[
                        styles.legBody,
                        compact && { gap: 0 },
                        fill && {
                          alignSelf: "stretch",
                          paddingHorizontal: gap / 2,
                        },
                      ]}
                    >
                      {!!edge.label && (
                        <View
                          style={[styles.label, compact && styles.labelCompact]}
                        >
                          <Typography
                            variant="labelSmall"
                            color="onSurfaceVariant"
                          >
                            {edge.label}
                          </Typography>
                        </View>
                      )}
                      {compact &&
                        !!edge.label &&
                        line(undefined, theme.spacing.s + theme.spacing.xs)}
                      {branch(edge.to, true)}
                    </View>
                  </View>
                );
              })}
            </View>
          </>
        )}
      </View>
    );
  };

  return (
    <View testID={testID} style={[styles.root, fill && styles.rootFill, style]}>
      {roots.map((root) => branch(root.id))}
    </View>
  );
};

export default FlowCanvas;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "flex-start",
      gap: theme.spacing.l,
      padding: theme.spacing.m,
    },
    rootFill: { alignSelf: "stretch" },
    branch: { alignItems: "center" },
    // A branch takes the width of what holds it: the canvas for a root, its leg for what a fork leads to.
    branchFill: {
      flexGrow: 1,
      flexShrink: 1,
      minWidth: 0,
      alignSelf: "stretch",
    },
    line: {
      width: 1,
      height: theme.spacing.m,
      backgroundColor: theme.colors.outline,
    },
    // The compact «+»: a 20 px circle on the surface, the plus in the primary colour; hovered, it fills.
    add: {
      width: theme.spacing.m + theme.spacing.xs,
      height: theme.spacing.m + theme.spacing.xs,
      borderRadius: theme.spacing.s + theme.spacing.xs / 2,
      borderWidth: 1,
      borderColor: theme.colors.outline,
      backgroundColor: theme.colors.surface,
      alignItems: "center",
      justifyContent: "center",
    },
    addOn: {
      backgroundColor: theme.colors.primary,
      borderColor: theme.colors.primary,
    },
    cardCompact: {
      padding: theme.spacing.s + theme.spacing.xs / 2,
      paddingHorizontal: theme.spacing.m - theme.spacing.xs,
      borderRadius: theme.shape.large,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: rgba(theme.colors.shadow, 0.1),
    },
    cardCompactChosen: {
      padding: theme.spacing.s + theme.spacing.xs / 2 - 1,
      paddingHorizontal: theme.spacing.m - theme.spacing.xs - 1,
      borderRadius: theme.shape.large,
      backgroundColor: theme.colors.surface,
    },
    end: { marginTop: theme.spacing.xs },
    fork: { flexDirection: "row", alignItems: "flex-start" },
    forkFill: { alignSelf: "stretch" },
    leg: { alignItems: "center" },
    legFill: { flexGrow: 1, flexBasis: 0, minWidth: 0 },
    // The bar over a leg: all the way across, from the middle on the first, to the middle on the last.
    rail: { alignSelf: "stretch", height: theme.spacing.m },
    bar: {
      position: "absolute",
      top: 0,
      height: 1,
      backgroundColor: theme.colors.outline,
    },
    // A compact bracket's corner: a line along the top and down the side, rounded where they meet.
    corner: {
      position: "absolute",
      top: 0,
      bottom: 0,
      borderTopWidth: 1,
      borderColor: theme.colors.outline,
    },
    stub: {
      position: "absolute",
      top: 0,
      bottom: 0,
      left: "50%",
      width: 1,
      backgroundColor: theme.colors.outline,
    },
    legBody: {
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.s,
    },
    label: {
      paddingHorizontal: theme.spacing.s,
      paddingVertical: theme.spacing.xs / 2,
      borderRadius: theme.shape.small,
      backgroundColor: theme.colors.surfaceContainerHigh,
    },
    labelCompact: {
      paddingHorizontal: theme.spacing.s + theme.spacing.xs / 2,
      borderRadius: theme.shape.extraLarge,
    },
  });
