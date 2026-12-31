import React, { useContext } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import FormControlFrame, {
  FormControlContext,
} from "./internal/FormControlFrame";

/**
 * Reads the surrounding `FormControl` state. Returns `null` outside one, so a
 * component can stay usable standalone.
 */
export const useFormControl = () => useContext(FormControlContext);

export interface FormControlProps {
  children: React.ReactNode;
  label?: string;
  /** Supporting text below the control; hidden while `error` is set. */
  helperText?: string;
  /** Error text below the control. Its presence marks the group invalid. */
  error?: string;
  required?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Groups a label, a control and its supporting text, and shares the
 * invalid/disabled/required state with descendants via `useFormControl`.
 * Use it for controls that have no `label`/`error` props of their own —
 * Checkbox, Slider, a custom composite — so every field on a form lines up the
 * same way. On the web the label names the group around the control; on iOS and
 * Android give the control its own `accessibilityLabel`.
 */
const FormControl = ({
  children,
  label,
  helperText,
  error,
  required = false,
  disabled = false,
  style,
  testID,
}: FormControlProps) => (
  <FormControlFrame
    label={label}
    helperText={helperText}
    error={error}
    required={required}
    disabled={disabled}
    style={style}
    testID={testID}
  >
    {children}
  </FormControlFrame>
);

export default FormControl;
