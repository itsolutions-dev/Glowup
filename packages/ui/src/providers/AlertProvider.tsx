import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
  ReactNode,
} from "react";
import {
  Platform,
  Alert as RNAlert,
  AlertButton,
  View,
  Text,
  StyleSheet,
} from "react-native";
import { useTheme, Theme } from "./ThemeProvider";

import Dialog from "../components/Dialog/Dialog";
import Button from "../components/Button";
import { warnOnce } from "../components/internal/devWarning";

type ShowAlert = (
  title: string,
  message?: string,
  buttons?: AlertButton[],
) => void;

interface AlertConfig {
  title: string;
  message?: string;
  buttons: AlertButton[];
}

// The provider that `Alert()` reaches. A module-level reference rather than a
// context because `Alert` is called from outside React (a service, a catch
// block), exactly like react-native's own `Alert.alert`.
export const AlertProvider = ({ children }: { children: ReactNode }) => {
  // One alert at a time, the others wait their turn: a second Alert() must not
  // replace the first, whose buttons someone is waiting on.
  const [queue, setQueue] = useState<AlertConfig[]>([]);
  const visible = queue.length > 0;
  // The one on screen. An answered alert is still drawn while the dialog fades
  // out, and must not lose its message and its buttons as it goes.
  const [config, setConfig] = useState<AlertConfig>();
  if (visible && queue[0] !== config) setConfig(queue[0]);
  const messageId = useId();
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);

  const showAlert: ShowAlert = useCallback((title, message, buttons) => {
    setQueue((current) => [
      ...current,
      { title, message, buttons: buttons || [{ text: "OK" }] },
    ]);
  }, []);

  useEffect(() => {
    alertRef = showAlert;
    // The ones raised before this provider was there.
    pending.splice(0).forEach((args) => showAlert(...args));
    return () => {
      if (alertRef === showAlert) alertRef = undefined;
    };
  }, [showAlert]);

  const answer = (button?: AlertButton) => {
    // Fading out: the button is still focused, and Enter would answer twice.
    if (!visible) return;
    setQueue((current) => current.slice(1));
    button?.onPress?.();
  };
  const cancelButton = config?.buttons.find(({ style }) => style === "cancel");

  return (
    <>
      {children}
      {/* The Web-only Dialog Component */}
      {Platform.OS === "web" && (
        <Dialog
          visible={visible}
          title={config?.title}
          role="alertdialog"
          describedBy={config?.message ? messageId : undefined}
          initialFocus="actions"
          // Escape, like a native alert's dismissal, answers with the cancel
          // button. So does a click outside, except on a question that offers
          // no way to cancel: a stray click must not be the answer to it.
          onClose={() => answer(cancelButton)}
          disableBackdropClick={
            !cancelButton && (config?.buttons.length ?? 0) > 1
          }
          // The buttons are the way out, as in a native alert.
          closeIcon={false}
          actions={
            !config || config.buttons.length === 0 ? (
              <Button onClick={() => answer()}>OK</Button>
            ) : (
              config.buttons.map((button, index) => (
                <Button
                  key={index}
                  variant={button.style === "cancel" ? "text" : "filled"}
                  color={button.style === "destructive" ? "error" : "primary"}
                  onClick={() => answer(button)}
                >
                  {button.text}
                </Button>
              ))
            )
          }
        >
          <View nativeID={messageId} style={styles.messageContainer}>
            {!!config?.message && (
              <Text style={styles.message}>{config.message}</Text>
            )}
          </View>
        </Dialog>
      )}
    </>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    messageContainer: { alignItems: "center", width: "100%" },
    message: {
      ...theme.typography.bodyLarge,
      color: theme.colors.onSurfaceVariant,
      textAlign: "center",
      paddingHorizontal: theme.spacing.s,
    },
  });

let alertRef: ShowAlert | undefined;
/** Web alerts raised before an `AlertProvider` mounted: it shows them when it does. */
const pending: Parameters<ShowAlert>[] = [];

export const Alert: ShowAlert = (title, message, buttons) => {
  // On iOS and Android it is the system's own alert, which needs no provider.
  if (Platform.OS !== "web") {
    RNAlert.alert(title, message, buttons);
  } else if (alertRef) {
    alertRef(title, message, buttons);
  } else {
    warnOnce(
      "Alert() on the web needs an AlertProvider: the alert waits, unseen, until one mounts.",
    );
    pending.push([title, message, buttons]);
  }
};

/**
 * @deprecated `AlertProvider` now wires up `Alert()` by itself. This renders
 * its children unchanged and will be removed in a later release.
 */
export const AlertProviderWrapper = ({ children }: { children: ReactNode }) => (
  <>{children}</>
);
