// The editor's toolbar (spec §2): the app's own buttons at either end, the
// layout's name, undo and redo, and below 1400 dp the panels' buttons.

import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { IconButton, Typography, useTheme, type Theme } from "@its/glowup-ui";

import { useLabels } from "./labels";
import type { Editor } from "./useEditor";

/** How the editor lays out (spec §17): three columns, side sheets, or a phone's. */
export type Arrangement = "columns" | "sheets" | "compact";

export const Toolbar = ({
  editor,
  arrangement = "columns",
  panel = null,
  onPanel,
  start,
  end,
}: {
  editor: Editor;
  /** Below 1400 dp the panels are opened from here (§17). */
  arrangement?: Arrangement;
  panel?: "add" | "properties" | null;
  onPanel?: (panel: "add" | "properties") => void;
  /** The app's buttons before the name. */
  start?: React.ReactNode;
  /** The app's buttons after undo and redo. */
  end?: React.ReactNode;
}) => {
  const { theme } = useTheme();
  const labels = useLabels();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <View style={styles.bar}>
      {start}
      <Typography variant="titleMedium" style={styles.name}>
        {editor.doc.name}
      </Typography>
      <IconButton
        icon="undo"
        accessibilityLabel={labels.undo}
        disabled={!editor.canUndo}
        onClick={editor.undo}
      />
      <IconButton
        icon="redo"
        accessibilityLabel={labels.redo}
        disabled={!editor.canRedo}
        onClick={editor.redo}
      />
      {arrangement !== "columns" ? (
        <>
          <IconButton
            icon="plus-box-outline"
            accessibilityLabel={labels.add}
            variant={panel === "add" ? "tonal" : "standard"}
            onClick={() => onPanel?.("add")}
          />
          <IconButton
            icon="tune-variant"
            accessibilityLabel={labels.properties}
            variant={panel === "properties" ? "tonal" : "standard"}
            onClick={() => onPanel?.("properties")}
          />
        </>
      ) : null}
      {end}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    bar: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.xs,
      paddingHorizontal: theme.spacing.m,
      paddingVertical: theme.spacing.s,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    name: { flexGrow: 1, flexShrink: 1 },
  });
