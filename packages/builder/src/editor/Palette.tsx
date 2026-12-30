// The palette (spec §13): the app's own entries (its library of widgets),
// then the manifest's components that fit the surface, by group, with search.
// Each entry is a Draggable onto the canvas, and a tap adds it (§2).

import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import {
  Draggable,
  Icon,
  ScrollArea,
  SearchBar,
  Typography,
  useTheme,
  type IconSource,
  type Theme,
} from "@its/glowup-ui";

import { addTarget, type NewDragData } from "../core/canvasMath";
import type { LayoutDocument, LayoutNode, NodeId } from "../core/document";
import { insertNode, insertTree } from "../core/operations";
import { entryFor, paletteEntries } from "../core/registry";
import { useLabels } from "./labels";
import type { Editor } from "./useEditor";

/** An entry the app puts in the palette: what `node()` returns is placed, every id new. */
export interface PaletteItem {
  key: string;
  label: string;
  /** A glyph name of the library's icon font. */
  icon: string;
  node: () => LayoutNode;
}

/** A group of the app's own entries, listed before the components. */
export interface PaletteGroup {
  group: string;
  items: PaletteItem[];
}

interface Entry {
  id: string;
  name: string;
  icon: string;
  data: NewDragData;
  /** The document with the entry added at `dest`, and the id it placed. */
  add: (
    doc: LayoutDocument,
    selected: NodeId | null,
    tabs: Record<NodeId, number>,
  ) => { doc: LayoutDocument; id: NodeId };
}

export const Palette = ({
  editor,
  canDrag = true,
  fits,
  extra = [],
}: {
  editor: Editor;
  /** False at a phone's width (§17): an entry is only pressed, to add. */
  canDrag?: boolean;
  /** The surface edited: only the components that fit it are offered. */
  fits?: string;
  /** The app's own groups, first. */
  extra?: PaletteGroup[];
}) => {
  const { theme } = useTheme();
  const labels = useLabels();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [query, setQuery] = useState("");

  // Every entry once: the app's prepared nodes are asked for once per list,
  // to know their type and size while one is dragged.
  const all = useMemo((): [string, Entry[]][] => {
    const own = extra.map(({ group, items }): [string, Entry[]] => [
      group,
      items.flatMap((item): Entry[] => {
        const sample = item.node();
        if (!entryFor(sample.type)) return [];
        return [
          {
            id: `extra:${item.key}`,
            name: item.label,
            icon: item.icon,
            data: { kind: "new", type: sample.type, node: sample },
            add: (doc, selected, tabs) => {
              const node = item.node();
              return insertTree(
                doc,
                node,
                addTarget(doc, node.type, selected, tabs, node),
              );
            },
          },
        ];
      }),
    ]);
    // The manifest lists its entries in the catalogue's group order.
    const byGroup = new Map<string, Entry[]>();
    for (const entry of paletteEntries(fits)) {
      const { type } = entry;
      const group = byGroup.get(entry.palette.group) ?? [];
      byGroup.set(entry.palette.group, [
        ...group,
        {
          id: type,
          name: labels.components[type] ?? type,
          icon: entry.palette.icon,
          data: { kind: "new", type },
          add: (doc, selected, tabs) =>
            insertNode(doc, type, addTarget(doc, type, selected, tabs)),
        },
      ]);
    }
    return [...own, ...byGroup];
  }, [extra, fits, labels]);

  const groups = useMemo(() => {
    const text = query.trim().toLowerCase();
    return all
      .map(([group, entries]): [string, Entry[]] => [
        group,
        entries.filter(
          (entry) =>
            entry.name.toLowerCase().includes(text) ||
            // Found by the component's own name too.
            entry.data.type.toLowerCase() === text,
        ),
      ])
      .filter(([, entries]) => entries.length > 0);
  }, [all, query]);

  // A tap: into the selected container when it takes the entry, else the page.
  const add = (entry: Entry) => {
    const { doc, selected, tabs } = editor;
    const next = entry.add(doc, selected, tabs);
    if (!next.id) return;
    editor.apply(next.doc);
    editor.select(next.id);
  };

  return (
    <View style={styles.palette}>
      <View style={styles.search}>
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder={labels.search}
        />
      </View>
      <ScrollArea style={styles.list}>
        {groups.length === 0 ? (
          <Typography
            variant="bodyMedium"
            color="onSurfaceVariant"
            style={styles.empty}
          >
            {labels.noMatch}
          </Typography>
        ) : (
          groups.map(([group, entries], i) => (
            // By place: the app may name a group as the manifest does.
            <View key={i + ":" + group} style={styles.group}>
              <Typography
                variant="labelMedium"
                color="onSurfaceVariant"
                style={styles.label}
              >
                {labels.groups[group] ?? group}
              </Typography>
              {entries.map((entry) => {
                const content = (
                  <>
                    <Icon
                      // A glyph name: the manifest stays free of library types.
                      source={entry.icon as IconSource}
                      size={20}
                      color={theme.colors.onSurfaceVariant}
                    />
                    <Typography variant="bodyMedium">{entry.name}</Typography>
                  </>
                );
                const props = {
                  testID: `palette-${entry.id}`,
                  accessibilityLabel: labels.addEntry(entry.name),
                  style: styles.entry,
                };
                return canDrag ? (
                  // The entry itself follows the pointer: the drag system draws
                  // a preview at the item's size, and the canvas's draft draws
                  // the real component where it will land.
                  <Draggable
                    key={entry.id}
                    id={`new:${entry.id}`}
                    data={entry.data}
                    onPress={() => add(entry)}
                    {...props}
                  >
                    {content}
                  </Draggable>
                ) : (
                  <Pressable
                    key={entry.id}
                    onPress={() => add(entry)}
                    {...props}
                  >
                    {content}
                  </Pressable>
                );
              })}
            </View>
          ))
        )}
      </ScrollArea>
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    // The side panel draws the column; the palette fills it.
    palette: { flexGrow: 1, flexShrink: 1 },
    search: { padding: 12 },
    list: { flexGrow: 1, flexShrink: 1 },
    empty: { paddingHorizontal: 16, paddingVertical: 8 },
    group: { paddingBottom: 8 },
    label: { paddingHorizontal: 16, paddingVertical: 8 },
    entry: {
      flexDirection: "row",
      alignItems: "center",
      gap: 12,
      minHeight: 40,
      paddingHorizontal: 16,
      borderRadius: theme.shape.small,
    },
  });
