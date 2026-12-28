import { useMemo, type ReactNode } from "react";
import { ScrollView, StyleSheet, View, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "../providers/ThemeProvider";
import Avatar from "./Avatar";
import Chip from "./Chip";
import Typography from "./Typography";

export interface MessageAttachment {
  name: string;
  /** The size, written as the caller wants it («2,4 MB»). */
  size?: string;
  /** Opens the attachment. */
  onClick?: () => void;
}

export interface MessageReply {
  /** Who answered. */
  who: string;
  when: string;
  body: string;
  /** Beside the author: a state chip, an action. */
  trailing?: ReactNode;
}

export interface MessageViewProps {
  /** The sender's name, who the avatar is drawn for. */
  from: string;
  /** What the avatar takes its initials from when `from` is not the right text for them (a name with a dash and a department). */
  avatarName?: string;
  /** The sender's address, after the name. */
  address?: string;
  /** When it arrived, written as the caller wants it. */
  when: string;
  subject: string;
  /** The text; a string with line breaks keeps them. An array is one paragraph each. */
  body: string | string[];
  /** Draws the last paragraph of `body` in the muted colour: the closing and the signature. */
  mutedLast?: boolean;
  attachments?: MessageAttachment[];
  /** The answers already given, under the message. */
  replies?: MessageReply[];
  /** Drawn between the header and the body: what the CRM did with the message. */
  banner?: ReactNode;
  /** Drawn after the replies: a composer opened in place. */
  children?: ReactNode;
  style?: ViewStyle;
  testID?: string;
}

/**
 * A received message, read: the sender's avatar, the subject, who it is from
 * and when, the text, its attachments as chips and the replies already sent as
 * a thread under it. `banner` and `children` hold what the app adds around it.
 */
const MessageView = ({
  from,
  avatarName,
  address,
  when,
  subject,
  body,
  mutedLast = false,
  attachments,
  replies,
  banner,
  children,
  style,
  testID,
}: MessageViewProps) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const paragraphs = Array.isArray(body) ? body : [body];

  return (
    <View testID={testID} style={[styles.root, style]}>
      <View style={styles.header}>
        <Avatar name={avatarName ?? from} size="medium" />
        <View style={styles.headline}>
          <Typography variant="titleMedium" numberOfLines={2}>
            {subject}
          </Typography>
          <Typography
            variant="bodySmall"
            color="onSurfaceVariant"
            numberOfLines={1}
          >
            {address ? `${from} · ${address}` : from}
          </Typography>
        </View>
        <Typography variant="bodySmall" color="onSurfaceVariant">
          {when}
        </Typography>
      </View>
      {banner}
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        testID={testID && `${testID}-body`}
      >
        {paragraphs.map((paragraph, index) => (
          <Typography
            key={index}
            variant="bodyMedium"
            color={
              mutedLast && index === paragraphs.length - 1
                ? "onSurfaceVariant"
                : undefined
            }
          >
            {paragraph}
          </Typography>
        ))}
        {!!attachments?.length && (
          <View style={styles.attachments}>
            {attachments.map((file) => (
              <Chip
                key={file.name}
                icon="paperclip"
                size="small"
                variant="outlined"
                label={file.size ? `${file.name} · ${file.size}` : file.name}
                onClick={file.onClick}
              />
            ))}
          </View>
        )}
        {replies?.map((reply, index) => (
          <View
            key={index}
            style={styles.reply}
            testID={testID && `${testID}-reply-${index}`}
          >
            <View style={styles.replyHead}>
              <Typography variant="labelMedium" color="primary">
                {reply.who}
              </Typography>
              <Typography variant="labelSmall" color="onSurfaceVariant">
                {reply.when}
              </Typography>
              <View style={styles.spacer} />
              {reply.trailing}
            </View>
            <Typography variant="bodyMedium" color="onSurfaceVariant">
              {reply.body}
            </Typography>
          </View>
        ))}
        {children}
      </ScrollView>
    </View>
  );
};

export default MessageView;

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    root: { flex: 1, minHeight: 0 },
    header: {
      flexDirection: "row",
      alignItems: "flex-start",
      gap: theme.spacing.m,
      paddingVertical: theme.spacing.m,
      paddingHorizontal: theme.spacing.l,
      borderBottomWidth: 1,
      borderBottomColor: theme.colors.outlineVariant,
    },
    headline: { flex: 1, minWidth: 0, gap: theme.spacing.xs / 2 },
    scroll: { flex: 1 },
    content: {
      gap: theme.spacing.m,
      paddingVertical: theme.spacing.m,
      paddingHorizontal: theme.spacing.l,
    },
    attachments: { flexDirection: "row", flexWrap: "wrap" },
    reply: {
      gap: theme.spacing.s,
      paddingLeft: theme.spacing.m,
      borderLeftWidth: 3,
      borderLeftColor: theme.colors.primaryContainer,
    },
    replyHead: {
      flexDirection: "row",
      alignItems: "baseline",
      gap: theme.spacing.s,
    },
    spacer: { flex: 1 },
  });
