import { useState } from "react";
import type { ViewStyle } from "react-native";
import Button from "./Button";
import Menu, { type MenuItem } from "./Menu";
import { useTheme } from "../providers/ThemeProvider";

export interface FilterDropdownOption {
  /** What `onChange` reports. */
  value: string;
  label: string;
}

export interface FilterDropdownChipProps {
  /** The filter's name, drawn on the pill: «Branch». */
  label: string;
  options: FilterDropdownOption[];
  /** The chosen option's `value`, or `null` / left out for none. */
  value?: string | null;
  /**
   * Called with the chosen `value`, or with `null` when the chosen option is the
   * one already set: choosing it again clears the filter.
   */
  onChange: (value: string | null) => void;
  disabled?: boolean;
  /**
   * A smaller pill for a filter bar of dense rows: the name in the regular `bodySmall` type with a 14 px chevron,
   * in place of the button's own label, neutral (`onSurfaceVariant`) while no option is set, 28 px high and with no outer margin (the bar's own gap
   * spaces it). Defaults to `false`.
   */
  compact?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A filter pill with a chevron that opens a single-choice menu: outlined while
 * no option is set, tonal and carrying the option once one is.
 */
const FilterDropdownChip = ({
  label,
  options,
  value = null,
  onChange,
  disabled = false,
  compact = false,
  style,
  testID,
}: FilterDropdownChipProps) => {
  const { theme } = useTheme();
  const [open, setOpen] = useState(false);
  const chosen = options.find((option) => option.value === value);
  // A compact pill at rest is neutral; the accent is for a pill carrying a choice.
  const quiet = compact && !chosen ? theme.colors.onSurfaceVariant : undefined;

  const items: MenuItem[] = options.map((option) => ({
    id: option.value,
    label: option.label,
  }));

  return (
    <Menu
      visible={open}
      onClose={() => setOpen(false)}
      items={items}
      selected={chosen ? [chosen.value] : []}
      onClick={(item) => onChange(item.id === chosen?.value ? null : item.id)}
      anchor={
        <Button
          variant={chosen ? "tonal" : "outlined"}
          density="dense"
          iconName={open ? "chevron-up" : "chevron-down"}
          iconPosition="end"
          size={compact ? theme.spacing.m - theme.spacing.xs / 2 : undefined}
          labelStyle={
            compact
              ? { ...theme.typography.bodySmall, color: quiet }
              : undefined
          }
          iconStyle={quiet ? { color: quiet } : undefined}
          disabled={disabled}
          onClick={() => setOpen((was) => !was)}
          style={{
            borderRadius: theme.shape.extraLarge,
            ...(compact && {
              margin: 0,
              paddingVertical: theme.spacing.xs * 1.25,
            }),
            ...style,
          }}
          accessibilityLabel={chosen ? `${label}: ${chosen.label}` : label}
          testID={testID}
        >
          {chosen ? `${label} · ${chosen.label}` : label}
        </Button>
      }
    />
  );
};

export default FilterDropdownChip;
