// What a `$bind` can read, as the host offers it to the inspector, and the
// parts of an `api` read that need no React: its key and its path. Pure.

/** The kind of value a data entry gives, and a prop takes. */
export type DataType =
  "text" | "number" | "boolean" | "date" | "list" | "record";

/** Where a data entry comes from: the picker's first choice. */
export type DataGroup = "record" | "context" | "aggregate" | "count" | "api";

export const DATA_GROUPS: readonly DataGroup[] = [
  "record",
  "context",
  "aggregate",
  "count",
  "api",
];

/** A value written in a binding's parameter. */
export type DataLiteral = string | number | boolean;

export interface DataParam {
  /** The key in the binding's `params`. */
  name: string;
  /** Already in the reader's language. */
  label: string;
  type: "text" | "number" | "boolean" | "date";
  /** The closed choices: the parameter is picked from them. */
  options?: { value: DataLiteral; label: string }[];
  default?: DataLiteral;
  /** May also take one of the page's values (a `record` or `context` entry). */
  fromPage?: boolean;
  /** Asked only while every named parameter has one of the listed values. */
  appliesWhen?: Record<string, DataLiteral[]>;
}

export interface DataEntry {
  /** Unique in the catalog. */
  id: string;
  /** Already in the reader's language. */
  label: string;
  group: DataGroup;
  type: DataType;
  /**
   * What `$bind` stores: `{ kind, source?, path?, params? }`. The chosen
   * parameters are added to `params`. An `api` one names a read of the app's,
   * never an address.
   */
  binding: Record<string, unknown>;
  params?: DataParam[];
}

/** Where an `api` read stands. */
export type ApiState =
  | { status: "loading" }
  | { status: "ready"; value: unknown }
  | { status: "failed" };

/** Asks for a read, starting it the first time it is asked for. */
export type ApiReader = (
  source: string,
  params: Record<string, unknown>,
) => ApiState;

const sorted = (value: unknown): unknown => {
  if (Array.isArray(value)) return value.map(sorted);
  if (typeof value !== "object" || value === null || value instanceof Date) {
    return value;
  }
  return Object.fromEntries(
    Object.keys(value)
      .sort()
      .map((key) => [key, sorted((value as Record<string, unknown>)[key])]),
  );
};

/** One read: the same source, parameters (in any order) and scope. */
export const apiKey = (
  scope: string | number | undefined,
  source: string,
  params: Record<string, unknown>,
): string => JSON.stringify([scope ?? null, source, sorted(params)]);

/** A dotted path into a read's result; no path, the result. */
export const readPath = (value: unknown, path: unknown): unknown =>
  typeof path !== "string" || path === ""
    ? value
    : path
        .split(".")
        .reduce<unknown>(
          (node, step) =>
            typeof node === "object" &&
            node !== null &&
            Object.prototype.hasOwnProperty.call(node, step)
              ? (node as Record<string, unknown>)[step]
              : undefined,
          value,
        );
