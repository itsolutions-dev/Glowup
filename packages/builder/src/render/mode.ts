// Whether the tree being drawn is live in an app or inert on the editor's
// canvas: a component of an app's own reads it to show sample data in the
// editor and the real data in the app.

import { createContext, useContext } from "react";

export type BuilderMode = "view" | "edit";

const BuilderModeContext = createContext<BuilderMode>("view");

export const BuilderModeProvider = BuilderModeContext.Provider;

/** `"view"` under `LayoutView`, `"edit"` on the editor's canvas. */
export const useBuilderMode = (): BuilderMode => useContext(BuilderModeContext);
