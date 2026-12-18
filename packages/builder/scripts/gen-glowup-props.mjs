// Writes the Glowup components' prop descriptors (`src/glowup/props.generated.json`)
// and copies the library's prop tables (`src/glowup/docgen.json`), both read
// from the playground: the catalogue registry says which props have a control
// and how it looks, the docgen (`npm run docgen -w @its/glowup-playground`)
// says what every prop's type is.
//
// The registry is TypeScript that imports the components from `@its/glowup-ui`,
// which plain Node cannot load: it is transpiled here, one file at a time, and
// the library is replaced by a stand-in, because only the registry's data is
// read, never a component.
//
// Run from the repository root: `npm run gen:props -w @its/glowup-builder`.
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const HERE = dirname(fileURLToPath(import.meta.url));
const PLAYGROUND = resolve(HERE, "../../../apps/playground");
const DOCGEN = resolve(PLAYGROUND, "docgen/props.generated.json");
const REGISTRY = resolve(PLAYGROUND, "catalogue/registry/index.ts");
const OUT = resolve(HERE, "../src/glowup/props.generated.json");
const DOCGEN_COPY = resolve(HERE, "../src/glowup/docgen.json");

const require = createRequire(import.meta.url);
const Module = require("node:module");

const loadRegistry = () => {
  const stand = new Proxy(
    {},
    { get: (_, name) => (name === "__esModule" ? undefined : () => null) },
  );
  const extensions = Module._extensions;
  const load = Module._load;
  extensions[".ts"] = (module, filename) => {
    const { outputText } = ts.transpileModule(readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
      },
    });
    module._compile(outputText, filename);
  };
  Module._load = (request, ...rest) =>
    request.startsWith("@its/") ? stand : load(request, ...rest);
  try {
    return require(REGISTRY).ComponentRegistry;
  } finally {
    Module._load = load;
    delete extensions[".ts"];
  }
};

/** Props that carry what a component shows, as opposed to how it looks. */
const DATA = new Set([
  "value",
  "checked",
  "label",
  "title",
  "subtitle",
  "caption",
  "text",
  "primaryText",
  "secondaryText",
  "overline",
  "supportingText",
  "message",
  "placeholder",
  "name",
  "code",
  "count",
  "total",
  "totalPages",
  "progress",
  "delta",
  "uri",
  "alt",
  "options",
  "data",
  "items",
  "columns",
  "steps",
]);

/** A prop whose value is a theme colour. */
const isColor = (name) => /^(color|background|tint)$|Color$/.test(name);

/** An array-typed prop: a collection the registry has no control for, edited as JSON. */
const isCollection = (type) => /\[\]$|^(readonly )?Array</.test(type ?? "");

/** A prop that takes a function or a node: set in code, never in the inspector. */
const isCode = (type) =>
  /=>|ReactNode|ReactElement|JSX\.Element|ComponentType/.test(type ?? "");

const CONTROLS = {
  text: "text",
  number: "number",
  boolean: "boolean",
  select: "select",
  icon: "icon",
};

/**
 * The record `appliesWhen` for a prop whose registry condition reads one other
 * prop and can be listed: every value of it (its options, or true and false)
 * for which the condition holds. Anything else (a text, a combination) is left
 * out, and the prop shows always.
 */
const applies = (definition, all) => {
  if (!definition.appliesWhen) return undefined;
  const values = Object.fromEntries(
    Object.entries(all).map(([name, d]) => [name, d.default]),
  );
  const read = new Set();
  const probe = new Proxy(values, {
    get: (target, key) => (read.add(key), target[key]),
  });
  definition.appliesWhen(probe);
  if (read.size !== 1) return undefined;
  const [key] = read;
  const source = all[key];
  const candidates =
    source?.type === "boolean"
      ? [false, true]
      : source?.type === "select"
        ? (source.options ?? []).map((o) => o.value)
        : undefined;
  if (!candidates) return undefined;
  // Unset reads as the default, so the default must be one of the candidates.
  if (!candidates.includes(values[key])) return undefined;
  const holds = candidates.filter((v) =>
    definition.appliesWhen({ ...values, [key]: v }),
  );
  return { [key]: holds.map((v) => (v === undefined ? null : v)) };
};

const descriptorOf = (name, definition, all, doc) => {
  const control =
    isColor(name) && definition.type === "select"
      ? "color"
      : CONTROLS[definition.type];
  const group =
    control === "icon" || control === "color" || !DATA.has(name)
      ? "look"
      : "data";
  // Typed as the component takes them: a number, a boolean, an object. One
  // whose value is undefined ('None', 'Default') is left out: the inspector
  // offers its own choice to unset a prop with no default.
  const options = definition.options
    ?.filter((o) => o.value !== undefined)
    .map((o) => ({ value: o.value, label: o.label }));
  const when = applies(definition, all);
  return {
    name,
    label: definition.label,
    control,
    group,
    ...(options ? { options } : {}),
    ...(definition.default !== undefined
      ? { default: definition.default }
      : {}),
    ...(when ? { appliesWhen: when } : {}),
    ...(group === "data" && control !== "select" ? { bindable: true } : {}),
    ...(doc?.type ? { type: doc.type } : {}),
  };
};

/** Palette types the registry has no page for: they take another component's props. */
const ALIASES = { VStack: "Stack", HStack: "Stack" };

const registry = loadRegistry();
const docs = JSON.parse(readFileSync(DOCGEN, "utf8")).components;

const descriptors = {};
for (const [type, meta] of Object.entries(registry)) {
  const doc = new Map((docs[type]?.props ?? []).map((p) => [p.name, p]));
  // `children` is the editor's own: a text component's text, a container's layout.
  const list = Object.entries(meta.props)
    .filter(([name]) => name !== "children")
    .map(([name, definition]) =>
      descriptorOf(name, definition, meta.props, doc.get(name)),
    );
  for (const prop of doc.values()) {
    if (
      prop.name === "children" ||
      meta.props[prop.name] ||
      isCode(prop.type) ||
      !isCollection(prop.type)
    )
      continue;
    list.push({
      name: prop.name,
      label: prop.name,
      control: "json",
      group: "data",
      bindable: true,
      type: prop.type,
    });
  }
  descriptors[type] = list;
}

for (const [alias, type] of Object.entries(ALIASES)) {
  descriptors[alias] = descriptors[type];
}

writeFileSync(OUT, `${JSON.stringify(descriptors, null, 2)}\n`);
writeFileSync(DOCGEN_COPY, readFileSync(DOCGEN));
console.log(`Wrote ${Object.keys(descriptors).length} components to ${OUT}`);
