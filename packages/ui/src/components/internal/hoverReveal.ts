import { useCallback, useState } from "react";
import { Platform } from "react-native";
import { focusVisible } from "./focusVisible";

/**
 * What a row needs to show actions only while it is used: they are shown
 * while the pointer or the keyboard focus is in the row, or an overlay opened
 * from them (a `Menu`) is open (`hold`, to put in `HoldOpenContext`); always
 * where nothing can hover (a phone, a tablet). Spread `hoverProps` on the
 * row's outer view; they are undefined off the web and while `enabled` is false.
 * `active` is `shown` without the touch case: the pointer or the focus is in.
 */
export const useHoverReveal = (enabled: boolean) => {
  const web = Platform.OS === "web";
  const [over, setOver] = useState(false);
  const [focusIn, setFocusIn] = useState(false);
  const [held, setHeld] = useState(0);
  const hold = useCallback(
    (open: boolean) => setHeld((n) => n + (open ? 1 : -1)),
    [],
  );
  const canHover =
    web &&
    ((typeof window !== "undefined" &&
      window.matchMedia?.("(hover: hover)")?.matches) ??
      true);
  // Pointer or keyboard focus in the row, or an overlay opened from it: true
  // only where a pointer can say so, unlike `shown`.
  const active = over || focusIn || held > 0;
  const shown = !canHover || active;
  const hoverProps =
    enabled && web
      ? {
          onPointerEnter: () => setOver(true),
          onPointerLeave: () => setOver(false),
          // Keyboard focus only: a click leaves focus in the row but is no reason to keep the actions.
          onFocus: () => setFocusIn(focusVisible(true)),
          onBlur: (event: unknown) => {
            // Focus moving inside the row is not leaving it.
            const { currentTarget, relatedTarget } = event as {
              currentTarget?: Element;
              relatedTarget?: Element | null;
            };
            if (!currentTarget?.contains?.(relatedTarget ?? null))
              setFocusIn(false);
          },
        }
      : undefined;
  return { shown, active, hold, hoverProps };
};
