// The editor's left column (spec §2): Add (the palette) and Layers, as tabs.

import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import { Tabs, useTheme, type Theme } from "@its/glowup-ui";

import { useLabels } from "./labels";
import { LayersPanel } from "./LayersPanel";
import { Palette, type PaletteGroup } from "./Palette";
import type { Editor } from "./useEditor";

export const SidePanel = ({
  editor,
  canDrag,
  fits,
  extraPalette,
}: {
  editor: Editor;
  /** False at a phone's width: palette entries are pressed only (§17). */
  canDrag: boolean;
  fits?: string;
  extraPalette?: PaletteGroup[];
}) => {
  const { theme } = useTheme();
  const labels = useLabels();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [tab, setTab] = useState(0);
  return (
    <View style={styles.panel}>
      <Tabs
        tabs={[labels.add, labels.layers]}
        activeTab={tab}
        onChange={setTab}
      />
      {tab === 0 ? (
        <Palette
          editor={editor}
          canDrag={canDrag}
          fits={fits}
          extra={extraPalette}
        />
      ) : (
        <LayersPanel editor={editor} />
      )}
    </View>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    panel: {
      width: 280,
      borderRightWidth: 1,
      borderRightColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.surfaceContainerLow,
    },
  });
