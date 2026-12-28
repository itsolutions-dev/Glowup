import { useMemo, type ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Button from "./Button";
import IconButton from "./IconButton";

export interface RepeatableRowsProps<T> {
  rows: T[];
  /** Draws what a row holds (its fields); the remove button is added beside it. */
  renderRow: (row: T, index: number) => ReactNode;
  onAdd: () => void;
  /** Called with the index of the row to take out. */
  onRemove: (index: number) => void;
  /** The add button's label. */
  addLabel: string;
  /** The accessible name of each row's remove button. */
  removeLabel: string;
  /**
   * A row's identity across edits: without it a row is keyed by its index, and
   * the state of a field kept inside `renderRow` follows the position, not the row.
   */
  rowKey?: (row: T, index: number) => string | number;
  /** The rows that stay: below this count the remove buttons are disabled. Defaults to 0. */
  minRows?: number;
  /**
   * Whether a row can be taken out: for one that returns `false` no remove button is drawn. Every row can
   * when this is left out.
   */
  removable?: (row: T, index: number) => boolean;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A list of form rows the user adds to and takes from: the threshold bands of a
 * score factor, the phone numbers of a contact. It owns no data: the rows are
 * the caller's, `onAdd` and `onRemove` say what to change.
 */
const RepeatableRows = <T,>({
  rows,
  renderRow,
  onAdd,
  onRemove,
  addLabel,
  removeLabel,
  rowKey,
  minRows = 0,
  removable,
  style,
  testID,
}: RepeatableRowsProps<T>) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  return (
    <View style={[styles.column, style]} testID={testID}>
      {rows.map((row, index) => (
        <View
          key={rowKey ? rowKey(row, index) : index}
          style={styles.row}
          testID={testID && `${testID}-row-${index}`}
        >
          <View style={styles.content}>{renderRow(row, index)}</View>
          {(!removable || removable(row, index)) && (
            <IconButton
              icon="close"
              size="small"
              accessibilityLabel={removeLabel}
              title={removeLabel}
              disabled={rows.length <= minRows}
              onClick={() => onRemove(index)}
              testID={testID && `${testID}-remove-${index}`}
            />
          )}
        </View>
      ))}
      <Button
        variant="dashed"
        iconName="plus"
        onClick={onAdd}
        style={styles.add}
        testID={testID && `${testID}-add`}
      >
        {addLabel}
      </Button>
    </View>
  );
};

export default RepeatableRows;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    column: { gap: theme.spacing.s },
    row: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
    },
    content: { flex: 1, minWidth: 0 },
    add: { alignSelf: "stretch" },
  });
