import { createContext, useContext, useEffect } from "react";

/**
 * Lets a row keep its hover-only actions on screen while an overlay opened
 * from them (a `Menu`, a `Popover`) is open: the pointer has left the row for
 * the overlay, but the actions it came from must stay.
 */
export const HoldOpenContext = createContext<((open: boolean) => void) | null>(
  null,
);

/** Reports an overlay as open to the row it was opened from, while `open`. */
export const useHoldOpen = (open: boolean) => {
  const hold = useContext(HoldOpenContext);
  useEffect(() => {
    if (!hold || !open) return;
    hold(true);
    return () => hold(false);
  }, [hold, open]);
};
