import type { DataType } from "./data";

// What the inspector knows about one prop of a component: which control edits
// it, on which tab, and when it applies. Generated for the Glowup components
// (`npm run gen:props`), written by hand for an app's own.

/** The control the inspector draws for a prop. */
export type PropControl =
  | "text"
  | "number"
  | "boolean"
  | "select"
  | "color"
  | "icon"
  | "binding"
  | "action"
  | "json";

/** The inspector's tab: the data a component shows, how it looks, what it does. */
export type PropGroup = "data" | "look" | "actions";

export interface PropDescriptor {
  name: string;
  label: string;
  control: PropControl;
  group: PropGroup;
  /** The choices, valued as the component takes them: a string, a number, a boolean, an object. */
  options?: { value: unknown; label: string }[];
  default?: unknown;
  /**
   * The prop applies when, for every key, the value of that prop (its default
   * when unset) is one of the listed values. Left out, always.
   */
  appliesWhen?: Record<string, unknown[]>;
  /** Accepts a `$bind` to a field or an aggregate instead of a literal. */
  bindable?: boolean;
  /** The data types its picker offers; left out, told by the control and type. */
  accepts?: DataType[];
  /**
   * An `action` prop the component can do without: when the host cannot run
   * it the prop is left out and the node is still drawn, instead of being hidden.
   */
  optional?: boolean;
  /** The type as written in the component's props (`"filled" | "tonal"`), when known. */
  type?: string;
}

/** The roles a control's `color` can take (`ColorRole` in `@its/glowup-ui`). */
const ROLE_NAMES = [
  "primary",
  "secondary",
  "tertiary",
  "error",
  "success",
  "warning",
  "info",
  "neutral",
];

/**
 * A colour prop that takes a role's name (`ColorRole`, `ButtonColor`), not a
 * colour: a `{ role }` reaches it as the name, and it has no variants. Told
 * by its type, or, with none written, by options that are all role names.
 */
export const takesRoleName = (prop: PropDescriptor): boolean => {
  if (prop.type !== undefined) {
    return /\b(ColorRole|ButtonColor)\b/.test(prop.type);
  }
  const named = (prop.options ?? []).filter((option) => option.value !== "");
  return (
    named.length > 0 &&
    named.every((option) => ROLE_NAMES.includes(option.value as string))
  );
};
