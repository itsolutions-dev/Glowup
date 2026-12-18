import React, { useMemo, useState } from "react";
import { StyleSheet, View, useWindowDimensions } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Button from "./Button";
import IconGrid, { TILE_HEIGHT, TILE_MIN_WIDTH } from "./IconGrid";
import IconStyleFilter from "./IconStyleFilter";
import Popover from "./Popover";
import SearchBar from "./SearchBar";
import Typography from "./Typography";
import {
  ICON_NAMES,
  filterByStyle,
  isIconName,
  searchIcons,
  type IconStyle,
} from "./internal/iconCatalog";
import type { MaterialCommunityIconsGlyphs } from "./types";

/** Columns of tiles the panel is wide enough for, and rows it is tall enough for. */
const PANEL_COLUMNS = 4;
const PANEL_ROWS = 4;

export interface IconPickerProps {
  /** The chosen icon's name, or `undefined` for none. */
  value?: string;
  /** Called with the chosen name, or `undefined` when it is cleared. */
  onChange: (name: string | undefined) => void;
  /** Names the field and its trigger. */
  label?: string;
  /** Narrows the font to these names, for a prop that takes only some of them. */
  names?: readonly string[];
}

/**
 * Chooses an icon of the icon font by name: a trigger that opens a search box,
 * a Contained / Outlined filter and the virtualised grid of every glyph.
 */
const IconPicker = ({
  value,
  onChange,
  label,
  names = ICON_NAMES,
}: IconPickerProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const window = useWindowDimensions();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [style, setStyle] = useState<IconStyle>("all");
  const results = useMemo(
    () => searchIcons(query, filterByStyle(names, style)),
    [query, names, style],
  );
  // An explicit width: the popover is as wide as its content and the grid picks
  // its columns from the width it is given, so left alone each decides the other.
  const width = Math.min(
    window.width - theme.spacing.m * 2,
    TILE_MIN_WIDTH * PANEL_COLUMNS + theme.spacing.m * 2,
  );
  const height = Math.min(TILE_HEIGHT * PANEL_ROWS, window.height * 0.5);

  const choose = (name: string | undefined) => {
    onChange(name);
    setOpen(false);
  };

  const trigger = (
    <Button
      variant="outlined"
      iconName={
        isIconName(value)
          ? (value as MaterialCommunityIconsGlyphs)
          : "shape-outline"
      }
      accessibilityLabel={label ?? "Choose an icon"}
      onClick={() => setOpen(true)}
    >
      {value ?? label ?? "Choose an icon"}
    </Button>
  );

  return (
    <Popover anchor={trigger} visible={open} onDismiss={() => setOpen(false)}>
      <View style={[styles.panel, { width }]}>
        <SearchBar
          value={query}
          onChange={setQuery}
          placeholder={`Search ${names.length.toLocaleString("en")} icons`}
          autoFocus
        />
        <IconStyleFilter value={style} onChange={setStyle} />
        <View style={styles.meta}>
          <Typography
            variant="labelMedium"
            style={{ color: theme.colors.onSurfaceVariant }}
          >
            {results.length.toLocaleString("en")}{" "}
            {results.length === 1 ? "icon" : "icons"}
          </Typography>
          {value !== undefined ? (
            <Button
              variant="text"
              iconName="close-circle-outline"
              onClick={() => choose(undefined)}
            >
              No icon
            </Button>
          ) : null}
        </View>
        <IconGrid
          names={results}
          selected={value}
          onSelect={choose}
          height={height}
          emptyText={`No icon is named like “${query.trim()}”.`}
        />
      </View>
    </Popover>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    panel: { padding: theme.spacing.m, gap: theme.spacing.s },
    meta: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      minHeight: theme.spacing.xl + theme.spacing.s,
    },
  });

export default IconPicker;
