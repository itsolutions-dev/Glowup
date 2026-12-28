import type { ViewStyle } from "react-native";
import Button from "./Button";
import { useTheme } from "../providers/ThemeProvider";

export interface SortButtonProps {
  /** What the list is sorted by: «Code». */
  label: string;
  /** `"asc"` draws an up arrow, `"desc"` a down one. */
  direction: "asc" | "desc";
  /** Called on a press: the caller flips the direction. */
  onToggle: () => void;
  /** Spoken in place of `label`, for a screen reader to say the direction. */
  accessibilityLabel?: string;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
}

/** The sort key of a list and its direction, as one outlined button: «Code ↑». */
const SortButton = ({
  label,
  direction,
  onToggle,
  accessibilityLabel,
  disabled = false,
  style,
  testID,
}: SortButtonProps) => {
  const { theme } = useTheme();
  return (
    <Button
      variant="outlined"
      density="dense"
      iconName={direction === "asc" ? "arrow-up" : "arrow-down"}
      iconPosition="end"
      disabled={disabled}
      onClick={onToggle}
      style={{ borderRadius: theme.shape.extraLarge, ...style }}
      accessibilityLabel={accessibilityLabel}
      testID={testID}
    >
      {label}
    </Button>
  );
};

export default SortButton;
