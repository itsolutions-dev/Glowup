import React, { useMemo, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import { colorOf, themeRoles, type ColorRef } from "../providers/colorRef";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Button from "./Button";
import ChipGroup from "./ChipGroup";
import Popover from "./Popover";
import Typography from "./Typography";
import type { PressableState } from "./types";

export interface ColorRolePickerProps {
  /** The chosen colour, or `undefined` for none. */
  value?: ColorRef;
  /** Called with the new choice, or `undefined` when it is cleared. */
  onChange: (ref: ColorRef | undefined) => void;
  /** Names the field and its trigger. */
  label?: string;
  /** The roles offered, in this order. Every role of the theme by default (`themeRoles`). */
  roles?: readonly string[];
  /**
   * Offers the variants (the accent, its container, the text on it). False for
   * a field that takes a role's name only: a role is then chosen as `{ role }`.
   * Defaults to true.
   */
  variants?: boolean;
  /**
   * Theme colour tokens offered after the roles, as they are and with no
   * variant (`surface`, `outline`): one is chosen as `{ role: token }`,
   * which `colorOf` reads as that token.
   */
  tokens?: readonly string[];
}

const NO_TOKENS: readonly string[] = [];

const VARIANTS = [
  { value: "main", label: "Main" },
  { value: "container", label: "Container" },
  { value: "onContainer", label: "Text" },
];

/**
 * Chooses a colour of the theme: one of its roles and the variant of it (the
 * accent, its container, or the text on the container). Never a hex value, so
 * the choice follows the palette and the light or dark scheme.
 */
const ColorRolePicker = ({
  value,
  onChange,
  label,
  roles: offered,
  variants = true,
  tokens = NO_TOKENS,
}: ColorRolePickerProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [open, setOpen] = useState(false);
  // The variant to give the next role pressed, while nothing is chosen yet.
  const [draft, setDraft] = useState<ColorRef["variant"]>("main");
  const variant = !variants
    ? "main"
    : value
      ? (value.variant ?? "main")
      : draft;
  const roles = useMemo(() => offered ?? themeRoles(theme), [offered, theme]);

  const trigger = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label ?? "Choose a colour"}
      accessibilityState={{ expanded: open }}
      onPress={() => setOpen(true)}
      style={({ hovered, focused }: PressableState) => [
        styles.trigger,
        (hovered || focused) && {
          backgroundColor: theme.colors.surfaceContainerHigh,
        },
      ]}
    >
      <View
        style={[
          styles.swatch,
          {
            backgroundColor: value
              ? colorOf(theme, value)
              : theme.colors.surfaceContainerHighest,
          },
        ]}
      />
      <Typography
        variant="bodyMedium"
        style={{ color: theme.colors.onSurface }}
      >
        {value ? value.role : (label ?? "Choose a colour")}
      </Typography>
    </Pressable>
  );

  return (
    <Popover anchor={trigger} visible={open} onDismiss={() => setOpen(false)}>
      <View style={styles.panel}>
        <View style={styles.swatches}>
          {roles.map((role) => {
            const selected = value?.role === role;
            return (
              <Pressable
                key={role}
                accessibilityRole="button"
                accessibilityLabel={role}
                accessibilityState={{ selected }}
                onPress={() =>
                  onChange(variants ? { role, variant } : { role })
                }
                style={[
                  styles.swatch,
                  styles.choice,
                  {
                    backgroundColor: colorOf(theme, { role, variant }),
                    borderColor: selected
                      ? theme.colors.onSurface
                      : theme.colors.outlineVariant,
                  },
                ]}
              />
            );
          })}
          {tokens.map((token) => {
            const selected = value?.role === token;
            return (
              <Pressable
                key={token}
                accessibilityRole="button"
                accessibilityLabel={token}
                accessibilityState={{ selected }}
                onPress={() => onChange({ role: token })}
                style={[
                  styles.swatch,
                  styles.choice,
                  {
                    backgroundColor: colorOf(theme, { role: token }),
                    borderColor: selected
                      ? theme.colors.onSurface
                      : theme.colors.outlineVariant,
                  },
                ]}
              />
            );
          })}
        </View>
        {variants ? (
          <ChipGroup
            accessibilityLabel="Variant"
            options={VARIANTS}
            value={variant ?? "main"}
            required
            onChange={(next: string | null) => {
              if (!next) return;
              const chosen = next as ColorRef["variant"];
              setDraft(chosen);
              // A token has no variants: only a role's choice follows.
              if (value && roles.includes(value.role)) {
                onChange({ role: value.role, variant: chosen });
              }
            }}
          />
        ) : null}
        {value ? (
          <Button
            variant="text"
            iconName="close-circle-outline"
            onClick={() => {
              onChange(undefined);
              setOpen(false);
            }}
          >
            No colour
          </Button>
        ) : null}
      </View>
    </Popover>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    trigger: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
      paddingVertical: theme.spacing.s,
      paddingHorizontal: theme.spacing.m,
      borderRadius: theme.shape.small,
      borderWidth: 1,
      borderColor: theme.colors.outline,
    },
    swatch: {
      width: theme.spacing.l,
      height: theme.spacing.l,
      borderRadius: theme.shape.extraLarge,
    },
    choice: { borderWidth: 2 },
    panel: { padding: theme.spacing.m, gap: theme.spacing.m },
    swatches: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: theme.spacing.s,
      maxWidth: theme.spacing.xl * 8,
    },
  });

export default ColorRolePicker;
