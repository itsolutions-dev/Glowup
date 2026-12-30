// What the app gives the builder (spec §12): it resolves data, runs actions
// and finds saved library widgets, so the package knows none of them.

import {
  createContext,
  useContext,
  type ComponentType,
  type ReactNode,
} from "react";
import type { DataEntry } from "./core/data";
import type { ActionRef, Binding, LayoutNode } from "./core/document";
import type { PropDescriptor } from "./core/props";

/**
 * Read once per object: `LayoutView` and the canvas keep each node's answers
 * (values, actions, availability, library widgets) for as long as the host
 * object and the theme stay the same. Give a new host when the data it
 * answers from changes (`useMemo` over that data), and not on every render,
 * which resolves every node again and gives every action a new function.
 */
export interface BuilderHost {
  /**
   * `undefined` (or null) is an absent value; so is one of a shape the prop
   * does not take (an object for a text, a text for a list).
   */
  resolveBinding(binding: Binding["$bind"]): unknown;
  actionAvailable(ref: ActionRef["$action"]): boolean;
  runAction(ref: ActionRef["$action"]): void;
  /**
   * The data the inspector offers: each data prop gets a picker of the
   * entries of the types it takes.
   */
  dataCatalog?: readonly DataEntry[];
  /**
   * Reads one `api` binding: `source` is a name of the app's closed list of
   * reads (one it does not know must reject), `params` are written values,
   * the page's already resolved. Asked once per source and parameters for the
   * life of a view; a rejection leaves the component in its empty state.
   */
  resolveApi?(
    source: string,
    params: Record<string, unknown>,
  ): Promise<unknown>;
  /** What the reads are read for (a branch, a tenant): a new one reads again. */
  apiScope?: string | number;
  /** A saved widget of the app's library, by a `Library` node's `ref`; synchronous, read once per host. */
  resolveLibrary?(ref: string | number): LayoutNode | null;
  /** The inspector's control for a `binding` prop; left out, a plain text box. */
  BindingField?: ComponentType<{
    value?: Binding;
    onChange(v?: Binding): void;
    prop: PropDescriptor;
  }>;
  /** The inspector's control for an `action` prop. */
  ActionField?: ComponentType<{
    value?: ActionRef;
    onChange(v?: ActionRef): void;
  }>;
}

/** A host that resolves nothing: bindings are absent, actions unavailable. */
export const emptyHost: BuilderHost = {
  resolveBinding: () => undefined,
  actionAvailable: () => false,
  runAction: () => {},
};

const BuilderHostContext = createContext<BuilderHost>(emptyHost);

export const BuilderHostProvider = ({
  host,
  children,
}: {
  host: BuilderHost;
  children?: ReactNode;
}) => (
  <BuilderHostContext.Provider value={host}>
    {children}
  </BuilderHostContext.Provider>
);

export const useBuilderHost = () => useContext(BuilderHostContext);
