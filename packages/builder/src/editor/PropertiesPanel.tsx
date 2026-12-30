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
  Select,
  Switch,
  Tabs,
  Typography,
  useTheme,
  type Theme,
} from "@its/glowup-ui";

import {
  findNode,
  slotNodes,
  slotOf,
  type LayoutNode,
  type NodeId,
} from "../core/document";
import { fieldNameProblem, setFieldName, setFieldRules } from "../core/forms";
import {
  addTab,
  moveTab,
  placeNode,
  removeTab,
  renameTab,
  setArrangement,
  setLayoutFlag,
  setProps,
  setSpacing,
  setText,
} from "../core/operations";
import { codeProps, dataProps } from "../core/panels";
import type { PropDescriptor, PropGroup } from "../core/props";
import { isLastDown } from "../core/engine";
import { arrangementOf, SPACING_SCALE } from "../core/layout";
import { entryFor } from "../core/registry";
import { useBuilderHost } from "../BuilderHost";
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

/** A gap or a padding chosen on the spacing scale; `unset`: the choice that leaves it out. */
const SpacingSelect = ({
  label,
  value,
  unset,
  onChange,
}: {
  label: string;
  value: number | undefined;
  unset?: string;
  onChange: (value: number | undefined) => void;
}) => (
  <Select
    label={label}
    options={[
      ...(unset ? [{ id: "unset", label: unset, value: "unset" }] : []),
      ...SPACING_SCALE.map((n) => ({
        id: String(n),
        label: String(n),
        value: String(n),
      })),
    ]}
    value={value === undefined ? (unset ? "unset" : null) : String(value)}
    onChange={(next: string | null) =>
      onChange(next === null || next === "unset" ? undefined : Number(next))
    }
  />
);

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
  const { dataCatalog } = useBuilderHost();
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

  const setData = (name: string, value: unknown) =>
    apply(setProps(doc, id, { [name]: value }), `data:${id}:${name}`);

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
      const label = labels.props[name] ?? name;
      const stored = node.props[name];
      const json = (
        <JsonField
          key={`data:${name}`}
          label={label}
          // A binding is the picker's to show, not the written value's.
          value={
            dataCatalog && isBinding(stored)
              ? undefined
              : (stored ?? entry?.defaultProps[name])
          }
          onChange={(value) => setData(name, value)}
        />
      );
      sections.push(
        dataCatalog ? (
          <Bindable
            key={`data:${name}`}
            label={label}
            // No descriptor: its kind is that of the value it starts with.
            prop={{
              name,
              label,
              control: "json",
              group: "data",
              default:
                entry?.defaultProps[name] ??
                (isBinding(stored) ? undefined : stored),
            }}
            stored={stored}
            onChange={(value) => setData(name, value)}
          >
            {json}
          </Bindable>
        ) : (
          json
        ),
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
    const arrangement = arrangementOf(node);
    if (
      arrangement === "grid" ||
      arrangement === "flow" ||
      arrangement === "tabs"
    ) {
      sections.push(
        <Section key="spacing" title={labels.spacing} styles={styles}>
          {entry?.kind === "flow" ? (
            <Select
              label={labels.arrangement}
              options={[
                { id: "grid", label: labels.asGrid, value: "grid" },
                { id: "flow", label: labels.asFlow, value: "flow" },
              ]}
              value={arrangement}
              onChange={(next: string | null) => {
                if (next === "grid" || next === "flow") {
                  apply(setArrangement(doc, id, next));
                }
              }}
            />
          ) : null}
          {arrangement === "flow" && entry?.ownGap ? null : (
            <SpacingSelect
              label={labels.gap}
              unset={labels.unset}
              value={node.gap}
              onChange={(v) => apply(setSpacing(doc, id, "gap", v))}
            />
          )}
          {entry?.ownPadding ? null : (
            <SpacingSelect
              label={labels.padding}
              unset={labels.unset}
              value={node.padding}
              onChange={(v) => apply(setSpacing(doc, id, "padding", v))}
            />
          )}
        </Section>,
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
                  label={labels.layoutKeys[key]}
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
          {node.float ? null : (
            <>
              {(["fill", "auto"] as const).map((flag) => {
                const label =
                  flag === "fill" ? labels.fillHeight : labels.autoHeight;
                const slot = slotOf(doc, id);
                const blocked =
                  flag === "fill" &&
                  !layout.fill &&
                  !!slot &&
                  !isLastDown(
                    slotNodes(doc, slot).flatMap((one) =>
                      one.layout && !one.float
                        ? [{ id: one.id, ...one.layout }]
                        : [],
                    ),
                    id,
                  );
                return (
                  <View key={flag} style={styles.row}>
                    <Typography variant="bodyMedium" style={styles.grow}>
                      {label}
                    </Typography>
                    <Switch
                      accessibilityLabel={label}
                      value={!!layout[flag]}
                      disabled={blocked}
                      onChange={(on: boolean) =>
                        apply(setLayoutFlag(doc, id, flag, on))
                      }
                    />
                  </View>
                );
              })}
            </>
          )}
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
          {[labels.components[node.type] ?? node.type, id, node.field?.name]
            .filter(Boolean)
            .join(" · ")}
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
          {/* With nothing selected, the page's own spacing. */}
          <Section title={labels.page} styles={styles}>
            <SpacingSelect
              label={labels.gap}
              value={editor.doc.grid.gap}
              onChange={(v) =>
                editor.apply(setSpacing(editor.doc, null, "gap", v))
              }
            />
            <SpacingSelect
              label={labels.padding}
              value={editor.doc.grid.padding ?? 0}
              onChange={(v) =>
                editor.apply(setSpacing(editor.doc, null, "padding", v))
              }
            />
          </Section>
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
