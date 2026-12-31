import React, { createContext, useMemo } from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { Theme, useTheme } from "../../providers/ThemeProvider";
import HelperText from "../HelperText";
import type { FormControlProps } from "../FormControl";

export interface FormControlState {
  invalid: boolean;
  disabled: boolean;
  required: boolean;
}

export const FormControlContext = createContext<FormControlState | null>(null);

export interface FormControlFrameProps extends FormControlProps {
  /** Dims the control when `disabled`. Off for a control that dims itself, or it would be dimmed twice. */
  dims?: boolean;
  /** Names the control's group by `label` on the web. Off for a control that is a named group already. */
  group?: boolean;
}

/** What `FormControl` draws, with the two switches `FormField` and `CheckboxGroup` need and an app does not. */
const FormControlFrame = ({
  children,
  label,
  helperText,
  error,
  required = false,
  disabled = false,
  style,
  testID,
  dims = true,
  group = true,
}: FormControlFrameProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const state = useMemo<FormControlState>(
    () => ({ invalid: !!error, disabled, required }),
    [error, disabled, required],
  );

  return (
    <FormControlContext.Provider value={state}>
      <View style={[styles.wrapper, style]} testID={testID}>
        {!!label && (
          <Text
            style={[
              theme.typography.bodySmall,
              styles.label,
              {
                color: error
                  ? theme.colors.error
                  : theme.colors.onSurfaceVariant,
              },
            ]}
          >
            {required ? `${label} *` : label}
          </Text>
        )}

        {/* Dimmed and out of reach of touches: it only dimmed. Out of the
            keyboard's Tab order too when the child gets `disabled` itself, as
            `FormField` hands it. */}
        <View
          style={disabled && dims && styles.disabled}
          pointerEvents={disabled ? "none" : "auto"}
          // The label is text beside the control: the group ties the two.
          {...(Platform.OS === "web" &&
            group &&
            !!label && { role: "group", accessibilityLabel: label })}
        >
          {children}
        </View>

        {!!(error || helperText) && (
          <HelperText type={error ? "error" : "info"} disabled={disabled}>
            {error || helperText}
          </HelperText>
        )}
      </View>
    </FormControlContext.Provider>
  );
};

export default FormControlFrame;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    wrapper: { marginBottom: theme.spacing.m, width: "100%" },
    label: { marginBottom: theme.spacing.xs, marginLeft: theme.spacing.xs },
    disabled: { opacity: 0.38 },
  });
