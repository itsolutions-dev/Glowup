// The Properties panel (spec §13): the selected node's header and actions,
// then three tabs. Data: its text, the props it shows (or its entry's own
// inspector), the rest of its lists and objects as JSON, its form field and
// its tabs. Look: how it looks, and its cells. Actions: what it does, and
// what is set in code. Every change is an operation applied with a key, so
// the keystrokes in one field are one undo step (§14).

import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  Button,
  Dialog,
  IconButton,
  Input,
  ScrollArea,
  Switch,
  Tabs,
  Typography,
  useTheme,
  type Theme,
} from "@its/glowup-ui";

import { findNode, type LayoutNode, type NodeId } from "../core/document";
import { fieldNameProblem, setFieldName, setFieldRules } from "../core/forms";
import {
  addTab,
  moveTab,
  placeNode,
  removeTab,
  renameTab,
  setProps,
  setText,
} from "../core/operations";
import { codeProps, dataProps } from "../core/panels";
import type { PropDescriptor, PropGroup } from "../core/props";
import { entryFor } from "../core/registry";
import { isBinding } from "../core/values";
import { NodeActions, type SelectionAction } from "./EditLayer";
import {
  Bindable,
  DraftField,
  Inspector,
  inspectorProps,
  JsonField,
} from "./Inspector";
import { useLabels } from "./labels";
import type { Editor } from "./useEditor";

const GROUPS: PropGroup[] = ["data", "look", "actions"];

/** A text component's text, as the host's binding field sees it. */
const TEXT: PropDescriptor = {
  name: "text",
  label: "text",
  control: "text",
  group: "data",
  bindable: true,
};

const Section = ({
  title,
  children,
  styles,
}: {
  title: string;
  children: React.ReactNode;
  styles: ReturnType<typeof makeStyles>;
}) => (
  <View style={styles.section}>
    <Typography variant="labelLarge" color="onSurfaceVariant">
      {title}
    </Typography>
    {children}
  </View>
);

const LAYOUT_KEYS = ["x", "y", "w", "h"] as const;

const Body = ({
  editor,
  node,
  tab,
  onTab,
  selectionActions,
  styles,
}: {
  editor: Editor;
  node: LayoutNode;
  tab: number;
  onTab: (tab: number) => void;
  selectionActions?: (node: LayoutNode) => SelectionAction[];
  styles: ReturnType<typeof makeStyles>;
}) => {
  const labels = useLabels();
  const { doc, apply } = editor;
  const id: NodeId = node.id;
  const entry = entryFor(node.type);
  const [removing, setRemoving] = useState<number | null>(null);

  const described = (entry?.props ?? []).map((prop) => prop.name);
  const data = dataProps(node, [...described, "children"]);
  const code = codeProps(node.type);
  const Custom = entry?.inspector;
  const group = GROUPS[tab];
  const setProp = (name: string, value: unknown) =>
    apply(setProps(doc, id, { [name]: value }), `props:${id}:${name}`);

  const sections: React.ReactNode[] = [];
  if (group === "data") {
    if (entry?.kind === "text") {
      sections.push(
        <Section key="content" title={labels.content} styles={styles}>
          <Bindable
            label={labels.text}
            prop={{ ...TEXT, label: labels.text }}
            stored={node.text}
            // Switched off, the text is back to the component's own.
            onChange={(value) =>
              apply(
                setText(
                  doc,
                  id,
                  isBinding(value) ? value : (entry.defaultText ?? ""),
                ),
              )
            }
          >
            <Input
              label={labels.text}
              // A bound text is the host's: without its field, shown empty and not editable here.
              value={typeof node.text === "string" ? node.text : ""}
              disabled={
                node.text !== undefined && typeof node.text !== "string"
              }
              onChange={(text) => apply(setText(doc, id, text), `text:${id}`)}
            />
          </Bindable>
        </Section>,
      );
    }
    if (Custom) {
      sections.push(
        <Custom
          key="custom"
          node={node}
          onChange={(props, key) =>
            apply(
              setProps(doc, id, props),
              key === undefined ? undefined : `inspector:${id}:${key}`,
            )
          }
        />,
      );
    } else if (inspectorProps(node, "data").length > 0) {
      sections.push(
        <Inspector key="props" node={node} group="data" onChange={setProp} />,
      );
    }
    for (const name of data) {
      sections.push(
        <JsonField
          key={`data:${name}`}
          label={name}
          value={node.props[name] ?? entry?.defaultProps[name]}
          onChange={(value) =>
            apply(setProps(doc, id, { [name]: value }), `data:${id}:${name}`)
          }
        />,
      );
    }
    if (node.field) {
      const { field } = node;
      sections.push(
        <Section key="field" title={labels.field} styles={styles}>
          <DraftField
            label={labels.fieldName}
            value={field.name}
            commit={(name) => {
              const problem = fieldNameProblem(doc, id, name);
              if (problem) return problem;
              apply(setFieldName(doc, id, name), `field:${id}`);
              return null;
            }}
          />
          <View style={styles.row}>
            <Typography variant="bodyMedium" style={styles.grow}>
              {labels.required}
            </Typography>
            <Switch
              accessibilityLabel={labels.required}
              value={field.rules.some((r) => r.required)}
              onChange={(on: boolean) => {
                const rules = field.rules.filter((r) => !r.required);
                apply(
                  setFieldRules(
                    doc,
                    id,
                    on ? [{ required: true }, ...rules] : rules,
                  ),
                );
              }}
            />
          </View>
        </Section>,
      );
    }
    if (node.tabs) {
      const panels = node.tabs;
      sections.push(
        <Section key="tabs" title={labels.tabs} styles={styles}>
          {panels.map((panel, i) => (
            <View key={i} style={styles.row}>
              <View style={styles.grow}>
                <Input
                  label={labels.tabNumber(i + 1)}
                  value={panel.label}
                  onChange={(label) =>
                    apply(renameTab(doc, id, i, label), `tab:${id}:${i}`)
                  }
                />
              </View>
              <IconButton
                icon="arrow-up"
                size="small"
                accessibilityLabel={labels.moveUp}
                disabled={i === 0}
                onClick={() => apply(moveTab(doc, id, i, i - 1))}
              />
              <IconButton
                icon="arrow-down"
                size="small"
                accessibilityLabel={labels.moveDown}
                disabled={i === panels.length - 1}
                onClick={() => apply(moveTab(doc, id, i, i + 1))}
              />
              <IconButton
                icon="close"
                size="small"
                accessibilityLabel={labels.removeTab}
                disabled={panels.length === 1}
                onClick={() =>
                  panel.children.length > 0
                    ? setRemoving(i)
                    : apply(removeTab(doc, id, i))
                }
              />
            </View>
          ))}
          <Button
            variant="text"
            iconName="plus"
            onClick={() =>
              apply(addTab(doc, id, labels.tabNumber(panels.length + 1)))
            }
          >
            {labels.addTab}
          </Button>
          <Dialog
            visible={removing !== null}
            title={labels.removeTabQuestion}
            onClose={() => setRemoving(null)}
          >
            <View style={styles.row}>
              <Button variant="text" onClick={() => setRemoving(null)}>
                {labels.cancel}
              </Button>
              <Button
                variant="tonal"
                onClick={() => {
                  if (removing !== null) apply(removeTab(doc, id, removing));
                  setRemoving(null);
                }}
              >
                {labels.remove}
              </Button>
            </View>
          </Dialog>
        </Section>,
      );
    }
  }

  if (group === "look") {
    if (inspectorProps(node, "look").length > 0) {
      sections.push(
        <Inspector key="props" node={node} group="look" onChange={setProp} />,
      );
    }
    const { layout } = node;
    if (layout) {
      sections.push(
        <Section key="layout" title={labels.layout} styles={styles}>
          <View style={styles.row}>
            {LAYOUT_KEYS.map((key) => (
              <View key={key} style={styles.grow}>
                <DraftField
                  label={key}
                  value={String(layout[key])}
                  onLeave
                  commit={(text) => {
                    const n = Number(text);
                    if (text.trim() === "" || !Number.isFinite(n)) {
                      return labels.notNumber;
                    }
                    // Same rules as dragging: placeNode clamps what it is given.
                    apply(
                      placeNode(doc, id, { ...layout, [key]: Math.round(n) }),
                      `layout:${id}:${key}`,
                    );
                    return null;
                  }}
                />
              </View>
            ))}
          </View>
        </Section>,
      );
    }
  }

  if (group === "actions") {
    if (inspectorProps(node, "actions").length > 0) {
      sections.push(
        <Inspector
          key="props"
          node={node}
          group="actions"
          onChange={setProp}
        />,
      );
    }
    if (code.length > 0) {
      sections.push(
        <Section key="code" title={labels.setInCode} styles={styles}>
          <Typography variant="bodySmall" color="onSurfaceVariant">
            {code.join(", ")}
          </Typography>
        </Section>,
      );
    }
  }

  return (
    <>
      <View style={styles.header}>
        <Typography variant="titleSmall" style={styles.grow}>
          {[node.type, id, node.field?.name].filter(Boolean).join(" · ")}
        </Typography>
        <NodeActions
          node={node}
          doc={doc}
          editor={editor}
          selectionActions={selectionActions}
          labels={labels}
        />
      </View>
      <Tabs
        tabs={[labels.dataTab, labels.lookTab, labels.actionsTab]}
        activeTab={tab}
        onChange={onTab}
      />
      <ScrollArea style={styles.scroll}>
        <View style={styles.content}>
          {sections.length > 0 ? (
            sections
          ) : (
            <Typography variant="bodyMedium" color="onSurfaceVariant">
              {labels.nothingHere}
            </Typography>
          )}
        </View>
      </ScrollArea>
    </>
  );
};

export const PropertiesPanel = ({
  editor,
  selectionActions,
}: {
  editor: Editor;
  /** The app's actions on the selected node, beside duplicate and delete. */
  selectionActions?: (node: LayoutNode) => SelectionAction[];
}) => {
  const { theme } = useTheme();
  const labels = useLabels();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  // The tab stays as the selection changes: the same question asked of the next node.
  const [tab, setTab] = useState(0);
  const node = editor.selected ? findNode(editor.doc, editor.selected) : null;
  return (
    <View testID="properties" style={styles.panel}>
      {node ? (
        // Keyed by node: another node's fields start from its own values.
        <Body
          key={node.id}
          editor={editor}
          node={node}
          tab={tab}
          onTab={setTab}
          selectionActions={selectionActions}
          styles={styles}
        />
      ) : (
        <View style={styles.content}>
          <Typography variant="bodyMedium" color="onSurfaceVariant">
            {labels.selectSomething}
          </Typography>
        </View>
      )}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    panel: {
      width: 320,
      borderLeftWidth: 1,
      borderLeftColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.surfaceContainerLow,
    },
    scroll: { flexGrow: 1, flexShrink: 1 },
    content: { padding: theme.spacing.m, gap: theme.spacing.l },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      padding: theme.spacing.m,
      paddingBottom: theme.spacing.s,
    },
    section: { gap: theme.spacing.s },
    row: { flexDirection: "row", alignItems: "center", gap: theme.spacing.s },
    grow: { flexGrow: 1, flexShrink: 1 },
  });
