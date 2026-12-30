import type { ReactNode } from "react";

/** Native has no document: overlays go through `Portal`. */
export const hasBodyPortal = (): boolean => false;

export const toBody = (node: ReactNode): ReactNode => node;
