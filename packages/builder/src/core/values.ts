// The marked values of a node (spec §12): a binding, an action, a theme
// colour. `resolveProps` turns them into what the component takes, with the
// host's answers; a node the host cannot serve comes back hidden. Pure: no
// React, no React Native.

import { colorOf, type ColorRef, type Theme } from "@its/glowup-ui";
import type { BuilderHost } from "../BuilderHost";
import type { ActionRef, Binding, LayoutNode, TabPanel } from "./document";
import { takesRoleName, type PropDescriptor } from "./props";
import { entryFor } from "./registry";

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const onlyKey = (value: unknown, key: string): value is Record<string, any> => {
  if (!isObject(value)) return false;
  const keys = Object.keys(value);
  return keys.length === 1 && keys[0] === key;
};

export const isBinding = (value: unknown): value is Binding =>
  onlyKey(value, "$bind") && isObject(value.$bind);

export const isActionRef = (value: unknown): value is ActionRef =>
  onlyKey(value, "$action") &&
  isObject(value.$action) &&
  typeof value.$action.use === "string";

export const isColorRef = (value: unknown): value is ColorRef =>
  isObject(value) &&
  typeof value.role === "string" &&
  Object.keys(value).every((key) => key === "role" || key === "variant");

/**
 * What a colour reference gives a prop: a prop that takes a role's name
 * (`ColorRole`, `ButtonColor`) gets the name, any other the theme's colour.
 * The document keeps the reference either way, never a colour value.
 */
export const colorForProp = (
  theme: Theme,
  ref: ColorRef,
  prop?: PropDescriptor,
): string => (prop && takesRoleName(prop) ? ref.role : colorOf(theme, ref));

/** Something a component draws as text: a string, or a finite number. */
const isText = (value: unknown): value is string | number =>
  typeof value === "string" ||
  (typeof value === "number" && Number.isFinite(value));

/**
 * A written type's union, split at its top level: `string | string[]` is two
 * members, `(string | number)[]` one.
 */
const members = (type: string): string[] => {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < type.length; i++) {
    const char = type[i];
    if ("([{<".includes(char)) depth += 1;
    // The arrow of a function type closes nothing.
    else if (")]}".includes(char) || (char === ">" && type[i - 1] !== "=")) {
      depth -= 1;
    } else if (char === "|" && depth === 0) {
      out.push(type.slice(start, i).trim());
      start = i + 1;
    }
  }
  out.push(type.slice(start).trim());
  return out.filter((member) => member !== "");
};

/**
 * The kinds of JSON value a written type takes (`"array"`, `"string"`,
 * `"object"`…); null when it takes any (`any`, a type parameter).
 */
const kindsOf = (type: string): Set<string> | null => {
  const kinds = new Set<string>();
  for (const raw of members(type)) {
    const member = raw.replace(/^readonly\s+/, "");
    if (/\[\]$/.test(member) || /^(Readonly)?Array</.test(member)) {
      kinds.add("array");
    } else if (member === "string" || /^["'`]/.test(member)) {
      kinds.add("string");
    } else if (member === "number" || /^-?\d/.test(member)) {
      kinds.add("number");
    } else if (/^(boolean|true|false)$/.test(member)) {
      kinds.add("boolean");
    } else if (/^(any|unknown|[A-Z])$/.test(member)) {
      return null;
    } else if (member !== "null" && member !== "undefined") {
      kinds.add("object");
    }
  }
  return kinds;
};

const kindOf = (value: unknown): string =>
  Array.isArray(value) ? "array" : value === null ? "null" : typeof value;

/**
 * Whether a bound value is of the shape its prop takes, by the descriptor's
 * control and written type: a text gets a string or a number, a list a list,
 * and so on. One that is not is absent: a component is never handed an
 * object to draw as text, or a text to map over. A prop with no descriptor,
 * or a `binding` one (the component reads the host's shape itself), takes
 * any value but null.
 */
const fitsProp = (
  prop: PropDescriptor | undefined,
  value: unknown,
): boolean => {
  if (value === null || value === undefined) return false;
  if (!prop) return true;
  switch (prop.control) {
    case "text":
      return isText(value);
    case "number":
      return typeof value === "number" && Number.isFinite(value);
    case "boolean":
      return typeof value === "boolean";
    case "icon":
      return typeof value === "string";
    case "color":
      return typeof value === "string" || isColorRef(value);
    case "select":
      return prop.options
        ? prop.options.some((option) => option.value === value)
        : ["string", "number", "boolean"].includes(typeof value);
    case "json": {
      const kinds =
        prop.type !== undefined
          ? kindsOf(prop.type)
          : prop.default !== undefined
            ? new Set([kindOf(prop.default)])
            : null;
      if (typeof value === "function") return false;
      if (typeof value === "number" && !Number.isFinite(value)) return false;
      return !kinds || kinds.has(kindOf(value));
    }
    default:
      return true;
  }
};

/** The host's value; one that throws is an absent one (the page is never broken by its host). */
const ask = (host: BuilderHost, binding: Binding["$bind"]): unknown => {
  try {
    return host.resolveBinding(binding);
  } catch {
    return undefined;
  }
};

/**
 * A tab's badge as the tab shows it: the written one, or the host's answer to
 * its binding (a text or a number; anything else is none). `placeholder`
 * stands in for a binding on the canvas, which asks the host for nothing.
 */
export const badgeOf = (
  badge: TabPanel["badge"],
  host: BuilderHost,
  placeholder?: string,
): string | number | undefined => {
  if (!isBinding(badge)) {
    return isText(badge) ? badge : undefined;
  }
  if (placeholder !== undefined) return placeholder;
  const resolved = ask(host, badge.$bind);
  return isText(resolved) ? resolved : undefined;
};

/** Whether the host can run the action; one that throws cannot. */
const available = (host: BuilderHost, ref: ActionRef["$action"]): boolean => {
  try {
    return host.actionAvailable(ref);
  } catch {
    return false;
  }
};

/**
 * The node's props and text with every marked value resolved: a binding to the
 * host's value (a prop it finds absent, null or not of the shape the prop
 * takes is left out: `fitsProp`), an action to a function that runs it, a
 * colour reference to what its prop takes (`colorForProp`). `hidden` when an
 * action is unavailable, a bound text is absent (null, or not a string or a
 * number), or a rule hides the node. A host that throws answers nothing: its
 * values are absent, its actions unavailable, its predicates false.
 */
export const resolveProps = (
  node: LayoutNode,
  host: BuilderHost,
  theme: Theme,
): { props: Record<string, unknown>; text?: string; hidden: boolean } => {
  let hidden = false;
  const props: Record<string, unknown> = {};
  const described = entryFor(node.type)?.props ?? [];
  const descriptor = (name: string) =>
    described.find((prop) => prop.name === name);
  // A node from outside the document's type (a host's library widget) may lack its props.
  for (const [name, value] of Object.entries(node.props ?? {})) {
    if (isBinding(value)) {
      const resolved = ask(host, value.$bind);
      const prop = descriptor(name);
      if (fitsProp(prop, resolved)) {
        props[name] =
          prop?.control === "color" && isColorRef(resolved)
            ? colorForProp(theme, resolved, prop)
            : resolved;
      }
    } else if (isActionRef(value)) {
      const ref = value.$action;
      if (available(host, ref)) props[name] = () => host.runAction(ref);
      else if (!descriptor(name)?.optional) hidden = true;
    } else if (isColorRef(value)) {
      props[name] = colorForProp(theme, value, descriptor(name));
    } else {
      props[name] = value;
    }
  }

  let text: string | undefined;
  if (isBinding(node.text)) {
    const resolved = ask(host, node.text.$bind);
    if (isText(resolved)) text = String(resolved);
    else hidden = true;
  } else {
    text = node.text;
  }

  for (const rule of Array.isArray(node.rules) ? node.rules : []) {
    if (!isObject(rule)) continue;
    const holds = ask(host, { kind: "predicate", when: rule.when }) === true;
    if (!holds) continue;
    if (rule.color) {
      props.color = colorForProp(theme, rule.color, descriptor("color"));
    }
    if (rule.hidden) hidden = true;
  }

  return text === undefined ? { props, hidden } : { props, text, hidden };
};
