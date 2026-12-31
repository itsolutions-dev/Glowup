import { useId } from "react";
import { Platform } from "react-native";

/**
 * Ties a text field to the label drawn above it, on Android: TalkBack reads a
 * filled edit box as its text and drops its description, so only `labelFor`
 * (`accessibilityLabelledBy`) keeps the label in what it says. It replaces the
 * field's `accessibilityLabel` there, which TalkBack would say a second time
 * ("Username. Edit box for Username"): spread `input` after it. iOS and the
 * web read `accessibilityLabel`, and get no id: `useId()` must not reach their
 * output (see packages/ui/CLAUDE.md).
 */
export const useFieldLabel = () => {
  const id = useId();
  return Platform.OS === "android"
    ? {
        label: { nativeID: id },
        input: { accessibilityLabelledBy: id, accessibilityLabel: undefined },
      }
    : { label: {}, input: {} };
};

/**
 * What a screen reader on the web says of a field in error or required, whose
 * message and asterisk are only text beside it. iOS and Android have no such
 * state: there the error announces itself (`HelperText`).
 */
export const fieldAria = (error: unknown, required: boolean | undefined) =>
  Platform.OS === "web"
    ? {
        "aria-invalid": error ? true : undefined,
        "aria-required": required || undefined,
      }
    : null;
