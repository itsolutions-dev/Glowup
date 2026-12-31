import type { ReactNode } from "react";

/** A progress between 0 and 1; a value that is not a number (0 of 0) is 0. */
export const clampFraction = (progress: number | undefined) =>
  Math.min(1, Math.max(0, progress || 0));

/** Whether a progress label is text, which is drawn in the theme's type. */
export const isTextLabel = (node: ReactNode): node is string | number =>
  typeof node === "string" || typeof node === "number";

export const isEmptyLabel = (node: ReactNode) =>
  node === undefined || node === null || node === false || node === "";
