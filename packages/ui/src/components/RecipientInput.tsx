import { useMemo, useState } from "react";
import { StyleSheet, TextInput, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Chip from "./Chip";
import Typography from "./Typography";

/** One more row of addresses (Cc, Bcc), with its own list. */
export interface RecipientRow {
  value: string[];
  onChange: (value: string[]) => void;
  /** The row's label. */
  label: string;
}

export interface RecipientInputProps {
  /** The addresses of the first row, in order. */
  value: string[];
  /** Called with the whole new list when an address is added or taken out. */
  onChange: (value: string[]) => void;
  /** The first row's label, «To». */
  label: string;
  /** A second row, «Cc», under the first. */
  cc?: RecipientRow;
  /** A third row, «Bcc». */
  bcc?: RecipientRow;
  placeholder?: string;
  /** Whether an address is well formed; the ones that are not are drawn as errors. Defaults to a plain `a@b.c` check. */
  validate?: (address: string) => boolean;
  disabled?: boolean;
  style?: ViewStyle;
  testID?: string;
}

const SEPARATORS = /[\s,;]+/;
const looksLikeAddress = (address: string) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(address);

interface RowProps {
  label: string;
  value: string[];
  onChange: (value: string[]) => void;
  placeholder?: string;
  validate: (address: string) => boolean;
  disabled: boolean;
  testID?: string;
}

const RecipientRowField = ({
  label,
  value,
  onChange,
  placeholder,
  validate,
  disabled,
  testID,
}: RowProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [draft, setDraft] = useState("");

  // Whatever was typed or pasted, cut at the separators and added once each.
  const commit = (text: string) => {
    const added = text
      .split(SEPARATORS)
      .filter((address) => address && !value.includes(address));
    setDraft("");
    if (added.length)
      onChange([...value, ...added.filter((a, i) => added.indexOf(a) === i)]);
  };

  return (
    <View style={styles.row}>
      <Typography
        variant="labelMedium"
        color="onSurfaceVariant"
        style={styles.label}
      >
        {label}
      </Typography>
      <View style={styles.entry}>
        {value.map((address, index) => (
          <Chip
            key={address}
            size="small"
            variant="tonal"
            tone={validate(address) ? undefined : "error"}
            label={address}
            disabled={disabled}
            onClose={() => onChange(value.filter((_, at) => at !== index))}
            testID={testID && `${testID}-chip-${index}`}
          />
        ))}
        <TextInput
          testID={testID && `${testID}-input`}
          accessibilityLabel={label}
          editable={!disabled}
          value={draft}
          placeholder={value.length ? undefined : placeholder}
          placeholderTextColor={theme.colors.onSurfaceVariant}
          autoCapitalize="none"
          autoCorrect={false}
          keyboardType="email-address"
          onChangeText={(text) =>
            SEPARATORS.test(text.slice(-1)) ? commit(text) : setDraft(text)
          }
          onSubmitEditing={() => commit(draft)}
          onBlur={() => commit(draft)}
          onKeyPress={({ nativeEvent }) => {
            if (nativeEvent.key === "Backspace" && !draft && value.length)
              onChange(value.slice(0, -1));
          }}
          style={styles.input}
        />
      </View>
    </View>
  );
};

/**
 * The address line of a message: each address becomes a chip when a comma, a
 * semicolon, a space or Enter ends it (or the field loses focus), a pasted list
 * is split into its addresses, Backspace on an empty field takes the last one
 * out, and an address that does not look like one is drawn as an error. `cc`
 * and `bcc` add rows of their own under it.
 */
const RecipientInput = ({
  value,
  onChange,
  label,
  cc,
  bcc,
  placeholder,
  validate = looksLikeAddress,
  disabled = false,
  style,
  testID,
}: RecipientInputProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const rows = [
    { key: "to", label, value, onChange },
    ...(cc ? [{ key: "cc", ...cc }] : []),
    ...(bcc ? [{ key: "bcc", ...bcc }] : []),
  ];
  return (
    <View testID={testID} style={[styles.column, style]}>
      {rows.map((row) => (
        <RecipientRowField
          key={row.key}
          label={row.label}
          value={row.value}
          onChange={row.onChange}
          placeholder={row.key === "to" ? placeholder : undefined}
          validate={validate}
          disabled={disabled}
          testID={testID && `${testID}-${row.key}`}
        />
      ))}
    </View>
  );
};

export default RecipientInput;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    column: {},
    row: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.s,
      paddingHorizontal: theme.spacing.m,
      paddingVertical: theme.spacing.xs,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    label: { minWidth: theme.spacing.l, paddingTop: theme.spacing.s },
    entry: {
      flex: 1,
      flexDirection: "row",
      flexWrap: "wrap",
      alignItems: "center",
    },
    input: {
      ...theme.typography.bodyMedium,
      flexGrow: 1,
      minWidth: theme.spacing.xl * 4,
      paddingVertical: theme.spacing.s,
      color: theme.colors.onSurface,
    },
  });
