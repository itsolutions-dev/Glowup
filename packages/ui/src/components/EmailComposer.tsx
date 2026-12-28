import { useMemo, useState, type ReactNode } from "react";
import { StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Button from "./Button";
import Chip from "./Chip";
import InputArea from "./InputArea";
import Menu from "./Menu";
import Input from "./Input";
import RecipientInput, { type RecipientRow } from "./RecipientInput";
import Select from "./Select";
import Typography from "./Typography";

export interface EmailTemplate {
  value: string;
  label: string;
}

/** Every text the composer draws. */
export interface EmailComposerLabels {
  /** The address line, «To». */
  to: string;
  subject: string;
  /** The template choice's placeholder, «Template». */
  template: string;
  /** The attach button, «Attach». */
  attach: string;
  /** The body's placeholder. */
  body: string;
  /** The recipients' placeholder. */
  recipients?: string;
}

export interface EmailComposerProps {
  /** The recipients, as addresses. */
  to: string[];
  /** Called with the new recipients; not needed with `readOnly`. */
  onToChange?: (value: string[]) => void;
  /** Cc and Bcc rows, as in `RecipientInput`. */
  cc?: RecipientRow;
  bcc?: RecipientRow;
  subject: string;
  /** Called with the new subject; not needed with `readOnly`. */
  onSubjectChange?: (value: string) => void;
  /** The ready-made messages to start from. */
  templates: EmailTemplate[];
  /** The chosen template's `value`, `null` for none. */
  template?: string | null;
  onTemplateChange: (value: string | null) => void;
  /** Pressing the attach button; the app opens its picker. */
  onAttach: () => void;
  /** The names of what is attached, as chips under the body. */
  attachments?: string[];
  /** The sender's signature, in the toolbar's corner: «signed Chiara Fanti». */
  signature: string;
  body: string;
  /** Called with the new text; not needed with `readOnly`. */
  onBodyChange?: (value: string) => void;
  labels: EmailComposerLabels;
  /**
   * A reply the app has drafted, shown for the person to send as it is: the address and subject are
   * text lines, the template is a pill that opens its menu (the first template stands for none, ticked
   * while nothing is chosen), and the body is text, with `labels.body` in its place while it is empty.
   * There is no field to type in. Defaults to `false`.
   */
  readOnly?: boolean;
  /** After the body: the send button, a counter. */
  footer?: ReactNode;
  style?: ViewStyle;
  testID?: string;
}

/**
 * Writes a message: the address line, the subject, a toolbar with a template
 * choice, an attach button and the sender's signature, and the body. It owns no
 * state, and sends nothing: `footer` is where the app puts its send button.
 */
const EmailComposer = ({
  to,
  onToChange = noop,
  cc,
  bcc,
  subject,
  onSubjectChange = noop,
  templates,
  template = null,
  onTemplateChange,
  onAttach,
  attachments,
  signature,
  body,
  onBodyChange = noop,
  labels,
  readOnly = false,
  footer,
  style,
  testID,
}: EmailComposerProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const [menuOpen, setMenuOpen] = useState(false);

  if (readOnly) {
    const chosen = templates.find((item) => item.value === template);
    const line = (label: string, text: string, key: string) => (
      <View style={styles.line}>
        <Typography
          variant="labelSmall"
          color="onSurfaceVariant"
          style={styles.lineLabel}
        >
          {label}
        </Typography>
        <Typography
          variant="bodyMedium"
          style={styles.lineText}
          testID={testID && `${testID}-${key}`}
        >
          {text}
        </Typography>
      </View>
    );
    return (
      <View testID={testID} style={[styles.root, style]}>
        {line(labels.to, to.join(", "), "to")}
        {line(labels.subject, subject, "subject")}
        <View style={styles.toolbar}>
          <Menu
            visible={menuOpen}
            onClose={() => setMenuOpen(false)}
            items={templates.map((item) => ({
              id: item.value,
              label: item.label,
            }))}
            selected={[chosen?.value ?? templates[0]?.value].filter(
              (value): value is string => value !== undefined,
            )}
            onClick={(item) => onTemplateChange(item.id)}
            anchor={
              <Button
                variant={chosen ? "tonal" : "outlined"}
                density="dense"
                iconName={menuOpen ? "chevron-up" : "chevron-down"}
                iconPosition="end"
                onClick={() => setMenuOpen((was) => !was)}
                style={{ borderRadius: theme.shape.extraLarge }}
                testID={testID && `${testID}-template`}
              >
                {chosen ? chosen.label : labels.template}
              </Button>
            }
          />
          <Button
            variant="outlined"
            density="dense"
            iconName="paperclip"
            onClick={onAttach}
            style={{ borderRadius: theme.shape.extraLarge }}
            testID={testID && `${testID}-attach`}
          >
            {labels.attach}
          </Button>
          <Typography
            variant="labelSmall"
            color="onSurfaceVariant"
            style={styles.signature}
          >
            {signature}
          </Typography>
        </View>
        <View style={styles.draft}>
          {body !== "" && (
            <Typography
              variant="bodyMedium"
              testID={testID && `${testID}-body`}
            >
              {body}
            </Typography>
          )}
          {body === "" && (
            <Typography
              variant="bodySmall"
              color="outline"
              style={{ opacity: 0.5 }}
            >
              {labels.body}
            </Typography>
          )}
          {!!attachments?.length && (
            <View style={styles.attachments}>
              {attachments.map((name) => (
                <Chip
                  key={name}
                  icon="paperclip"
                  size="small"
                  variant="outlined"
                  label={name}
                />
              ))}
            </View>
          )}
        </View>
        {footer}
      </View>
    );
  }

  return (
    <View testID={testID} style={[styles.root, style]}>
      <RecipientInput
        label={labels.to}
        placeholder={labels.recipients}
        value={to}
        onChange={onToChange}
        cc={cc}
        bcc={bcc}
        testID={testID && `${testID}-to`}
      />
      <View style={styles.subject}>
        <Input
          label={labels.subject}
          density="dense"
          value={subject}
          onChange={onSubjectChange}
          inputProps={{ testID: testID && `${testID}-subject` }}
        />
      </View>
      <View style={styles.toolbar}>
        <View style={styles.template}>
          <Select
            density="dense"
            placeholder={labels.template}
            options={templates}
            value={template}
            nullable
            onChange={onTemplateChange}
          />
        </View>
        <Button
          variant="outlined"
          iconName="paperclip"
          onClick={onAttach}
          testID={testID && `${testID}-attach`}
        >
          {labels.attach}
        </Button>
        <Typography
          variant="labelSmall"
          color="onSurfaceVariant"
          style={styles.signature}
        >
          {signature}
        </Typography>
      </View>
      <View style={styles.body}>
        <InputArea
          placeholder={labels.body}
          minRows={4}
          value={body}
          onChange={onBodyChange}
          inputProps={{ accessibilityLabel: labels.body }}
        />
        {!!attachments?.length && (
          <View style={styles.attachments}>
            {attachments.map((name) => (
              <Chip
                key={name}
                icon="paperclip"
                size="small"
                variant="outlined"
                label={name}
              />
            ))}
          </View>
        )}
      </View>
      {footer}
    </View>
  );
};

export default EmailComposer;

const noop = () => undefined;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    root: {
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
      borderRadius: theme.shape.medium,
      overflow: "hidden",
      backgroundColor: theme.colors.surface,
    },
    subject: {
      paddingHorizontal: theme.spacing.m,
      paddingVertical: theme.spacing.xs,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    toolbar: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s,
      paddingVertical: theme.spacing.s,
      paddingHorizontal: theme.spacing.m,
      backgroundColor: theme.colors.surfaceContainerLow,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    template: { minWidth: theme.spacing.xl * 6 },
    line: {
      flexDirection: "row",
      alignItems: "center",
      gap: theme.spacing.s + theme.spacing.xs,
      paddingVertical: theme.spacing.s + theme.spacing.xs / 2,
      paddingHorizontal: theme.spacing.m,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    lineLabel: { width: theme.spacing.l + theme.spacing.xs / 2 },
    lineText: { flex: 1 },
    draft: {
      minHeight: theme.spacing.xl * 3,
      padding: theme.spacing.m,
      gap: theme.spacing.s + theme.spacing.xs / 2,
    },
    signature: { marginLeft: "auto" },
    body: { padding: theme.spacing.m, gap: theme.spacing.s },
    attachments: { flexDirection: "row", flexWrap: "wrap" },
  });
