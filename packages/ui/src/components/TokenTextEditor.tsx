import { forwardRef, useImperativeHandle, useMemo, useRef } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Chip from "./Chip";
import Typography from "./Typography";
import {
  splitTokens,
  type TokenTextEditorHandle,
  type TokenTextEditorProps,
} from "./TokenTextEditor.shared";

/**
 * Text with variables in it. Here (iOS and Android) the text is edited as it is
 * stored, `{Entity.Key}` placeholders included, and each variable it holds is
 * also a removable chip under the field: a `TextInput` cannot draw a chip
 * inside its text. On the web (`TokenTextEditor.web.tsx`) the variables are
 * chips in the text itself.
 */
const TokenTextEditor = forwardRef<TokenTextEditorHandle, TokenTextEditorProps>(
  (
    {
      value,
      onChange,
      tokens,
      label,
      placeholder,
      height = 160,
      disabled = false,
      style,
      testID,
    }: TokenTextEditorProps,
    ref,
  ) => {
    const { theme } = useTheme();
    const styles = useMemo(() => makeStyles(theme), [theme]);
    const input = useRef<TextInput>(null);
    const caret = useRef<{ start: number; end: number } | null>(null);
    const labelOf = useMemo(
      () => new Map(tokens.map((token) => [token.key, token.label])),
      [tokens],
    );

    useImperativeHandle(ref, () => ({
      insert: (key) => {
        const { start, end } = caret.current ?? {
          start: value.length,
          end: value.length,
        };
        const at = `{${key}}`;
        onChange(value.slice(0, start) + at + value.slice(end));
        const next = start + at.length;
        caret.current = { start: next, end: next };
        input.current?.focus();
      },
      focus: () => input.current?.focus(),
    }));

    // Taking a variable out: the nth placeholder of the text, by position.
    const remove = (nth: number) => {
      let seen = -1;
      onChange(
        splitTokens(value)
          .map((segment) =>
            segment.kind === "text"
              ? segment.text
              : ++seen === nth
                ? ""
                : `{${segment.key}}`,
          )
          .join(""),
      );
    };
    const held = splitTokens(value).filter(
      (segment) => segment.kind === "token",
    );

    return (
      <View testID={testID} style={[styles.column, style]}>
        {!!label && (
          <Typography variant="labelMedium" color="onSurfaceVariant">
            {label}
          </Typography>
        )}
        <TextInput
          ref={input}
          testID={testID && `${testID}-input`}
          accessibilityLabel={label}
          multiline
          editable={!disabled}
          value={value}
          placeholder={placeholder}
          placeholderTextColor={theme.colors.onSurfaceVariant}
          onChangeText={onChange}
          onSelectionChange={({ nativeEvent }) =>
            (caret.current = nativeEvent.selection)
          }
          style={[styles.input, { height }]}
        />
        {held.length > 0 && (
          <View style={styles.chips}>
            {held.map((segment, index) => (
              <Chip
                key={index}
                size="small"
                variant="tonal"
                color="primary"
                label={labelOf.get(segment.key) ?? segment.key}
                disabled={disabled}
                onClose={() => remove(index)}
                testID={testID && `${testID}-token-${index}`}
              />
            ))}
          </View>
        )}
      </View>
    );
  },
);
TokenTextEditor.displayName = "TokenTextEditor";

export default TokenTextEditor;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    column: { gap: theme.spacing.xs },
    input: {
      ...theme.typography.bodyLarge,
      color: theme.colors.onSurface,
      borderWidth: 1,
      borderColor: theme.colors.outline,
      borderRadius: theme.shape.small,
      padding: theme.spacing.m,
      textAlignVertical: "top",
    },
    chips: { flexDirection: "row", flexWrap: "wrap" },
  });
