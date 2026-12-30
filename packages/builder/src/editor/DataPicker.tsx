// The control of a data prop when the host has a catalog: where the value
// comes from (written, or one of the page's sources), which entry of that
// source, of the types the prop takes, and the entry's parameters. No JSON.

import React, { useMemo, useState } from "react";
import { StyleSheet, View } from "react-native";
import {
  Button,
  DatePicker,
  Input,
  Select,
  Switch,
  Typography,
  useTheme,
  type Theme,
} from "@its/glowup-ui";

import {
  DATA_GROUPS,
  type DataEntry,
  type DataGroup,
  type DataLiteral,
  type DataParam,
} from "../core/data";
import type { PropDescriptor } from "../core/props";
import { acceptedTypes, isBinding } from "../core/values";
import { DraftField } from "./DraftField";
import { useLabels } from "./labels";

/** The catalog's entries of a type the prop takes. */
export const entriesFor = (
  prop: PropDescriptor,
  catalog: readonly DataEntry[] = [],
): DataEntry[] => {
  const types = acceptedTypes(prop);
  return catalog.filter((entry) => !types || types.includes(entry.type));
};

const paramsOf = (binding: Record<string, unknown>) =>
  (typeof binding.params === "object" && binding.params !== null
    ? binding.params
    : {}) as Record<string, unknown>;

/** The entry a stored binding was chosen from. */
export const entryOf = (
  entries: readonly DataEntry[],
  binding: Record<string, unknown>,
): DataEntry | undefined =>
  entries.find(
    (entry) =>
      entry.binding.kind === binding.kind &&
      entry.binding.source === binding.source &&
      entry.binding.path === binding.path &&
      // What the entry fixes, and the reader does not choose.
      Object.entries(paramsOf(entry.binding)).every(
        ([name, value]) =>
          entry.params?.some((param) => param.name === name) ||
          JSON.stringify(value) === JSON.stringify(paramsOf(binding)[name]),
      ),
  );

const applies = (param: DataParam, values: Record<string, unknown>) =>
  Object.entries(param.appliesWhen ?? {}).every(([name, allowed]) =>
    allowed.includes(values[name] as DataLiteral),
  );

/**
 * The `$bind` with these parameters: the ones that do not apply are left out,
 * and `params` with them when there is none.
 */
const bindingWith = (
  entry: DataEntry,
  chosen: Record<string, unknown>,
): { $bind: Record<string, unknown> } => {
  const params = { ...paramsOf(entry.binding), ...chosen };
  for (const param of entry.params ?? []) {
    if (params[param.name] === undefined || !applies(param, params)) {
      delete params[param.name];
    }
  }
  const { params: _fixed, ...rest } = entry.binding;
  return {
    $bind: Object.keys(params).length > 0 ? { ...rest, params } : rest,
  };
};

/** The entry as first chosen: each parameter at its default. */
export const chosenBinding = (entry: DataEntry) =>
  bindingWith(
    entry,
    Object.fromEntries(
      (entry.params ?? []).flatMap((param) =>
        param.default === undefined ? [] : [[param.name, param.default]],
      ),
    ),
  );

const two = (n: number) => String(n).padStart(2, "0");
const dayText = (date: Date) =>
  `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
const dayOf = (value: unknown) => {
  const match =
    typeof value === "string" ? /^(\d{4})-(\d\d)-(\d\d)$/.exec(value) : null;
  return match
    ? new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
    : null;
};

/** A choice among `options` by position: the values may be of any kind. */
const Choice = ({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: unknown; label: string }[];
  value: unknown;
  onChange: (value: unknown) => void;
}) => {
  const picked = options.findIndex(
    (option) => JSON.stringify(option.value) === JSON.stringify(value),
  );
  return (
    <Select
      label={label}
      options={options.map((option, i) => ({
        id: String(i),
        label: option.label,
        value: String(i),
      }))}
      value={picked < 0 ? null : String(picked)}
      onChange={(key: string | null) =>
        onChange(key === null ? undefined : options[Number(key)]?.value)
      }
    />
  );
};

/** A parameter written in, by its type. */
const Written = ({
  param,
  value,
  onChange,
}: {
  param: DataParam;
  value: unknown;
  onChange: (value: unknown) => void;
}) => {
  const labels = useLabels();
  const styles = useStyles();
  const { label, type, options } = param;
  if (options) {
    return (
      <Choice
        label={label}
        options={options}
        value={value}
        onChange={onChange}
      />
    );
  }
  if (type === "boolean") {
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
  }
  if (type === "date") {
    return (
      <DatePicker
        label={label}
        value={dayOf(value)}
        onChange={(date: unknown) =>
          onChange(date instanceof Date ? dayText(date) : undefined)
        }
      />
    );
  }
  if (type === "number") {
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
  }
  return (
    <Input
      label={label}
      value={typeof value === "string" ? value : ""}
      onChange={(text) => onChange(text === "" ? undefined : text)}
    />
  );
};

/** A parameter: written in, or one of the page's values. */
const ParamField = ({
  param,
  value,
  catalog,
  onChange,
}: {
  param: DataParam;
  value: unknown;
  catalog: readonly DataEntry[];
  onChange: (value: unknown) => void;
}) => {
  const labels = useLabels();
  const styles = useStyles();
  const page = param.fromPage
    ? catalog.filter(
        (entry) =>
          (entry.group === "record" || entry.group === "context") &&
          entry.type === param.type &&
          !entry.params?.length,
      )
    : [];
  const bound = isBinding(value) ? value : undefined;
  if (page.length === 0 && !bound) {
    return <Written param={param} value={value} onChange={onChange} />;
  }
  const from = bound ? entryOf(page, bound.$bind) : undefined;
  return (
    <View style={styles.field}>
      <Choice
        label={labels.paramFrom(param.label)}
        options={[
          { value: "", label: labels.literalValue },
          ...page.map((entry) => ({ value: entry.id, label: entry.label })),
        ]}
        value={bound ? from?.id : ""}
        onChange={(id) => {
          const entry = page.find((one) => one.id === id);
          onChange(entry ? { $bind: entry.binding } : undefined);
        }}
      />
      {bound ? null : (
        <Written param={param} value={value} onChange={onChange} />
      )}
    </View>
  );
};

/**
 * The picker of a data prop. `literal` is the control of a written value, for
 * a prop that allows one; `folded` keeps it behind a button (a JSON box).
 */
export const DataPicker = ({
  label,
  prop,
  stored,
  catalog,
  onChange,
  literal,
  folded = false,
}: {
  label: string;
  prop: PropDescriptor;
  stored: unknown;
  catalog: readonly DataEntry[];
  /** The new binding; `undefined` when the prop goes back to a written value. */
  onChange: (value: unknown) => void;
  literal?: React.ReactNode;
  folded?: boolean;
}) => {
  const styles = useStyles();
  const labels = useLabels();
  const entries = entriesFor(prop, catalog);
  const bound = isBinding(stored) ? stored.$bind : undefined;
  const match = bound ? entryOf(entries, bound) : undefined;
  // A source picked before one of its entries is.
  const [picked, setPicked] = useState<DataGroup | null>(null);
  const [open, setOpen] = useState(false);
  const source: DataGroup | "custom" | "literal" =
    picked ?? (bound ? (match?.group ?? "custom") : "literal");
  const inSource = entries.filter((entry) => entry.group === source);
  const values = match
    ? { ...paramsOf(match.binding), ...paramsOf(bound!) }
    : {};

  return (
    <View style={styles.picker}>
      <Choice
        label={labels.dataSource(label)}
        options={[
          {
            value: "literal",
            label: literal ? labels.literalValue : labels.noData,
          },
          ...DATA_GROUPS.filter((group) =>
            entries.some((entry) => entry.group === group),
          ).map((group) => ({
            value: group,
            label: labels.dataGroups[group],
          })),
          ...(bound && !match
            ? [{ value: "custom", label: labels.customBinding }]
            : []),
        ]}
        value={source}
        onChange={(next) => {
          if (next === "literal" || next === undefined) {
            setPicked(null);
            if (bound) onChange(undefined);
          } else if (next === "custom") {
            setPicked(null);
          } else {
            setPicked(next as DataGroup);
          }
        }}
      />
      {source === "literal" ? (
        !literal ? null : folded && !open ? (
          <Button variant="text" onClick={() => setOpen(true)}>
            {labels.editJson}
          </Button>
        ) : (
          literal
        )
      ) : source === "custom" ? (
        <Typography variant="bodySmall" color="onSurfaceVariant">
          {[bound?.kind, bound?.source, bound?.path]
            .filter(Boolean)
            .join(" · ")}
        </Typography>
      ) : (
        <Choice
          label={labels.dataEntry(label)}
          options={inSource.map((entry) => ({
            value: entry.id,
            label: entry.label,
          }))}
          value={match?.id}
          onChange={(id) => {
            const entry = inSource.find((one) => one.id === id);
            if (!entry) return;
            setPicked(null);
            onChange(chosenBinding(entry));
          }}
        />
      )}
      {match && match.group === source
        ? (match.params ?? [])
            .filter((param) => applies(param, values))
            .map((param) => (
              <ParamField
                key={`${match.id}:${param.name}`}
                param={param}
                value={values[param.name]}
                catalog={catalog}
                onChange={(value) =>
                  onChange(
                    bindingWith(match, {
                      ...paramsOf(bound!),
                      [param.name]: value,
                    }),
                  )
                }
              />
            ))
        : null}
    </View>
  );
};

const useStyles = () => {
  const { theme } = useTheme();
  return useMemo(() => makeStyles(theme), [theme]);
};

const makeStyles = (theme: Theme) =>
  StyleSheet.create({
    field: { gap: theme.spacing.xs },
    picker: { gap: theme.spacing.s },
    row: { flexDirection: "row", alignItems: "center", gap: theme.spacing.s },
    grow: { flexGrow: 1, flexShrink: 1 },
  });
