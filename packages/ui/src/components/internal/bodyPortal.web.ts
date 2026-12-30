import { createElement, type ReactNode } from "react";
import { createPortal } from "react-dom";

/** False in a server render, which has no document to portal into. */
export const hasBodyPortal = (): boolean => typeof document !== "undefined";

/**
 * Draws `node` at the end of the document, in a fixed layer above the page and
 * above react-native-web's modals (9999): a list row is a stacking context, so
 * nothing drawn inside one can rise above the row after it.
 */
export const toBody = (node: ReactNode): ReactNode =>
  createPortal(
    createElement(
      "div",
      {
        style: {
          position: "fixed",
          top: 0,
          left: 0,
          width: 0,
          height: 0,
          zIndex: 10000,
          pointerEvents: "none",
        },
      },
      node,
    ),
    document.body,
  );
