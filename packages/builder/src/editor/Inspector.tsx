// The inspector's controls (spec §13): one per prop descriptor of a tab
// (data, look, actions), drawn with the library's inputs — a theme colour
// with ColorRolePicker, an icon with IconPicker, a binding and an action with
// the fields the app gives its host. A prop set back to its default is not
// stored, and a prop that does not apply (`appliesWhen`) is not shown.

import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  ColorRolePicker,
  IconPicker,
  Input,
  InputArea,
  NumberField,
  Select,
  Switch,
  Typography,
  themeRoles,
  useTheme,
  type ColorRef,
  type Theme,
} from "@its/glowup-ui";

import { useBuilderHost } from "../BuilderHost";
import type { LayoutNode } from "../core/document";
import {
  takesRoleName,
  type PropControl,
  type PropDescriptor,
  type PropGroup,
} from "../core/props";
import { entryFor } from "../core/registry";
import { isActionRef, isBinding, isColorRef } from "../core/values";
import { useLabels, type EditorLabels, type JsonKind } from "./labels";

const same = (a: unknown, b: unknown) =>
  JSON.stringify(a) === JSON.stringify(b);

/** A prop named for a colour: written as text by its component, chosen as a theme role here. */
const COLOUR_NAME = /color|colour|tone|background/i;

/** The control a prop is drawn with. */
export const controlOf = (prop: PropDescriptor): PropControl =>
  prop.control === "text" && COLOUR_NAME.test(prop.name)
    ? "color"
    : prop.control;

/**
 * Whether a prop applies: for every key of its `appliesWhen`, that prop's
 * value (its default when unset) is one listed, `null` standing for unset.
 */
const applies = (
  prop: PropDescriptor,
  props: Record<string, unknown>,
  all: PropDescriptor[],
) =>
  Object.entries(prop.appliesWhen ?? {}).every(([key, allowed]) => {
    const value = props[key] ?? all.find((one) => one.name === key)?.default;
    return allowed.some((one) =>
      one === null ? value === undefined : same(one, value),
    );
  });

/**
 * The props the inspector shows for `node` on a tab: not `children` (the
 * Content section owns a text) nor, for a field in a Form, `required` (its
 * Field section's rule sets it).
 */
export const inspectorProps = (
  node: LayoutNode,
  group: PropGroup,
): PropDescriptor[] => {
  const all = (entryFor(node.type)?.props ?? []).filter(
    (prop) =>
      prop.name !== "children" && !(node.field && prop.name === "required"),
  );
  return all.filter(
    (prop) => prop.group === group && applies(prop, node.props, all),
  );
};

const kindOf = (value: unknown): JsonKind =>
  Array.isArray(value)
    ? "array"
    : value === null
      ? "null"
      : (typeof value as JsonKind);

/**
 * Typed JSON checked against the value it replaces: the reason it is refused,
 * or the value. A list keeps the kind of its items: a Select's options given
 * `[null]` would break the component, and the page.
 */
export const readJson = (
  text: string,
  current: unknown,
  labels: EditorLabels,
): { problem: string } | { value: unknown } => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    return { problem: labels.notJson };
  }
  const item = Array.isArray(current) ? current[0] : undefined;
  if (
    item !== undefined &&
    Array.isArray(parsed) &&
    parsed.some((one) => kindOf(one) !== kindOf(item))
  ) {
    return { problem: labels.everyItem(kindOf(item)) };
  }
  if (current !== undefined && kindOf(parsed) !== kindOf(current)) {
    return { problem: labels.expected(kindOf(current)) };
  }
  return { value: parsed };
};

/**
 * A field that keeps what was typed while it is refused: `commit` applies the
 * text and returns why it could not, or null. A new value from outside (an
 * undo, another node) replaces the text.
 */
export const DraftField = ({
  label,
  value,
  commit,
  area = false,
  onLeave = false,
}: {
  label: string;
  value: string;
  commit: (text: string) => string | null;
  area?: boolean;
  /**
   * Commit when the field is left (or Enter is pressed), not on every
   * keystroke: a position typed digit by digit would otherwise place the node
   * at every number on the way ("1", then "10") and push others for nothing.
   */
  onLeave?: boolean;
}) => {
  const [text, setText] = useState(value);
  const [problem, setProblem] = useState<string | null>(null);
  // A new value from outside replaces the text (React's "adjusting state
  // when a prop changes": during the render, not in an effect).
  const [seen, setSeen] = useState(value);
  if (seen !== value) {
    setSeen(value);
    setText(value);
    setProblem(null);
  }
  const onChange = (next: string) => {
    setText(next);
    setProblem(onLeave ? null : commit(next));
  };
  const leave = () => {
    const why = commit(text);
    setProblem(why);
    // Applied, or nothing to apply: the field shows the stored value again
    // (a changed one arrives as a new value and replaces it anyway).
    if (!why) setText(value);
  };
  return area ? (
    <InputArea
      label={label}
      value={text}
      onChange={onChange}
      error={problem ?? undefined}
      minRows={3}
    />
  ) : (
    <Input
      label={label}
      value={text}
      onChange={onChange}
      error={problem ?? undefined}
      {...(onLeave
        ? { onBlur: leave, inputProps: { onSubmitEditing: leave } }
        : {})}
    />
  );
};

/** A value as JSON, refused when it is not JSON of the kind it replaces; emptied, unset. */
export const JsonField = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: unknown;
  onChange: (value: unknown) => void;
}) => {
  const labels = useLabels();
  return (
    <DraftField
      area
      label={label}
      value={value === undefined ? "" : JSON.stringify(value, null, 2)}
      commit={(text) => {
        if (text.trim() === "") {
          onChange(undefined);
          return null;
        }
        const read = readJson(text, value, labels);
        if ("problem" in read) return read.problem;
        onChange(read.value);
        return null;
      }}
    />
  );
};

/** A theme's colour token names. */
const tokensOf = (theme: Theme) => {
  const colors = theme.colors as unknown as Record<string, unknown>;
  return Object.keys(colors).filter((name) => typeof colors[name] === "string");
};

/** The theme's roles, `primary` first. */
const rolesOf = (theme: Theme) => {
  const roles = themeRoles(theme);
  return roles.includes("primary")
    ? ["primary", ...roles.filter((role) => role !== "primary")]
    : roles;
};

/** What the colour control offers a prop: roles, tokens, whether variants. */
interface ColourChoices {
  roles: string[];
  tokens: string[];
  variants: boolean;
}

/**
 * The colour control's choices for `prop`, or null when its options are not
 * colours (`"standard" | "vibrant"`, `true`): a select draws it then. A
 * prop that takes a role's name is offered its own roles and no variant; any
 * other, every role with its variants and the theme tokens its options name
 * (`surface`, `outline`). A colour value among the options is not offered:
 * a document names theme colours, never values.
 */
export const colourChoices = (
  prop: PropDescriptor,
  theme: Theme,
): ColourChoices | null => {
  const tokens = tokensOf(theme);
  const named = (prop.options ?? [])
    .map((option) => option.value)
    .filter((value) => value !== "");
  const colour = (value: unknown) =>
    typeof value === "string" &&
    (tokens.includes(value) || value.startsWith("#"));
  if (!named.every(colour)) return null;
  const roles = rolesOf(theme);
  if (takesRoleName(prop)) {
    const own = named.filter((value): value is string =>
      tokens.includes(value as string),
    );
    return { roles: own.length > 0 ? own : roles, tokens: [], variants: false };
  }
  return {
    roles,
    tokens: named.filter(
      (value): value is string =>
        tokens.includes(value as string) && !roles.includes(value as string),
    ),
    variants: true,
  };
};

/**
 * Whether `value` is the prop's default: the same JSON, or a colour reference
 * to the main variant of the role the default names (`{ role: "primary" }`
 * for `"primary"`).
 */
export const isDefaultValue = (value: unknown, prop: PropDescriptor) =>
  same(value, prop.default) ||
  (isColorRef(value) &&
    (value.variant ?? "main") === "main" &&
    value.role === prop.default);

type Styles = ReturnType<typeof makeStyles>;

/** A control with its label above it, for those that have none of their own. */
const Captioned = ({
  label,
  children,
  styles,
}: {
  label: string;
  children: React.ReactNode;
  styles: Styles;
}) => (
  <View style={styles.field}>
    <Typography variant="labelMedium" color="onSurfaceVariant">
      {label}
    </Typography>
    {children}
  </View>
);

/**
 * A value that can be bound: with the host's field, a switch between the
 * value typed in (`children`) and one bound to the app's data. Switched on,
 * what the host's field returns is stored; off, the binding goes and the
 * value is back to its default. Without the host's field, the value alone.
 */
export const Bindable = ({
  label,
  prop,
  stored,
  onChange,
  children,
}: {
  label: string;
  prop: PropDescriptor;
  stored: unknown;
  /** The new binding; `undefined` when it is switched off. */
  onChange: (value: unknown) => void;
  children: React.ReactNode;
}) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { BindingField } = useBuilderHost();
  const labels = useLabels();
  // Switched on, before the host's field has returned a binding.
  const [wanted, setWanted] = useState(false);
  if (!BindingField) return <>{children}</>;
  const bound = isBinding(stored) || wanted;
  return (
    <View style={styles.field}>
      <View style={styles.row}>
        <Typography
          variant="labelMedium"
          color="onSurfaceVariant"
          style={styles.grow}
        >
          {labels.bind(label)}
        </Typography>
        <Switch
          accessibilityLabel={labels.bind(label)}
          value={bound}
          onChange={(on: boolean) => {
            setWanted(on);
            if (!on && isBinding(stored)) onChange(undefined);
          }}
        />
      </View>
      {bound ? (
        <BindingField
          prop={prop}
          value={isBinding(stored) ? stored : undefined}
          onChange={onChange}
        />
      ) : (
        children
      )}
    </View>
  );
};

/** A number with no default: emptied, the prop is unset (NumberField cannot be emptied). */
const OptionalNumber = ({
  label,
  value,
  onChange,
}: {
  label: string;
  value: unknown;
  onChange: (value: number | undefined) => void;
}) => {
  const labels = useLabels();
  return (
    <DraftField
      label={label}
      value={typeof value === "number" ? String(value) : ""}
      onLeave
      commit={(text) => {
        if (text.trim() === "") {
          onChange(undefined);
          return null;
        }
        const n = Number(text);
        if (!Number.isFinite(n)) return labels.notNumber;
        onChange(n);
        return null;
      }}
    />
  );
};

/**
 * The control of a value typed in, by the prop's control. A select keeps its
 * options' own values (a number, a boolean, an object), and a select with no
 * default offers to unset the prop.
 */
const Literal = ({
  prop,
  control,
  stored,
  onChange,
  styles,
}: {
  prop: PropDescriptor;
  control: PropControl;
  stored: unknown;
  onChange: (value: unknown) => void;
  styles: Styles;
}) => {
  const { theme } = useTheme();
  const host = useBuilderHost();
  const labels = useLabels();
  const value = stored ?? prop.default;
  const { label } = prop;
  const colours = useMemo(
    () => (control === "color" ? colourChoices(prop, theme) : null),
    [control, prop, theme],
  );

  switch (control === "color" && !colours ? "select" : control) {
    case "number":
      return prop.default === undefined ? (
        <OptionalNumber label={label} value={value} onChange={onChange} />
      ) : (
        <NumberField
          label={label}
          value={typeof value === "number" ? value : 0}
          onChange={onChange}
        />
      );
    case "boolean":
      return (
        <View style={styles.row}>
          <Typography variant="bodyMedium" style={styles.grow}>
            {label}
          </Typography>
          <Switch
            accessibilityLabel={label}
            value={value === true}
            onChange={onChange}
          />
        </View>
      );
    case "select": {
      const given = prop.options ?? [];
      // A prop with no default can go back to unset, unless an option already does.
      const choices =
        prop.default === undefined &&
        !given.some((option) => option.value === undefined)
          ? [{ value: undefined, label: labels.unset }, ...given]
          : given;
      const picked = choices.findIndex((option) =>
        value === undefined
          ? option.value === undefined
          : option.value !== undefined && same(option.value, value),
      );
      return (
        <Select
          label={label}
          // Keyed by position: the values themselves may be objects.
          options={choices.map((option, i) => ({
            id: String(i),
            label: option.label,
            value: String(i),
          }))}
          value={picked < 0 ? null : String(picked)}
          onChange={(key: string | null) =>
            onChange(key === null ? undefined : choices[Number(key)]?.value)
          }
        />
      );
    }
    case "color": {
      const { roles, tokens, variants } = colours as ColourChoices;
      // A value that is no role nor token still shows, by its name, to be cleared.
      const ref: ColorRef | undefined = isColorRef(value)
        ? value
        : typeof value === "string" && value !== ""
          ? { role: value }
          : undefined;
      return (
        <Captioned label={label} styles={styles}>
          <ColorRolePicker
            label={label}
            roles={roles}
            tokens={tokens}
            variants={variants}
            value={ref}
            onChange={(next) =>
              onChange(
                !next
                  ? undefined
                  : tokens.includes(next.role)
                    ? // A token is stored as the name the component takes.
                      next.role
                    : (next.variant ?? "main") === "main"
                      ? { role: next.role }
                      : next,
              )
            }
          />
        </Captioned>
      );
    }
    case "icon":
      return (
        <Captioned label={label} styles={styles}>
          <IconPicker
            label={label}
            value={typeof value === "string" && value ? value : undefined}
            onChange={onChange}
          />
        </Captioned>
      );
    case "action": {
      const { ActionField } = host;
      return ActionField ? (
        <Captioned label={label} styles={styles}>
          <ActionField
            value={isActionRef(stored) ? stored : undefined}
            onChange={onChange}
          />
        </Captioned>
      ) : (
        <JsonField label={label} value={stored} onChange={onChange} />
      );
    }
    case "json":
      return <JsonField label={label} value={value} onChange={onChange} />;
    default:
      // A text, and a "binding" prop's literal.
      return (
        <Input
          label={label}
          value={value === undefined || value === null ? "" : String(value)}
          onChange={onChange}
        />
      );
  }
};

const PropField = ({
  prop,
  value: stored,
  onChange,
  styles,
}: {
  prop: PropDescriptor;
  value: unknown;
  onChange: (value: unknown) => void;
  styles: Styles;
}) => {
  const { BindingField } = useBuilderHost();
  const control = controlOf(prop);
  const literal = (
    <Literal
      prop={prop}
      control={control}
      stored={isBinding(stored) ? undefined : stored}
      onChange={onChange}
      styles={styles}
    />
  );
  if (BindingField && (prop.bindable || control === "binding")) {
    return (
      <Bindable
        label={prop.label}
        prop={prop}
        stored={stored}
        onChange={onChange}
      >
        {literal}
      </Bindable>
    );
  }
  // No field of the host's: a binding stored is shown as JSON.
  return isBinding(stored) ? (
    <JsonField label={prop.label} value={stored} onChange={onChange} />
  ) : (
    literal
  );
};

/** The controls of one tab for `node`; `onChange` gets `undefined` for a prop back at its default. */
export const Inspector = ({
  node,
  group,
  onChange,
}: {
  node: LayoutNode;
  group: PropGroup;
  onChange: (name: string, value: unknown) => void;
}) => {
  const { theme } = useTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  return (
    <>
      {inspectorProps(node, group).map((prop) => (
        <PropField
          key={prop.name}
          prop={prop}
          value={node.props[prop.name]}
          onChange={(value) =>
            onChange(
              prop.name,
              value === undefined || isDefaultValue(value, prop)
                ? undefined
                : value,
            )
          }
          styles={styles}
        />
      ))}
    </>
  );
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    field: { gap: theme.spacing.xs },
    row: { flexDirection: "row", alignItems: "center", gap: theme.spacing.s },
    grow: { flexGrow: 1, flexShrink: 1 },
  });
